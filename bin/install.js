#!/usr/bin/env node
// mock-exam 스킬을 Claude Code 스킬 폴더에 복사한다.
//   npx github:<owner>/mock-exam            → ~/.claude/skills/mock-exam
//   npx github:<owner>/mock-exam --project  → ./.claude/skills/mock-exam
//   --force  이미 있으면 덮어쓰기 (기존 폴더는 .claude/skills-backup/ 으로 옮겨 둔다)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) {
  console.log('사용법: npx github:<owner>/mock-exam [--project] [--force]');
  process.exit(0);
}
const base = args.includes('--project')
  ? path.join(process.cwd(), '.claude', 'skills')
  : path.join(os.homedir(), '.claude', 'skills');
const src = path.join(__dirname, '..', 'skills', 'mock-exam');
const dest = path.join(base, 'mock-exam');

if (fs.existsSync(dest)) {
  if (!args.includes('--force')) {
    console.error(`이미 설치되어 있어요: ${dest}\n덮어쓰려면 --force 를 붙여 다시 실행하세요 (기존 폴더는 백업됩니다).`);
    process.exit(1);
  }
  // 백업은 skills 폴더 밖에 둔다 (안에 두면 Claude가 스킬을 두 번 읽는다)
  const bakDir = path.join(path.dirname(base), 'skills-backup');
  fs.mkdirSync(bakDir, { recursive: true });
  const bak = path.join(bakDir, `mock-exam-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  fs.renameSync(dest, bak);
  console.log(`기존 스킬을 옮겨 두었어요: ${bak}`);
}

fs.mkdirSync(base, { recursive: true });
fs.cpSync(src, dest, { recursive: true });
try { fs.chmodSync(path.join(dest, 'scripts', 'build.sh'), 0o755); } catch (_) {}

console.log(`✓ mock-exam 스킬을 설치했어요: ${dest}`);
if (process.platform !== 'darwin') {
  console.log('⚠ PDF 만들기(build.sh)는 macOS 전용이에요 (Google Chrome, swiftc 필요).');
}
console.log('Claude Code를 새로 열고 "모의고사 만들어줘"라고 하면 됩니다.');
