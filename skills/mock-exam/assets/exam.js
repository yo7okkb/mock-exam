// 문제지 조판: #source의 문항을 A4 2단 쪽에 차례로 흘려 넣는다.
// 끝나면 <body data-ready="1" data-pages="N">, 문제가 있으면 #warnings 에 적는다(build.sh가 읽는다).
(function () {
  const E = window.EXAM || {};
  const warns = [];
  const fill = s => s;

  function layoutChoices(root) {
    root.querySelectorAll('.choices').forEach(c => {
      if (/\br[135]\b/.test(c.className)) return;          // 손으로 정했으면 그대로
      const len = Math.max(...[...c.children].map(s => s.textContent.trim().length));
      c.classList.add(len <= 7 ? 'r5' : len <= 14 ? 'r3' : 'r1');
    });
  }

  function number(src) {
    let m = 0, e = 0, mcPts = 0, esPts = 0;
    src.querySelectorAll(':scope > .q').forEach(q => {
      const essay = q.classList.contains('essay');
      const pts = parseFloat(q.dataset.pts || '0');
      if (essay) { e++; esPts += pts; } else { m++; mcPts += pts; }
      const label = essay ? `[서술형 ${e}] ` : `${m}. `;
      const first = q.querySelector('.stem');
      if (!essay && m >= 10) q.classList.add('two');
      if (first) first.insertAdjacentHTML('afterbegin', `<span class="no">${label}</span>`);
      else warns.push(`${label}: .stem 없음`);
      q.querySelectorAll('.pts').forEach(p => p.textContent = `[${pts.toFixed(1)}점]`);
      if (!essay && !/^[1-5]$/.test(q.dataset.ans || '')) warns.push(`${m}번: data-ans 없음`);
      if (!essay && q.querySelectorAll('.choices > span').length !== 5 && !q.dataset.short)
        warns.push(`${m}번: 선지가 5개가 아님`);
      q.dataset.label = label.trim();
    });
    return { m, e, mcPts: +mcPts.toFixed(1), esPts: +esPts.toFixed(1), total: +(mcPts + esPts).toFixed(1) };
  }

  function header(c) {
    const t = n => n.replace('{mc}', c.m).replace('{mcPts}', c.mcPts).replace('{es}', c.e).replace('{esPts}', c.esPts).replace('{total}', c.total);
    const div = document.createElement('div');
    div.innerHTML = `
      <table class="hdr">
        <tr><td colspan="4" class="tcell"><div class="title">${E.year}학년도 ${E.term} ${E.brand}</div>
            <div class="sub">${E.year}년 &nbsp;${E.month}월 &nbsp;제 ${E.round} 회 &nbsp;(${E.purpose}) &nbsp;${E.period}</div></td></tr>
        <tr><td rowspan="3" style="width:16%">과목명</td><td rowspan="3" class="subj" style="width:43%">${E.subjectBreak || E.subject}</td>
            <td style="width:15%">학년</td><td>${E.grade}학년</td></tr>
        <tr><td rowspan="2">반</td><td>${E.classes}</td></tr>
        <tr><td>${E.track || '&nbsp;'}</td></tr>
      </table>
      <div class="notice">${(E.notices || []).map(n => `<p>${t(n)}</p>`).join('')}</div>`;
    return [...div.children];
  }

  let headerEls = null;
  function makePage(n) {
    const p = document.createElement('div');
    p.className = 'page';
    const titleOnly = n === 1 && E.header === 'title';
    const body = titleOnly
      ? `<div class="p1t">${E.titleText || E.brand}</div>
         <div class="frame"><div class="col"></div><div class="col"></div></div>`
      : n === 1
      ? `<div class="p1"><div class="p1-left"><div class="col"></div></div>
           <div class="p1-right"><div class="p1-blank"></div><div class="col"></div></div></div>`
      : `<div class="frame"><div class="col"></div><div class="col"></div></div>`;
    p.innerHTML = `${body}
      <div class="foot">${E.brand} &nbsp;${E.year}학년도 ${E.term} 제${E.round}회 &nbsp;&nbsp;제 ${E.grade}학년${E.track ? ` (${E.track})` : ''} &lt;${E.subject}&gt;<br>
      전체 ( <span class="tot"></span> )쪽 가운데 ( ${n} )쪽</div>
      <div class="copy">이 시험 문제의 저작권은 ${E.brand}에 있습니다. 저작권법에 의해 보호받는 저작물이므로 전재와 복제는 금지되며, 이를 어길 시 저작권법에 의거 처벌될 수 있습니다.</div>`;
    document.body.insertBefore(p, document.getElementById('warnings'));
    if (n === 1 && headerEls && !titleOnly) {               // 머리 표는 왼쪽 단 위, 오른쪽 단은 머리 표 높이만큼 비움
      const left = p.querySelector('.p1-left');
      const qcol = left.querySelector('.col');
      headerEls.forEach(h => left.insertBefore(h, qcol));
      const tbl = left.querySelector('.hdr');
      p.querySelector('.p1-blank').style.height = tbl.getBoundingClientRect().height + 'px';
    }
    return [...p.querySelectorAll('.col')];
  }

  const over = col => col.scrollHeight > col.clientHeight + 1;

  function paginate(items) {
    let pageNo = 1, cols = makePage(pageNo), ci = 0, soloPrev = false;
    const next = () => { if (ci === 0) ci = 1; else { cols = makePage(++pageNo); ci = 0; } };
    const maxPer = +E.maxPerCol || 0;                       // 한 단에 넣을 최대 문항 수 (0 = 제한 없음)
    const nq = c => c.querySelectorAll(':scope > .q').length;
    for (const el of items) {
      const brk = el.dataset && el.dataset.break;
      const solo = !!(el.dataset && 'solo' in el.dataset);  // data-solo: 한 단을 혼자 쓴다(풀이 공간)
      if (brk === 'page' && (cols[0].children.length || ci)) { cols = makePage(++pageNo); ci = 0; }
      else if (brk === 'col' && cols[ci].children.length) next();
      else if ((solo || soloPrev) && cols[ci].children.length) next();
      else if (maxPer && el.classList.contains('q') && nq(cols[ci]) >= maxPer) next();
      soloPrev = solo;
      cols[ci].appendChild(el);
      if (over(cols[ci])) {
        if (cols[ci].children.length > 1) { el.remove(); next(); cols[ci].appendChild(el); }
        if (over(cols[ci])) { el.classList.add('warn-overflow'); warns.push(`${el.dataset.label || '머리말'}: 한 단보다 길어서 잘림 — 그림을 줄이거나 나누기`); }
      }
    }
    // 마지막 쪽 확인사항
    const chk = document.createElement('div');
    chk.className = 'check';
    chk.innerHTML = '<p>※ 확인사항</p><p>답안지의 해당란에 필요한 내용을 정확히 기입(표기)했는지 확인하시오.</p>';
    cols[1].appendChild(chk);
    if (over(cols[1])) { chk.remove(); cols = makePage(++pageNo); cols[1].appendChild(chk); }
    document.querySelectorAll('.page .tot').forEach(s => s.textContent = pageNo);
    return pageNo;
  }

  async function run() {
    const w = document.createElement('div'); w.id = 'warnings'; w.style.display = 'none';
    document.body.appendChild(w);
    try { await document.fonts.ready; } catch (e) {}
    if (E.spread) document.body.classList.add('spread');   // 남는 공간을 문항 아래마다 고르게 나눔
    const src = document.getElementById('source');
    const counts = number(src);
    layoutChoices(src);
    headerEls = header(counts);
    const items = [...src.children];
    src.style.display = 'block';                 // 측정 가능하도록
    const pages = paginate(items);
    src.remove();
    if (counts.total !== 100) warns.push(`총점이 ${counts.total}점 (100점이 아님)`);
    w.textContent = JSON.stringify({ pages, ...counts, warnings: warns });
    document.body.dataset.pages = pages;
    document.body.dataset.ready = '1';
    if (warns.length) console.warn(warns.join('\n'));
  }
  run();
})();
