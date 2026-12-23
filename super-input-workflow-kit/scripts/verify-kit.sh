#!/usr/bin/env bash
set -euo pipefail

# 校验 Super Input 套件完整性（可直接放入 CI / pre-commit）

KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ERRORS=0

check_file() {
  local rel="$1"
  if [[ ! -f "$KIT_DIR/$rel" ]]; then
    echo "[FAIL] 缺少必需文件: $rel" >&2
    ERRORS=$((ERRORS + 1))
  else
    echo "[OK]   存在: $rel"
  fi
}

check_file "AGENTS.md"
check_file ".cursor/rules/super-input-principle.mdc"
check_file ".agents/skills/super-input-review/SKILL.md"
check_file ".agents/skills/super-input-review/references/dual-input-schema.md"
check_file ".agents/skills/super-input-review/references/tri-trigger-patterns.md"
check_file ".agents/skills/super-input-review/references/prd-eval-templates.md"
check_file ".github/PULL_REQUEST_TEMPLATE/super-input-rfc.md"
check_file "scripts/install-to-repo.sh"

# 检查 AGENTS.md 体积是否在 24KB 规则上限内（且保持精简）
AGENTS_BYTES="$(wc -c < "$KIT_DIR/AGENTS.md" | tr -d ' ')"
if (( AGENTS_BYTES > 24000 )); then
  echo "[FAIL] AGENTS.md 超过 24KB 上限 (${AGENTS_BYTES} bytes)" >&2
  ERRORS=$((ERRORS + 1))
else
  echo "[OK]   AGENTS.md 大小合规 (${AGENTS_BYTES} bytes)"
fi

# 检查 SKILL.md 必需 frontmatter 字段
SKILL_MD="$KIT_DIR/.agents/skills/super-input-review/SKILL.md"
if ! grep -Eq '^name:[[:space:]]*super-input-review[[:space:]]*$' "$SKILL_MD"; then
  echo "[FAIL] SKILL.md 缺少合法的 name: super-input-review" >&2
  ERRORS=$((ERRORS + 1))
else
  echo "[OK]   SKILL.md frontmatter name 合规"
fi

if ! grep -Eq '^description:' "$SKILL_MD"; then
  echo "[FAIL] SKILL.md 缺少 description 字段" >&2
  ERRORS=$((ERRORS + 1))
else
  echo "[OK]   SKILL.md frontmatter description 合规"
fi

# 检查 SKILL.md 中所有相对引用文件是否存在
for ref in dual-input-schema.md tri-trigger-patterns.md prd-eval-templates.md; do
  if ! grep -Fq "./references/$ref" "$SKILL_MD"; then
    echo "[FAIL] SKILL.md 未链接参考文档: ./references/$ref" >&2
    ERRORS=$((ERRORS + 1))
  else
    echo "[OK]   SKILL.md 已链接 ./references/$ref"
  fi
done

if (( ERRORS > 0 )); then
  echo "校验失败，共 $ERRORS 项错误。" >&2
  exit 1
fi

echo "所有校验项通过！"
