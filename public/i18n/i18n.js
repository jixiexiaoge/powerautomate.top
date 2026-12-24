/* 轻量中英文切换：默认中文；点击右上角按钮切换为英文，偏好保存在 localStorage。
   英文字典位于 /i18n/en.json（中文原文 -> 英文）。 */
(() => {
  const STORAGE_KEY = 'jeffSiteLang';
  const DICT_URL = '/i18n/en.json';
  const SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
  const ATTRS = ['placeholder', 'title', 'alt', 'aria-label', 'content'];

  let dict = null;
  let lang = 'zh';
  let observer = null;
  let listening = false;
  const textOriginals = new Map();
  const attrOriginals = new Map();

  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

  function translateText(node) {
    if (!dict || !node || node.nodeType !== 3) return;
    const raw = node.nodeValue;
    if (!raw || !/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(raw)) return;
    const key = norm(raw);
    let en = dict[key];
    let tail = '';
    if (typeof en !== 'string') {
      const am = key.match(/^(.*?)(\s*[→›»])$/);
      if (am) {
        const hit = dict[am[1].trim()];
        if (typeof hit === 'string') {
          en = hit;
          tail = am[2];
        }
      }
    }
    if (typeof en !== 'string') return;
    if (!textOriginals.has(node)) textOriginals.set(node, raw);
    const m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    node.nodeValue = (m ? m[1] : '') + en + tail + (m ? m[3] : '');
  }

  function translateAttr(el, attr) {
    if (!dict || !el || el.nodeType !== 1) return;
    if (el.closest && el.closest('[data-no-i18n]')) return;
    if (attr === 'value' && !(el.tagName === 'INPUT' && /^(submit|button|reset)$/i.test(el.type || ''))) return;
    const raw = el.getAttribute(attr);
    if (!raw || !/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(raw)) return;
    const key = norm(raw);
    const en = dict[key];
    if (typeof en !== 'string') return;
    let store = attrOriginals.get(el);
    if (!store) {
      store = {};
      attrOriginals.set(el, store);
    }
    if (!(attr in store)) store[attr] = raw;
    el.setAttribute(attr, en);
  }

  function walk(node) {
    if (!dict || !node) return;
    if (node.nodeType === 3) {
      translateText(node);
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.tagName === 'NOSCRIPT') return;
    if (node.hasAttribute('data-no-i18n') || node.getAttribute('translate') === 'no') return;
    for (const attr of ATTRS) {
      if (node.hasAttribute(attr)) translateAttr(node, attr);
    }
    if (node.tagName === 'INPUT' && /^(submit|button|reset)$/i.test(node.type || '')) {
      translateAttr(node, 'value');
    }
    if (SKIP_TAGS[node.tagName]) return;
    let child = node.firstChild;
    while (child) {
      walk(child);
      child = child.nextSibling;
    }
  }

  function restoreAll() {
    textOriginals.forEach((orig, node) => {
      try {
        node.nodeValue = orig;
      } catch (e) {}
    });
    attrOriginals.forEach((store, el) => {
      Object.keys(store).forEach((attr) => {
        try {
          el.setAttribute(attr, store[attr]);
        } catch (e) {}
      });
    });
    textOriginals.clear();
    attrOriginals.clear();
  }

  function updateButtons() {
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      const label = lang === 'en' ? '中文' : 'EN';
      const aria = lang === 'en' ? '切换到中文' : 'Switch to English';
      const pressed = lang === 'en' ? 'true' : 'false';
      if (btn.textContent !== label) btn.textContent = label;
      if (btn.getAttribute('aria-label') !== aria) btn.setAttribute('aria-label', aria);
      if (btn.getAttribute('title') !== aria) btn.setAttribute('title', aria);
      if (btn.getAttribute('aria-pressed') !== pressed) btn.setAttribute('aria-pressed', pressed);
    });
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver((mutations) => {
      if (lang !== 'en' || !dict) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => walk(n));
        } else if (m.type === 'characterData') {
          translateText(m.target);
        } else if (m.type === 'attributes' && m.attributeName) {
          translateAttr(m.target, m.attributeName);
        }
      }
      updateButtons();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label'],
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  async function loadDict() {
    if (dict) return dict;
    const res = await fetch(DICT_URL, { cache: 'force-cache' });
    if (!res.ok) throw new Error('dict load failed: ' + res.status);
    dict = await res.json();
    return dict;
  }

  async function setLang(next, opts) {
    const persist = !opts || opts.persist !== false;
    if (next === 'en') {
      try {
        await loadDict();
      } catch (e) {
        document.documentElement.classList.remove('i18n-pending');
        lang = 'zh';
        document.documentElement.lang = 'zh-CN';
        updateButtons();
        return;
      }
      lang = 'en';
      document.documentElement.lang = 'en';
      document.documentElement.classList.add('lang-en');
      walk(document.documentElement);
      startObserver();
    } else {
      stopObserver();
      restoreAll();
      lang = 'zh';
      document.documentElement.lang = 'zh-CN';
      document.documentElement.classList.remove('lang-en');
    }
    updateButtons();
    document.documentElement.classList.remove('i18n-pending');
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('site-lang-change', { detail: { lang } }));
  }

  function initialLang() {
    let query = '';
    try {
      query = new URLSearchParams(location.search).get('lang') || '';
    } catch (e) {}
    if (query === 'en' || query === 'zh') {
      try {
        localStorage.setItem(STORAGE_KEY, query);
      } catch (e) {}
      return query;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (e) {}
    return 'zh';
  }

  function bind() {
    if (listening) return;
    listening = true;
    document.addEventListener('click', (e) => {
      const target = e.target && e.target.closest ? e.target.closest('[data-lang-switch]') : null;
      if (!target) return;
      e.preventDefault();
      setLang(lang === 'en' ? 'zh' : 'en');
    });
  }

  function init() {
    bind();
    const want = initialLang();
    if (want === 'en') {
      setLang('en', { persist: false });
    } else {
      lang = 'zh';
      document.documentElement.classList.remove('i18n-pending');
      updateButtons();
    }
  }

  window.siteI18n = {
    get lang() {
      return lang;
    },
    setLang,
    t(zh) {
      if (lang === 'en' && dict) {
        const hit = dict[norm(zh)];
        if (typeof hit === 'string' && hit) return hit;
      }
      return zh;
    },
    refresh() {
      if (lang === 'en' && dict) walk(document.body);
      updateButtons();
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
