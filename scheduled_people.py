"""Durable background search for the loopback Twin workspace."""
import json
import secrets
import sqlite3
import subprocess
import threading
import time
from contextlib import closing
from http.cookies import SimpleCookie
from zoneinfo import ZoneInfo
from datetime import datetime, timedelta


class ScheduledPeople:
    path = "/api/twin/people-schedules"
    cookie = "twin_schedule_session"

    def __init__(self, db, root, node, origin):
        self.db, self.root, self.node, self.origin = db, root, node, origin
        db.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        db.touch(mode=0o600, exist_ok=True)
        with closing(self.connect()) as conn, conn:
            conn.executescript("""
                CREATE TABLE IF NOT EXISTS jobs (
                  id TEXT PRIMARY KEY, owner TEXT, request TEXT, collection TEXT,
                  due INTEGER, repeat TEXT, zone TEXT);
                CREATE TABLE IF NOT EXISTS runs (
                  id TEXT PRIMARY KEY, owner TEXT, request TEXT, due INTEGER,
                  result TEXT, error TEXT);
            """)
        threading.Thread(target=self.worker, daemon=True).start()

    def connect(self):
        conn = sqlite3.connect(self.db, timeout=5)
        conn.row_factory = sqlite3.Row
        return conn

    def handle(self, handler):
        if handler.path.split("?", 1)[0] != self.path:
            return False
        if (handler.headers.get("Host") != self.origin.split("://", 1)[1]
                or handler.headers.get("Origin") not in (None, self.origin)):
            handler.send_error(403)
            return True
        jar = SimpleCookie(handler.headers.get("Cookie", ""))
        owner = jar[self.cookie].value if self.cookie in jar else ""
        fresh = len(owner) != 64 or any(char not in "0123456789abcdef" for char in owner)
        if fresh:
            owner = secrets.token_hex(32)
        try:
            with closing(self.connect()) as conn, conn:
                if handler.command == "POST":
                    length = int(handler.headers.get("Content-Length", 0))
                    if not 0 < length <= 8192:
                        raise ValueError("Invalid request")
                    data = json.loads(handler.rfile.read(length))
                    if data.get("action") == "delete":
                        conn.execute("DELETE FROM jobs WHERE id=? AND owner=?", (data["id"], owner))
                    elif data.get("action") == "create":
                        request = data["request"].strip()
                        due = int(data["next"])
                        repeat, zone = data["repeat"], data["zone"]
                        ZoneInfo(zone)
                        if not 0 < len(request) <= 800 or due <= time.time() * 1000 or repeat not in ("once", "daily"):
                            raise ValueError("Invalid search or schedule")
                        if conn.execute("SELECT count(*) FROM jobs WHERE owner=?", (owner,)).fetchone()[0] >= 50:
                            raise ValueError("Maximum scheduled searches reached")
                        conn.execute("INSERT INTO jobs VALUES (?,?,?,?,?,?,?)",
                                     (secrets.token_hex(16), owner, request, data["collection"][:100], due, repeat, zone))
                    else:
                        raise ValueError("Unknown action")
                jobs = [dict(row) for row in conn.execute(
                    "SELECT id,request,collection,due AS next,repeat FROM jobs WHERE owner=? ORDER BY due", (owner,))]
                runs = [dict(row) for row in conn.execute(
                    "SELECT id,request,due,result,error FROM runs WHERE owner=? ORDER BY due DESC LIMIT 50", (owner,))]
                for row in runs:
                    row["result"] = json.loads(row["result"]) if row["result"] else None
            status, payload = 200, {"jobs": jobs, "runs": list(reversed(runs))}
        except (ValueError, TypeError, KeyError, AttributeError):
            status, payload = 400, {"error": "Could not save the schedule. Check the request and run time."}
        handler.send_response(status)
        if fresh:
            secure = "; Secure" if self.origin.startswith("https:") else ""
            handler.send_header("Set-Cookie", f"{self.cookie}={owner}; Path={self.path}; HttpOnly; SameSite=Strict; Max-Age=31536000{secure}")
        handler.send_header("Content-Type", "application/json; charset=utf-8")
        handler.send_header("Cache-Control", "no-store")
        handler.end_headers()
        handler.wfile.write(json.dumps(payload).encode())
        return True

    def worker(self):
        while True:
            try:
                now = int(time.time() * 1000)
                with closing(self.connect()) as conn:
                    jobs = list(conn.execute("SELECT * FROM jobs WHERE due<=? ORDER BY due LIMIT 10", (now,)))
                for job in jobs:
                    self.run(job)
            except sqlite3.Error:
                pass
            time.sleep(1)

    def run(self, job):
        try:
            process = subprocess.run(
                [self.node, str(self.root / "scheduled-people.cjs")], input=job["request"], text=True,
                capture_output=True, timeout=12, check=True,
            )
            result, error = json.dumps(json.loads(process.stdout)), None
        except (OSError, ValueError, subprocess.SubprocessError):
            result, error = None, "Background search did not complete. You can retry in Twin."
        with closing(self.connect()) as conn, conn:
            current = conn.execute("SELECT due FROM jobs WHERE id=?", (job["id"],)).fetchone()
            if not current or current["due"] != job["due"]:
                return
            conn.execute("INSERT OR IGNORE INTO runs VALUES (?,?,?,?,?,?)",
                         (job["id"] + ":" + str(job["due"]), job["owner"], job["request"], job["due"], result, error))
            if job["repeat"] == "once":
                conn.execute("DELETE FROM jobs WHERE id=?", (job["id"],))
            else:
                next_at = datetime.fromtimestamp(job["due"] / 1000, ZoneInfo(job["zone"])) + timedelta(days=1)
                while next_at.timestamp() <= time.time():
                    next_at += timedelta(days=1)
                conn.execute("UPDATE jobs SET due=? WHERE id=?", (int(next_at.timestamp() * 1000), job["id"]))
