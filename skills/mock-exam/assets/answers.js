// 해설지: key.js(KEY, ESSAY)로 머리 상자, 빠른 정답표, 각 해설 제목 줄의 정답·배점을 채운다.
(function () {
  const E = window.EXAM || {}, K = window.KEY || [], S = window.ESSAY || [];
  const C = '①②③④⑤';
  const sum = a => +a.reduce((s, x) => s + x.pts, 0).toFixed(1);
  const warns = [];

  const top = document.getElementById('top');
  let html = `<div class="ahdr"><div class="l"><small>${E.year}학년도 ${E.purpose} &nbsp;|&nbsp; 제 ${E.round} 회</small><b>${E.brand} 정답 및 해설</b></div>
    <div class="r">제 ${E.grade}학년${E.track ? ` (${E.track})` : ''} &lt;${E.subject}&gt;<br>선택형 ${K.length}문항(${sum(K)}점)${S.length ? ` · 서술형 ${S.length}문항(${sum(S)}점)` : ''}</div></div>
    <p class="qk-t">빠른 정답표</p><table class="qk">`;
  for (let i = 0; i < K.length; i += 11) {
    const row = K.slice(i, i + 11), last = i + 11 >= K.length;
    const pad = n => '<td></td>'.repeat(Math.max(0, n));
    const gap = 11 - row.length - (last ? 1 : 0);
    html += `<tr class="n"><th>문항</th>${row.map(k => `<td>${k.n}</td>`).join('')}${pad(gap)}${last ? '<td>계</td>' : ''}</tr>
      <tr class="a"><th>정답</th>${row.map(k => `<td>${C[k.ans - 1]}</td>`).join('')}${pad(gap)}${last ? `<td>${K.length}문항</td>` : ''}</tr>
      <tr class="p"><th>배점</th>${row.map(k => `<td>${k.pts.toFixed(1)}</td>`).join('')}${pad(gap)}${last ? `<td><b>${sum(K).toFixed(1)}점</b></td>` : ''}</tr>`;
  }
  top.innerHTML = html + '</table>';

  document.querySelectorAll('.ex').forEach(ex => {
    const k = K.find(x => x.n === +ex.dataset.n);
    const h = ex.querySelector('h4');
    if (!k || !h) { warns.push(`해설 ${ex.dataset.n}: 정답표나 제목 없음`); return; }
    h.innerHTML = `<span>${k.n}. ${h.innerHTML}</span><span class="a">정답 ${C[k.ans - 1]} [${k.pts.toFixed(1)}점]</span>`;
  });
  document.querySelectorAll('.es').forEach(es => {
    const k = S.find(x => x.n === +es.dataset.n);
    const h = es.querySelector('h4');
    if (!k || !h) { warns.push(`서술형 ${es.dataset.n}: 배점이나 제목 없음`); return; }
    h.innerHTML = `<span>[서술형 ${k.n}] ${h.innerHTML}</span><span class="a">배점 ${k.pts.toFixed(1)}점</span>`;
  });
  const done = new Set([...document.querySelectorAll('.ex')].map(e => +e.dataset.n));
  K.forEach(k => { if (!done.has(k.n)) warns.push(`${k.n}번 해설 없음`); });
  const doneS = new Set([...document.querySelectorAll('.es')].map(e => +e.dataset.n));
  S.forEach(k => { if (!doneS.has(k.n)) warns.push(`서술형 ${k.n} 해설 없음`); });

  const w = document.createElement('div'); w.id = 'warnings'; w.style.display = 'none';
  w.textContent = JSON.stringify({ warnings: warns });
  document.body.appendChild(w);
  document.body.dataset.ready = '1';
})();
