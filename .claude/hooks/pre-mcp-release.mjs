#!/usr/bin/env node
/**
 * PreToolUse hook: MCP のツールで main 宛ての PR を作る・マージする操作を、オーナー本人の承認が無ければ止める。
 * Bash の gh は pre-bash-safety.js が同じ判定で止める。判定は packages/ops/src/ci/release-approval.mjs。
 * 判定に失敗したら止める (本番反映は、通す側に倒さない)。
 */
let reason;
try {
  const { checkRelease, mcpReleaseActions } = await import('../../packages/ops/src/ci/release-approval.mjs');
  let input = '';
  for await (const chunk of process.stdin) input += chunk;
  const { tool_name: name, tool_input: args, transcript_path: transcript } = JSON.parse(input);
  reason = checkRelease(mcpReleaseActions(name, args), transcript);
} catch (error) {
  reason = `本番反映の承認を判定できないので止めました: ${error.message}`;
}
if (reason) {
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }));
}
