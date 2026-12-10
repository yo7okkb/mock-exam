#!/usr/bin/env python3
"""exam.html 에서 정답·배점을 뽑아 key.js 를 쓰고, 출제 균형을 점검한다.

  python3 key.py <작업폴더>
출력: key.js, 그리고 점검 결과(총점, 정답 분포, 같은 번호 연속, 배점 순서).
"""
import json, sys, os
from html.parser import HTMLParser
from collections import Counter


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0          # #source 안 깊이
        self.items = []
    def handle_starttag(self, tag, a):
        a = dict(a)
        if a.get("id") == "source":
            self.depth = 1
            return
        if self.depth:
            if tag in ("div",) :
                cls = (a.get("class") or "").split()
                if self.depth == 1 and "q" in cls:
                    self.items.append({"essay": "essay" in cls,
                                       "ans": a.get("data-ans"),
                                       "pts": float(a.get("data-pts") or 0)})
                self.depth += 1
    def handle_endtag(self, tag):
        if self.depth and tag == "div":
            self.depth -= 1


def main(d):
    p = P()
    p.feed(open(os.path.join(d, "exam.html"), encoding="utf-8").read())
    mc = [x for x in p.items if not x["essay"]]
    es = [x for x in p.items if x["essay"]]
    key = [{"n": i + 1, "ans": int(x["ans"]) if (x["ans"] or "").isdigit() else 0, "pts": x["pts"]} for i, x in enumerate(mc)]
    ess = [{"n": i + 1, "pts": x["pts"]} for i, x in enumerate(es)]
    with open(os.path.join(d, "key.js"), "w", encoding="utf-8") as f:
        f.write("// build.sh 가 exam.html 에서 자동 생성. 고치지 말 것.\n")
        f.write("var KEY = " + json.dumps(key) + ";\nvar ESSAY = " + json.dumps(ess) + ";\n")

    probs = []
    mcp, esp = round(sum(k["pts"] for k in key), 1), round(sum(k["pts"] for k in ess), 1)
    print(f"선택형 {len(key)}문항 {mcp}점 + 서술형 {len(ess)}문항 {esp}점 = {round(mcp + esp, 1)}점")
    if round(mcp + esp, 1) != 100: probs.append(f"총점 {round(mcp + esp, 1)}점")
    bad = [k["n"] for k in key if not 1 <= k["ans"] <= 5]
    if bad: probs.append(f"정답 없는 문항: {bad}")
    cnt = Counter(k["ans"] for k in key)
    print("정답 분포: " + "  ".join(f"{'①②③④⑤'[i-1]} {cnt.get(i, 0)}" for i in range(1, 6)))
    if key:
        lo, hi = len(key) / 5 - 2, len(key) / 5 + 2
        for i in range(1, 6):
            if not lo <= cnt.get(i, 0) <= hi:
                probs.append(f"{'①②③④⑤'[i-1]}이 {cnt.get(i, 0)}번 (고르게: {len(key)/5:.0f}±2)")
    run = 1
    for a, b in zip(key, key[1:]):
        run = run + 1 if a["ans"] == b["ans"] else 1
        if run == 3: probs.append(f"{b['n']-2}~{b['n']}번 정답이 같은 번호로 3연속")
    print("정답 순서: " + " ".join("①②③④⑤"[k["ans"]-1] if k["ans"] else "?" for k in key))
    print("배점 순서: " + " ".join(f"{k['pts']:g}" for k in key))
    if probs:
        print("⚠ 점검: " + " / ".join(probs))
    else:
        print("✓ 점검 통과")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
