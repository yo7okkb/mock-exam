# mock-exam

고등학교 내신(중간·기말) 대비 **실전 모의고사**를 학교 정기고사와 똑같은 모양의 PDF로 만들어 주는 [Claude Code](https://claude.com/claude-code) 스킬입니다.

- 교과서·기출·정리노트·수업 자료 PDF를 읽고 시험 범위와 출제 경향을 맞춰 출제
- 선택형(`<보 기>` ㄱㄴㄷ, 옳지 않은 것 등)과 서술형(`<조건>`, 채점 기준)
- 그림·그래프는 SVG로 그려 A4 2단으로 조판
- 결과물: `<이름>_문제지.pdf`, `<이름>_정답및해설.pdf`
- 만든 뒤 총점 100, 정답 번호 분포, 같은 번호 3연속, 잘린 문항, 빠진 해설을 자동 점검

## 설치

### 방법 1: 전용 설치 스크립트

```bash
npx github:yo7okkb/mock-exam
```

`~/.claude/skills/mock-exam` 에 설치됩니다 (모든 프로젝트에서 사용).

| 옵션 | 뜻 |
|---|---|
| `--project` | 지금 폴더의 `.claude/skills/mock-exam` 에 설치 (그 프로젝트에서만 사용) |
| `--force` | 이미 있으면 덮어쓰기 (기존 폴더는 `.claude/skills-backup/` 으로 백업) |

### 방법 2: [skills CLI](https://github.com/vercel-labs/skills) (Vercel)

```bash
npx skills add yo7okkb/mock-exam
```

설치할 에이전트(Claude Code 등)와 설치 범위(지금 프로젝트 / 전체)를 물어봅니다. 질문 없이 바로 Claude Code 전체에 설치하려면:

```bash
npx skills add yo7okkb/mock-exam -g -a claude-code -y
```

Claude Code 말고 다른 에이전트에도 설치할 수 있지만, PDF 만들기는 아래 필요한 것이 있어야 돌아갑니다.

설치 후 Claude Code를 새로 열고 이렇게 말하면 됩니다.

> 이 폴더 자료로 2학기 기말 대비 모의고사 만들어줘

## 필요한 것

- **macOS** — 쪽 그림 추출 도구를 `swiftc`(Xcode Command Line Tools)로 컴파일합니다.
- **Google Chrome** — `/Applications/Google Chrome.app` 으로 HTML을 PDF로 찍습니다.
- **Python 3**
- (선택) **함초롬 글꼴**(HANBatang·HANDotum) — 학교 시험지와 같은 글꼴. 한컴오피스가 설치되어 있으면 자동으로 찾고, 없으면 `~/Library/Fonts` 나 `MOCK_EXAM_FONTS` 환경 변수로 지정한 폴더에서 찾습니다. 없으면 Noto 글꼴로 대신 찍힙니다. 글꼴 파일은 이 저장소에 들어 있지 않습니다.

## 들어 있는 것

```
skills/mock-exam/
  SKILL.md            Claude가 따르는 작업 순서
  references/craft.md 문항 쓰는 원칙, SVG 그림 그리는 법
  assets/             문제지·해설지 HTML/CSS/JS 템플릿, config.js(시험 정보)
  scripts/build.sh    PDF 만들기 + 점검
  scripts/key.py      정답·배점 표 생성
  scripts/pdfpages.swift  PDF → 텍스트·쪽 그림
```

## 주의

교과서·기출 등 자료의 저작권은 각 저작권자에게 있습니다. 만든 모의고사는 개인 학습용으로 쓰세요.

## License

MIT
