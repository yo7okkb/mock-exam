#!/bin/zsh
# 모의고사 작업 폴더를 PDF로 만든다.
#   build.sh <작업폴더> [출력폴더] [파일이름앞부분]
# 작업 폴더에는 exam.html, answers.html, config.js (+ exam.css, exam.js, answers.css, answers.js) 가 있어야 한다.
# 결과: <출력폴더>/<앞부분>_문제지.pdf, <앞부분>_정답및해설.pdf, 그리고 <작업폴더>/check/ 에 쪽 그림(PNG)과 텍스트.
set -e
SKILL="${0:A:h:h}"
WORK="${1:?작업 폴더를 주세요}"; WORK="${WORK:A}"
OUT="${2:-$WORK}"; OUT="${OUT:A}"
NAME="${3:-모의고사}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[[ -x "$CHROME" ]] || { echo "Google Chrome 이 없습니다 (/Applications/Google Chrome.app)"; exit 1; }

# 서식 파일이 없으면 스킬의 것을 복사 (있으면 건드리지 않음 → 회차별로 손볼 수 있음)
for f in exam.css exam.js answers.css answers.js; do [[ -f "$WORK/$f" ]] || cp "$SKILL/assets/$f" "$WORK/"; done

# 글꼴: 한컴오피스의 함초롬(HANBatang·HANDotum)을 fonts/ 에 링크 (학교 시험지와 같은 글꼴)
mkdir -p "$WORK/fonts"
for f in HANBatang.ttf HANBatangB.ttf HANDotum.ttf HANDotumB.ttf malgun.ttf; do
  [[ -e "$WORK/fonts/$f" ]] && continue
  for d in "${MOCK_EXAM_FONTS:-/nonexistent}" "/Applications/Hancom Office HWP.app/Contents/Resources/Hnc/Shared/TTF/Install" ~/Library/Fonts /Library/Fonts; do
    [[ -f "$d/$f" ]] && { ln -s "$d/$f" "$WORK/fonts/$f"; break; }
  done
  [[ -e "$WORK/fonts/$f" ]] || echo "⚠ 글꼴 $f 없음 → Noto 글꼴로 대신 찍힘 (한컴오피스를 설치하거나, 함초롬 글꼴 폴더를 MOCK_EXAM_FONTS 로 지정)"
done

python3 "$SKILL/scripts/key.py" "$WORK"

TMPP="$(mktemp -d)"
render() {  # $1 html, $2 pdf
  local url="file://$WORK/$1"
  # 1) 조판이 끝난 DOM에서 경고 읽기
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$TMPP" \
    --virtual-time-budget=20000 --dump-dom "$url" 2>/dev/null > "$WORK/.dom.html"
  python3 - "$WORK/.dom.html" "$1" <<'PY'
import re, sys, json, html
s = open(sys.argv[1], encoding="utf-8").read()
if 'data-ready="1"' not in s:
    print(f"⚠ {sys.argv[2]}: 조판 스크립트가 끝나지 않음 (JS 오류? 브라우저로 열어 콘솔 확인)")
m = re.search(r'<div id="warnings"[^>]*>(.*?)</div>', s, re.S)
if m:
    d = json.loads(html.unescape(m.group(1)) or "{}")
    if "pages" in d: print(f"{sys.argv[2]}: {d['pages']}쪽")
    for w in d.get("warnings", []): print(f"⚠ {sys.argv[2]}: {w}")
PY
  # 2) PDF
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$TMPP" \
    --virtual-time-budget=20000 --no-pdf-header-footer --print-to-pdf="$2" "$url" 2>/dev/null
  rm -f "$WORK/.dom.html"
}

mkdir -p "$OUT"
render exam.html    "$OUT/${NAME}_문제지.pdf"
render answers.html "$OUT/${NAME}_정답및해설.pdf"
rm -rf "$TMPP"

# 3) 쪽 그림과 텍스트 (눈으로 점검용)
BIN="$SKILL/scripts/.bin/pdfpages"
if [[ ! -x "$BIN" || "$SKILL/scripts/pdfpages.swift" -nt "$BIN" ]]; then
  mkdir -p "${BIN:h}"; swiftc -O "$SKILL/scripts/pdfpages.swift" -o "$BIN" 2>/dev/null
fi
rm -rf "$WORK/check"; mkdir -p "$WORK/check"
"$BIN" "$OUT/${NAME}_문제지.pdf"     "$WORK/check/q" >/dev/null
"$BIN" "$OUT/${NAME}_정답및해설.pdf" "$WORK/check/a" >/dev/null
echo "PDF: $OUT/${NAME}_문제지.pdf"
echo "PDF: $OUT/${NAME}_정답및해설.pdf"
echo "점검용 쪽 그림: $WORK/check/q-p*.png, a-p*.png (텍스트: q.txt, a.txt)"
