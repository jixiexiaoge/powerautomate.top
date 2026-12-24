/* Copilot 技能树 · 公开版交互
   - 数据来自页面内 <script type="application/json" id="st-data">
   - 仅包含公开案例与虚构样例，不含受限课堂内容 */
(() => {
  const dataEl = document.getElementById('st-data');
  if (!dataEl) return;
  const DATA = JSON.parse(dataEl.textContent);
  const { tools, docs, buckets, marked, added, sections, tasks, taskLabel, access, dash, cases } = DATA;

  const $ = (id) => document.getElementById(id);
  const modal = $('stModal');
  const esc = (t) =>
    String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const keyOf = (i, j) => i + '.' + j;
  const markedSet = new Set(marked);
  const addedSet = new Set(added);

  const entries = (s, g) =>
    buckets[s][g][2].flatMap((z) =>
      typeof z === 'number' ? tools[z][2].map((_, j) => [z, j]) : [z.split('.').map(Number)]
    );
  const ids = (k) => entries(k >> 4, k % 16);
  const mark = (k) =>
    markedSet.has(k)
      ? '<span class="heart" aria-label="课堂进阶">♥ </span>'
      : addedSet.has(k)
        ? '<span class="fresh">新 </span>'
        : '';
  const locate = (i, j) => {
    for (let k = 0; k < 32; k++) if (ids(k).some(([a, b]) => a === i && b === j)) return k;
    return 0;
  };
  const taskLabelFor = (i, j) => taskLabel[keyOf(i, j)] || tasks[i][j].replaceAll(' ', '、');
  const accessFor = (i, j) => access.individual[keyOf(i, j)] || access.fallback[i];

  /* ---------------- modal ---------------- */
  function show(title, body) {
    modal.innerHTML =
      '<div class="st-modal-row"><strong id="stModalTitle">' +
      title +
      '</strong><button type="button" class="st-modal-close" aria-label="关闭" onclick="closeModal()">×</button></div>' +
      body;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function closeModal() {
    if (modal.open) modal.close();
  }

  /* ---------------- 复制 ---------------- */
  async function copyText(btn, value) {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    try {
      await navigator.clipboard.writeText(value);
      btn.textContent = '已复制 ✓';
      setTimeout(() => {
        if (btn.isConnected) btn.textContent = original;
      }, 1600);
      return;
    } catch (e) {
      /* 微信内置浏览器等环境回退到 execCommand */
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      if (ok) {
        btn.textContent = '已复制 ✓';
        setTimeout(() => {
          if (btn.isConnected) btn.textContent = original;
        }, 1600);
        return;
      }
    } catch (e) {}
    window.prompt('请手动复制以下内容（长按全选后复制）', value);
  }

  /* ---------------- 互动示例 ---------------- */
  function weekView(v) {
    const el = $('weekitems');
    if (!el) return;
    el.innerHTML = [
      ['已完成', '样件验收', '验收单已签字'],
      ['进行中', '供应商比价', '等待第二轮报价'],
      ['已逾期', '包装确认', '截止日已过，尚无确认记录'],
      ['下周准备', '项目评审', '整理风险清单'],
    ]
      .filter((r) => v === '全部' || r[0] === v)
      .map((r) => '<p><b>' + r[0] + ' · ' + r[1] + '</b><br>' + r[2] + '</p>')
      .join('');
  }
  function calc() {
    const feeEl = $('fee');
    const amtEl = $('amt');
    const cmpEl = $('compare');
    if (!feeEl || !amtEl || !cmpEl) return;
    const f = +feeEl.value;
    const a = 9800 + f;
    amtEl.textContent = f + ' 元';
    cmpEl.textContent =
      '甲 ' +
      a.toLocaleString('zh-CN') +
      ' 元，乙 10,000 元。' +
      (a === 10000 ? '两家总额相同。' : (a < 10000 ? '甲' : '乙') + '便宜 ' + Math.abs(a - 10000) + ' 元。');
  }
  function previewForm() {
    const res = $('formResult');
    if (!res) return;
    const apps = Array.from(document.querySelectorAll('input[name=app]:checked'), (x) => x.value).join('、') || '未选择应用';
    res.textContent = $('frequency').value + ' · ' + apps;
  }
  function policy(k) {
    const el = $('reply');
    if (!el) return;
    el.textContent = k
      ? '现有条款未提及紧急豁免，无法确认可以免审。请向采购制度负责人核实。'
      : '需由部门主管审批。依据第 4 条，6 万元超过 5 万元门槛。';
  }
  function toggleCaption(b) {
    const cap = $('caption');
    if (!cap) return;
    cap.hidden = !cap.hidden;
    b.textContent = cap.hidden ? '显示标题' : '隐藏标题';
  }
  function downloadCover() {
    const a = document.createElement('a');
    a.download = '智能制造_封面.webp';
    a.href = '/images/skill-tree/cover-demo.webp';
    document.body.append(a);
    a.click();
    a.remove();
  }
  function downloadDash() {
    const a = document.createElement('a');
    a.download = '区域销售简报.html';
    a.href = URL.createObjectURL(new Blob([dash], { type: 'text/html;charset=utf-8' }));
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  function example(i, j) {
    if (i === 1 && j === 3)
      return (
        '<div class="st-preview"><div class="bar"><b>星桥项目 · 本周任务看板（虚构样例）</b>' +
        '<select aria-label="任务状态" onchange="weekView(this.value)"><option>全部</option><option>已完成</option><option>进行中</option><option>已逾期</option><option>下周准备</option></select></div>' +
        '<div id="weekitems"></div></div>'
      );
    if (i === 9 && j === 5)
      return (
        '<div class="st-preview"><b>追加月报，先核对口径（虚构样例）</b><p>一月 120 行、二月 130 行，两个文件有 5 个相同订单号。合并后该保留几行？</p>' +
        '<button type="button" onclick="this.nextElementSibling.hidden=false">查看对账思路</button>' +
        '<p hidden>直接追加得到 250 行。先核对这 5 个订单是重复导入、分批交货还是订单修订。只有确认每个编号恰好多出一条重复记录后，才能保留 245 行。</p></div>'
      );
    if (i === 20 && j === 2)
      return (
        '<div class="st-preview"><b>一封报价邮件应当留下什么？</b><p>原邮件 → 导出邮件 → 保存 .eml<br>附件 → 排除签名图 → 逐项获取 → 保存文件</p>' +
        '<small>一封邮件包含两份报价和一张内嵌签名图，预期归档一份邮件原件和两份报价文件。</small></div>'
      );
    if (i === 15 && j === 0)
      return (
        '<div class="st-preview"><b>培训需求问卷 · 前两题预览（虚构样例）</b><p>1　你多久使用一次 Copilot？</p>' +
        '<select style="padding:6px;color:#143753" aria-label="使用频率" id="frequency"><option>尚未使用</option><option>每周一两次</option><option>几乎每天</option></select>' +
        '<p>2　你最常用哪些应用？（可多选）</p>' +
        ['Excel', 'Word', 'Outlook', 'Teams']
          .map((x) => '<label style="display:inline-block;margin-right:14px"><input type="checkbox" name="app" value="' + x + '"> ' + x + '</label>')
          .join('') +
        '<div class="bar"><button type="button" onclick="previewForm()">预览我的回答</button><small>交互样例 · 不提交、不保存</small></div>' +
        '<div id="formResult" aria-live="polite"></div></div>'
      );
    if (i === 4 && j === 2)
      return (
        '<div class="st-preview"><b>采购制度助手 · 回答示例（虚构制度）</b><p>演示条款 §4　单笔采购金额超过 5 万元，需经部门主管审批。</p>' +
        '<div class="bar"><button type="button" onclick="policy(0)">6 万元由谁审批？</button><button type="button" onclick="policy(1)">紧急订单可以免审吗？</button></div>' +
        '<p id="reply" aria-live="polite">选择上方问题，查看示例回答。</p><small>预设问答 · 未连接企业知识库或在线智能体</small></div>'
      );
    if (i === 2 && j === 0)
      return (
        '<div class="st-cover"><img id="hero" alt="汽车装配车间的机械臂，左侧预留标题空间" src="/images/skill-tree/cover-demo.webp">' +
        '<b id="caption"><em>SMART MANUFACTURING</em>智能制造<br>与生产协同</b></div>' +
        '<div class="st-cover-toggle"><small>AI 生成示例 · 标题由页面叠加</small><span>' +
        '<button type="button" class="st-action st-action-ghost" onclick="toggleCaption(this)">隐藏标题</button> ' +
        '<button type="button" class="st-action" onclick="downloadCover()">下载无字底图</button></span></div>'
      );
    if (i === 17 && j === 2)
      return (
        '<div class="st-preview"><div class="bar"><b>区域销售简报（虚构样例）</b><small>切换区域，指标与条目同步重算</small></div>' +
        '<iframe id="chart" title="区域销售简报，选择区域查看数据" sandbox="allow-scripts"></iframe>' +
        '<div class="bar"><small>单文件 HTML 看板，可下载后离线打开。</small><button type="button" class="st-action" onclick="downloadDash()">下载 HTML 看板</button></div></div>'
      );
    if (i === 5 && (j === 0 || j === 1))
      return (
        '<div class="st-preview"><b>同规格零件 · 采购 100 件（虚构样例）</b><p>两家报价均含税、同交期，无其他费用。甲单价 98 元，乙单价 100 元且包邮。</p>' +
        '<label>甲方运费　<input aria-label="甲方运费" id="fee" type="range" min="0" max="600" step="50" value="350" oninput="calc()"> <output id="amt"></output></label>' +
        '<p id="compare" aria-live="polite"></p>' +
        '<small>规则演示，计算在本页完成。配套教程见 <a href="/copilot-skill-tree/tutorials/supplier-quote-comparison/">供应商报价对比</a>。</small></div>'
      );
    return '';
  }

  /* ---------------- 技能详情 ---------------- */
  function openSkill(i, j = 0) {
    const ms = tools[i][2];
    const mod = ms[j];
    if (!mod) return;
    const [t, refs, how, practice, check] = mod;
    const id = locate(i, j);
    const code = keyOf(i, j);
    const label = buckets[id >> 4][id % 16][0];
    const isClass = markedSet.has(code);
    const isNew = addedSet.has(code);
    const isDec = i === 17 && j >= 4;
    const relCase = cases.find((c) => c.skillKey === code);
    const seenUrls = new Set();
    const links = (refs || [])
      .filter(Boolean)
      .map((n) => docs[n - 1])
      .filter(([tt, u]) => tt && u && !seenUrls.has(u) && seenUrls.add(u))
      .map(([tt, u]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">微软中文相关指南 · ' + esc(tt) + ' ↗</a>')
      .join('<br>');

    let note = '';
    if (isClass)
      note = '<small class="st-heart-note"><span class="heart" aria-hidden="true">♥</span> 课堂进阶 · 讲师在课堂中重点展开</small>';
    else if (isNew)
      note =
        '<small class="st-fresh-note">' +
        (isDec ? '微软 12 月更新 · 适用于符合条件的商业环境，需核实部署进度' : '本版新增 · 请核实账号和应用入口') +
        '</small>';

    let content = '';
    if (isClass) {
      content =
        '<div class="st-class-panel"><h3>这项技能在课堂上重点展开</h3><p>' +
        esc(how) +
        '</p><ul><li><b>适合做什么：</b>' +
        esc(taskLabelFor(i, j)) +
        '</li><li><b>权限与使用条件：</b>' +
        esc(accessFor(i, j)) +
        '</li></ul><div class="st-inline-actions">' +
        (relCase
          ? '<button type="button" class="st-action" onclick="openCase(\'' +
            relCase.id +
            '\')">打开公开案例体验</button><a class="st-action st-action-ghost" href="' +
            relCase.tutorial +
            '">阅读案例教程 →</a>'
          : '') +
        '<a class="st-action st-action-ghost" href="/courses/microsoft-365-copilot/">查看 Microsoft 365 Copilot 企业内训 →</a>' +
        '</div></div>';
    } else {
      content = '<p>' + esc(how) + '</p>';
      if (practice) {
        content +=
          '<div class="st-prompt"><div class="st-prompt-bar"><b>练习提示词</b>' +
          '<button type="button" class="st-action" onclick="copyText(this, document.getElementById(\'skillPrompt\').textContent)">复制提示词</button></div>' +
          '<pre id="skillPrompt">' +
          esc(practice) +
          '</pre></div>';
      }
      if (check) content += '<b class="st-subhead">怎么核对结果</b><p>' + esc(check) + '</p>';
    }

    const demo = example(i, j);
    const body =
      '<div class="st-layout"><div class="st-rail"><small>相关功能</small>' +
      ids(id)
        .map(
          ([a, b]) =>
            '<button type="button" class="' +
            (a === i && b === j ? 'chosen' : '') +
            '" onclick="openSkill(' +
            a +
            ',' +
            b +
            ')">' +
            mark(keyOf(a, b)) +
            esc(tools[a][2][b][0]) +
            '</button>'
        )
        .join('') +
      '</div><div class="st-detail">' +
      note +
      '<h2>' +
      esc(t) +
      '</h2><p class="st-task">适合做什么：' +
      esc(taskLabelFor(i, j)) +
      '</p>' +
      content +
      (isClass ? '' : '<b class="st-subhead">权限与使用条件</b><p class="st-muted">' + esc(accessFor(i, j)) + '</p>') +
      demo +
      (links ? '<div class="st-links">' + links + '</div>' : '') +
      (isDec
        ? '<p style="margin-top:10px"><a href="https://techcommunity.microsoft.com/blog/spblog/whats-new-in-copilot-in-sharepoint-december-2026/4535424" target="_blank" rel="noopener">微软 12 月更新原文（英文） ↗</a></p>'
        : '') +
      '</div></div>';

    show(esc(label), body);
    if ($('weekitems')) weekView('全部');
    if ($('chart')) $('chart').srcdoc = dash;
    if ($('fee')) calc();
    try {
      history.replaceState(null, '', '#skill-' + i + '-' + j);
    } catch (e) {}
  }

  /* ---------------- 案例体验 ---------------- */
  function openCase(id) {
    const c = cases.find((x) => x.id === id);
    if (!c) return;
    let demo = '';
    if (id === 'weekly') demo = example(1, 3);
    else if (id === 'quote') demo = example(5, 0);
    else if (id === 'sales') demo = example(17, 2);

    const body =
      '<div class="st-case-panel">' +
      '<p style="margin:0;font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--brand-1)">' +
      esc(c.order) +
      ' · ' +
      esc(c.short) +
      ' · 虚构样例</p>' +
      '<h2>' +
      esc(c.title) +
      '</h2><p>' +
      esc(c.summary) +
      '</p>' +
      demo +
      '<div class="st-prompt"><div class="st-prompt-bar"><b>可复制提示词</b>' +
      '<button type="button" class="st-action" onclick="copyText(this, document.getElementById(\'casePrompt\').textContent)">复制提示词</button></div>' +
      '<pre id="casePrompt">' +
      esc(c.prompt) +
      '</pre></div>' +
      '<p class="st-muted" style="margin-bottom:2px">' +
      esc(c.demoNote) +
      '</p>' +
      '<h3 style="margin:12px 0 4px;font-size:14.5px">核对要点</h3>' +
      '<ul style="margin:0 0 10px;padding-left:18px;font-size:13.5px;line-height:1.85;color:var(--text-2)">' +
      c.checks.map((x) => '<li>' + esc(x) + '</li>').join('') +
      '</ul>' +
      '<div class="st-case-actions-row">' +
      '<a class="st-action" href="' +
      c.tutorial +
      '">查看完整教程 →</a>' +
      '<a class="st-action st-action-ghost" href="' +
      c.courseHref +
      '">查看相关课程</a>' +
      '<button type="button" class="st-action st-action-ghost" onclick="openSkill(' +
      c.skill[0] +
      ',' +
      c.skill[1] +
      ')">在技能树中查看该技能</button>' +
      '</div></div>';
    show(esc(c.short) + ' · 案例体验', body);
    if ($('weekitems')) weekView('全部');
    if ($('chart')) $('chart').srcdoc = dash;
    if ($('fee')) calc();
    try {
      history.replaceState(null, '', '#case-' + id);
    } catch (e) {}
  }

  /* ---------------- 导图：分桶、分组、浏览 ---------------- */
  function pick(s, g) {
    const rows = entries(s, g);
    const hit = rows.find(([a, b]) => markedSet.has(keyOf(a, b))) || rows[0];
    if (hit) openSkill(hit[0], hit[1]);
  }
  function groupList(r) {
    const sec = sections[r];
    if (!sec) return;
    const [title, ks] = sec;
    show(
      esc(title),
      '<div class="st-tiles">' +
        ks
          .map((k) => {
            const b = buckets[k >> 4][k % 16];
            const rows = ids(k);
            return (
              '<button type="button" onclick="pick(' +
              (k >> 4) +
              ',' +
              (k % 16) +
              ')"><small>' +
              rows.length +
              ' 项技能</small><b>' +
              esc(b[0]) +
              '</b><span>' +
              esc(b[1]) +
              '</span></button>'
            );
          })
          .join('') +
        '</div>'
    );
  }
  function openBrowse() {
    show(
      '按模块浏览',
      '<div style="padding:16px 20px 22px">' +
        sections
          .map(
            ([name, ks]) =>
              '<h3 style="margin:14px 0 6px;font-size:15px;font-weight:800">' +
              esc(name) +
              '</h3>' +
              ks
                .map((k) => {
                  const b = buckets[k >> 4][k % 16];
                  return (
                    '<details style="margin-bottom:6px"><summary style="cursor:pointer;font-weight:700;font-size:13.5px;padding:6px 0"><small style="font-weight:500;color:var(--text-3);margin-right:6px">' +
                    ids(k).length +
                    ' 项</small>' +
                    esc(b[0]) +
                    '</summary>' +
                    ids(k)
                      .map(
                        ([i, j]) =>
                          '<button type="button" style="display:block;width:100%;text-align:left;padding:8px 10px;margin:4px 0;border:1px solid var(--border);border-radius:9px;background:#fff;cursor:pointer" onclick="openSkill(' +
                          i +
                          ',' +
                          j +
                          ')"><b style="font-size:13.5px">' +
                          mark(keyOf(i, j)) +
                          esc(tools[i][2][j][0]) +
                          '</b><small style="display:block;font-size:12px;color:var(--text-3)">' +
                          esc(taskLabelFor(i, j)) +
                          '</small></button>'
                      )
                      .join('') +
                    '</details>'
                  );
                })
                .join('')
          )
          .join('') +
        '</div>'
    );
  }

  /* ---------------- 搜索与筛选 ---------------- */
  const filterState = { q: '', filter: 'all' };
  function applyFilter() {
    const q = filterState.q.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll('.st-dir-item').forEach((li) => {
      const markOk = filterState.filter === 'all' || li.dataset.mark === filterState.filter;
      const qOk = !q || (li.dataset.search || '').includes(q);
      const ok = markOk && qOk;
      li.hidden = !ok;
      if (ok) visible++;
    });
    document.querySelectorAll('.st-dir-group').forEach((g) => {
      g.hidden = !g.querySelector('.st-dir-item:not([hidden])');
    });
    const dir = $('skillDir');
    const empty = $('dirEmpty');
    const count = $('searchCount');
    if (dir) dir.hidden = visible === 0;
    if (empty) empty.hidden = visible !== 0;
    if (count) {
      const total = document.querySelectorAll('.st-dir-item').length;
      count.textContent =
        q || filterState.filter !== 'all'
          ? '找到 ' + visible + ' 项技能' + (q ? '（关键词：' + filterState.q.trim() + '）' : '')
          : '共 ' + total + ' 项技能 · 可按任务、工具或场景搜索';
    }
  }

  /* ---------------- 导图缩放 / 拖拽 ---------------- */
  const stage = $('stage');
  const wide = stage ? stage.querySelector('.landscape') : null;
  const phone = stage ? stage.querySelector('.portrait') : null;
  let factor = 1;
  let small = false;
  let pan = null;
  let ignore = false;
  window.factor = 1;

  function scaleTo(z, x, y) {
    if (!stage || !wide || !phone) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    const mobile = sw < 780;
    const svg = mobile ? phone : wide;
    if (small !== mobile) {
      small = mobile;
      z = 1;
      stage.scrollTop = 0;
    }
    phone.toggleAttribute('hidden', !mobile);
    wide.toggleAttribute('hidden', mobile);
    const w = mobile ? 620 : 1540;
    const h = mobile ? 2350 : 916;
    const base = mobile ? sw / w : Math.min(sw / w, sh / h);
    x = x ?? sw / 2;
    y = y ?? sh / 2;
    const old = svg.getBoundingClientRect();
    const parent = stage.getBoundingClientRect();
    const px = (x + parent.left - old.left) / Math.max(1, old.width);
    const py = (y + parent.top - old.top) / Math.max(1, old.height);
    factor = Math.min(3.5, Math.max(0.65, z));
    window.factor = factor;
    const width = w * base * factor;
    const height = h * base * factor;
    svg.style.width = width + 'px';
    svg.style.height = height + 'px';
    svg.style.marginTop = Math.max(0, (sh - height) / 2) + 'px';
    stage.scrollLeft = factor === 1 ? 0 : px * width - x;
    stage.scrollTop = factor === 1 ? 0 : py * height - y;
    const ratio = $('ratio');
    if (ratio) ratio.textContent = Math.round(factor * 100) + '%';
  }

  if (stage && wide && phone) {
    stage.addEventListener(
      'wheel',
      (e) => {
        if ((small || factor > 1) && !e.ctrlKey && !e.metaKey && !e.altKey) return;
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        scaleTo(factor * Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top);
      },
      { passive: false }
    );
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      ignore = false;
      pan = [e.clientX, e.clientY, stage.scrollLeft, stage.scrollTop];
    });
    window.addEventListener('pointermove', (e) => {
      if (!pan) return;
      const dx = e.clientX - pan[0];
      const dy = e.clientY - pan[1];
      if (Math.hypot(dx, dy) < 5) return;
      ignore = true;
      stage.classList.add('drag');
      stage.scrollLeft = pan[2] - dx;
      stage.scrollTop = pan[3] - dy;
    });
    window.addEventListener('pointerup', () => {
      pan = null;
      stage.classList.remove('drag');
      setTimeout(() => (ignore = false), 0);
    });
    stage.addEventListener(
      'click',
      (e) => {
        if (ignore) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );
    if ('ResizeObserver' in window) new ResizeObserver(() => scaleTo(1)).observe(stage);
    scaleTo(1);
  }

  /* ---------------- 初始化 ---------------- */
  document.querySelectorAll('[data-case-open]').forEach((btn) => {
    btn.addEventListener('click', () => openCase(btn.dataset.caseOpen));
  });

  const search = $('skillSearch');
  if (search) {
    search.addEventListener('input', () => {
      filterState.q = search.value;
      applyFilter();
    });
  }
  document.querySelectorAll('.st-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.st-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
      filterState.filter = chip.dataset.filter || 'all';
      applyFilter();
    });
  });

  const mapPanel = $('mapPanel');
  const mapToggle = $('mapToggle');
  if (mapPanel && mapToggle) {
    mapToggle.addEventListener('click', () => {
      const open = mapPanel.classList.toggle('open');
      mapToggle.setAttribute('aria-expanded', String(open));
      const lbl = mapToggle.querySelector('span');
      if (lbl) lbl.textContent = open ? '收起思维导图' : '展开手机版思维导图';
      if (open) setTimeout(() => scaleTo(1), 80);
    });
  }

  /* ---------------- 全屏模式 ---------------- */
  if (mapPanel) {
    const fsButtons = [$('fsToggle'), $('fsToggleMobile')].filter(Boolean);
    let fsNative = false;
    let fsPrevOpen = false;
    const isFs = () => mapPanel.classList.contains('is-fullscreen');

    function syncFs(on) {
      fsButtons.forEach((b) => {
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', on ? '退出全屏' : '全屏查看技能树导图');
        b.title = on ? '退出全屏（Esc）' : '全屏查看导图';
        const lbl = b.querySelector('[data-fs-label]');
        if (lbl) lbl.textContent = on ? '退出全屏' : b.id === 'fsToggleMobile' ? '全屏查看导图' : '全屏查看';
      });
      document.documentElement.classList.toggle('st-fs-lock', on);
    }

    function exitNative() {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) return;
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (!exit) return;
      try {
        const p = exit.call(document);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}
    }

    function setFs(on) {
      if (on === isFs()) return;
      if (on) {
        fsPrevOpen = mapPanel.classList.contains('open');
        mapPanel.classList.add('is-fullscreen', 'open');
        mapToggle.setAttribute('aria-expanded', 'true');
        syncFs(true);
        const req = mapPanel.requestFullscreen || mapPanel.webkitRequestFullscreen;
        if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
          try {
            const p = req.call(mapPanel);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (e) {}
        }
      } else {
        mapPanel.classList.remove('is-fullscreen');
        syncFs(false);
        if (!fsPrevOpen) {
          mapPanel.classList.remove('open');
          mapToggle.setAttribute('aria-expanded', 'false');
        }
        exitNative();
      }
      requestAnimationFrame(() => scaleTo(1));
      setTimeout(() => scaleTo(1), 240);
    }

    fsButtons.forEach((b) => b.addEventListener('click', () => setFs(!isFs())));

    const onFsChange = () => {
      const el = document.fullscreenElement || document.webkitFullscreenElement || null;
      if (el === mapPanel) {
        fsNative = true;
        return;
      }
      if (fsNative) {
        fsNative = false;
        if (isFs()) setFs(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !isFs()) return;
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      if (modal && modal.open) return;
      setFs(false);
    });

    // 从全屏直接点击节点打开弹窗时，弹窗关闭后保持全屏；若浏览器在弹窗期间退出原生全屏则只收起原生层。
    window.stSetFullscreen = setFs;
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
    }
  });
  modal.addEventListener('close', () => {
    if (/^#(skill|case)-/.test(location.hash)) {
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch (e) {}
    }
  });

  // 深链：#skill-1-3 或 #case-weekly
  const caseHash = location.hash.match(/^#case-([a-z]+)$/);
  const skillHash = location.hash.match(/^#skill-(\d+)-(\d+)$/);
  if (caseHash) openCase(caseHash[1]);
  else if (skillHash) openSkill(+skillHash[1], +skillHash[2]);

  Object.assign(window, {
    pick,
    groupList,
    openBrowse,
    openSkill,
    openCase,
    closeModal,
    scaleTo,
    weekView,
    calc,
    previewForm,
    policy,
    toggleCaption,
    downloadCover,
    downloadDash,
    copyText,
  });
})();
