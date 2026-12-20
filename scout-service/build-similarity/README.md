# Rebuild the product similarity index

Use Python 3.9+ from the repository root. Supply a local [YC-OSS company snapshot](https://yc-oss.github.io/api/companies/all.json) matching `scout-projects.json`. Keep inputs and cache outside the repository. The script checks IDs, slugs and hosts, then embeds the public one-liner and description, falling back to the company name when empty. It reads no founder or user profiles.

For an **offline rebuild** from a trusted cache, run

```sh
python3 scout-service/build-similarity/build.py ../yc.json --cache ../scout-batches --output ../rebuilt.bin
cmp ../rebuilt.bin scout-vectors.bin
```

Without `--infer`, a missing batch stops the build. To fill missing batches, run `npx wrangler dev --config scout-service/build-similarity/wrangler.jsonc` with a signed-in Wrangler session. Run the Python command again with `--infer` in another terminal. Stop Wrangler when done. The adapter listens only on loopback. **Inference is remote** and consumes Cloudflare Workers AI usage. Do not deploy this adapter. Omit `--output` to replace the repository index.

SC29 stores a little-endian 32-bit project count, then the 32-bit project ID and 512 packed bytes per project in index order. The model is BGE-M3 with 1,024 dimensions. Use a fresh cache after model or quantizer changes. Changed source text or model revisions can change the output.

Release snapshot SHA-256 digests

```text
4c5c8bf4d0ed999272633380d3e3699c3c3b49028a81279d66b2810ef8363765  yc.json
ff0fa4d91fb133ccaec9ebfebf342ecd07edbed7e11d95debf89c7aa37d96d7c  scout-projects.json
e7f868aab624911a7e332c6bd0262a2b34eb6fdeb477e2c6d80796905c4ed066  scout-vectors.bin
```
