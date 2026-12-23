#!/usr/bin/env bash
set -euo pipefail

# 将「超级 Input」全局 Rule、Skill、Cursor 规则与 PR 模板安全安装/同步到目标业务 Git 仓库。
# 特性：
# - 若目标仓库已有 AGENTS.md / CLAUDE.md / GEMINI.md，采用标记块幂等更新，绝不覆盖仓库原有规则。
# - 支持重复执行，用于后续中央规范仓升级时一键同步。

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MARKER_START="<!-- SUPER-INPUT-RULE:START (managed by super-input-workflow-kit, do not edit inside) -->"
MARKER_END="<!-- SUPER-INPUT-RULE:END -->"

WITH_CLAUDE=false
WITH_GEMINI=false
WITH_CURSOR=true
WITH_PR_TEMPLATE=true
DRY_RUN=false
TARGET_REPO=""

usage() {
  cat <<'EOF'
用法:
  ./scripts/install-to-repo.sh <目标仓库路径> [选项]

选项:
  --with-claude       同步写入/更新目标仓库根目录的 CLAUDE.md（兼容 Claude Code）
  --with-gemini       同步写入/更新目标仓库根目录的 GEMINI.md（兼容 Gemini CLI）
  --no-cursor         跳过 .cursor/rules/super-input-principle.mdc
  --no-pr-template    跳过 .github/PULL_REQUEST_TEMPLATE/super-input-rfc.md
  --dry-run           仅预览将执行的操作，不实际写入文件
  -h, --help          显示帮助信息

示例:
  ./scripts/install-to-repo.sh ../my-product-repo --with-claude --with-gemini
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --with-claude) WITH_CLAUDE=true; shift ;;
    --with-gemini) WITH_GEMINI=true; shift ;;
    --no-cursor) WITH_CURSOR=false; shift ;;
    --no-pr-template) WITH_PR_TEMPLATE=false; shift ;;
    --dry-run) DRY_RUN=true; shift ;;
    -h|--help) usage; exit 0 ;;
    -*) echo "未知参数: $1" >&2; usage; exit 1 ;;
    *)
      if [[ -z "$TARGET_REPO" ]]; then
        TARGET_REPO="$1"
      else
        echo "多余的位置参数: $1" >&2; usage; exit 1
      fi
      shift
      ;;
  esac
done

if [[ -z "$TARGET_REPO" ]]; then
  echo "错误：请提供目标仓库路径。" >&2
  usage
  exit 1
fi

if [[ ! -d "$TARGET_REPO" ]]; then
  echo "错误：目标路径不存在或不是目录: $TARGET_REPO" >&2
  exit 1
fi

TARGET_REPO="$(cd "$TARGET_REPO" && pwd)"

# 去除 AGENTS.md 顶部 YAML frontmatter（嵌入到已有 Markdown 文件时保持格式干净）
strip_frontmatter() {
  awk '
    NR == 1 && /^---$/ { in_fm = 1; next }
    in_fm && /^---$/ { in_fm = 0; next }
    !in_fm { print }
  ' "$1"
}

# 将规则幂等写入目标 Markdown 文件（保留文件原有内容）
sync_rule_markdown() {
  local dest_file="$1"
  local rule_body
  rule_body="$(strip_frontmatter "$KIT_DIR/AGENTS.md")"

  if [[ "$DRY_RUN" == "true" ]]; then
    echo "[dry-run] 同步规则块 -> $dest_file"
    return
  fi

  if [[ ! -f "$dest_file" ]]; then
    {
      echo "$MARKER_START"
      printf '%s\n' "$rule_body"
      echo "$MARKER_END"
    } > "$dest_file"
    echo "[created] $dest_file"
    return
  fi

  if grep -Fq "$MARKER_START" "$dest_file"; then
    local tmp_file
    local body_file
    tmp_file="$(mktemp)"
    body_file="$(mktemp)"
    printf '%s\n' "$rule_body" > "$body_file"
    awk -v start="$MARKER_START" -v end="$MARKER_END" -v body_file="$body_file" '
      $0 == start {
        print start
        while ((getline line < body_file) > 0) {
          print line
        }
        close(body_file)
        print end
        skip = 1
        next
      }
      $0 == end {
        skip = 0
        next
      }
      !skip { print }
    ' "$dest_file" > "$tmp_file"
    rm -f "$body_file"
    mv "$tmp_file" "$dest_file"
    echo "[updated] $dest_file（已替换现有 Super Input 规则块，保留原仓规则）"
  else
    {
      printf '\n\n'
      echo "$MARKER_START"
      printf '%s\n' "$rule_body"
      echo "$MARKER_END"
    } >> "$dest_file"
    echo "[appended] $dest_file（已追加 Super Input 规则块，保留原仓规则）"
  fi
}

echo "开始同步 Super Input 套件 -> $TARGET_REPO"

# 1. 同步 AGENTS.md
sync_rule_markdown "$TARGET_REPO/AGENTS.md"

# 2. 可选同步 CLAUDE.md / GEMINI.md
if [[ "$WITH_CLAUDE" == "true" ]]; then
  sync_rule_markdown "$TARGET_REPO/CLAUDE.md"
fi
if [[ "$WITH_GEMINI" == "true" ]]; then
  sync_rule_markdown "$TARGET_REPO/GEMINI.md"
fi

# 3. 同步 .agents/skills/super-input-review
SKILL_SRC="$KIT_DIR/.agents/skills/super-input-review"
SKILL_DEST="$TARGET_REPO/.agents/skills/super-input-review"
if [[ "$DRY_RUN" == "true" ]]; then
  echo "[dry-run] 同步 Skill -> $SKILL_DEST"
else
  mkdir -p "$TARGET_REPO/.agents/skills"
  rm -rf "$SKILL_DEST"
  cp -R "$SKILL_SRC" "$SKILL_DEST"
  echo "[synced] $SKILL_DEST"
fi

# 4. 可选同步 Cursor Rule
if [[ "$WITH_CURSOR" == "true" ]]; then
  CURSOR_DEST="$TARGET_REPO/.cursor/rules/super-input-principle.mdc"
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "[dry-run] 同步 Cursor Rule -> $CURSOR_DEST"
  else
    mkdir -p "$TARGET_REPO/.cursor/rules"
    cp "$KIT_DIR/.cursor/rules/super-input-principle.mdc" "$CURSOR_DEST"
    echo "[synced] $CURSOR_DEST"
  fi
fi

# 5. 可选同步 GitHub PR 模板
if [[ "$WITH_PR_TEMPLATE" == "true" ]]; then
  PR_DEST="$TARGET_REPO/.github/PULL_REQUEST_TEMPLATE/super-input-rfc.md"
  if [[ "$DRY_RUN" == "true" ]]; then
    echo "[dry-run] 同步 PR 模板 -> $PR_DEST"
  else
    mkdir -p "$TARGET_REPO/.github/PULL_REQUEST_TEMPLATE"
    cp "$KIT_DIR/.github/PULL_REQUEST_TEMPLATE/super-input-rfc.md" "$PR_DEST"
    echo "[synced] $PR_DEST"
  fi
fi

echo "完成！请在目标仓库执行 git status && git diff 检查并提交。"
