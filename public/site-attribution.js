/* First landing / approved campaign data. No cookies, IDs, form data or network calls. */
(() => {
  'use strict';
  const key = 'xg-site-attribution-v1';
  const sources = new Set(['youtube', 'bilibili', 'douyin', 'xiaohongshu', 'linkedin', 'x', 'wechat', 'google', 'bing', 'baidu']);
  const media = new Set(['video', 'social', 'search', 'referral', 'article']);
  const campaigns = new Set(['copilot-tips', 'skill-tree', 'studio-cases', 'm365-agents', 'procurement-ai', 'power-apps', 'power-automate', 'copilot-studio', 'm365-copilot']);
  const landings = new Set(['/', '/copilot-tips/', '/copilot-skill-tree/', '/cases/copilot-studio/', '/cases/copilot-studio/M365-Copilot-Agents/', '/cases/copilot-studio/M365-Copilot-Cards/', '/cases/copilot-studio/Power-Platform-Cards/', '/courses/', '/aboutjeff/', '/resources/', '/partners/', '/insights/']);
  const courseRoutes = /^\/courses\/(?:microsoft-365-copilot|copilot-studio|procurement-ai|power-apps|power-automate|power-automate-desktop|power-bi|github-copilot)\/$/;
  const lessonRoutes = /^\/copilot-tips\/learn\/(?:008|017|030|038|050|060|070|078|085|099|104|118|121|127|136|142|145|152)\/$/;
  const tutorialRoutes = /^\/copilot-skill-tree\/tutorials\/(?:weekly-report|supplier-quote-comparison|excel-sales-dashboard)\/$/;
  const allow = (set, value) => typeof value === 'string' && set.has(value) ? value : '';
  const landingPath = p => {
    if (typeof p !== 'string' || !p.startsWith('/')) return '';
    const clean = p.replace(/index\.html$/, '').replace(/\/?$/, '/');
    return landings.has(clean) || courseRoutes.test(clean) || lessonRoutes.test(clean) || tutorialRoutes.test(clean) ? clean : '';
  };
  function clean(v) {
    const value = v && typeof v === 'object' ? v : {};
    const source = allow(sources, value.source);
    return { source, medium: source ? allow(media, value.medium) : '', campaign: source ? allow(campaigns, value.campaign) : '', landing: landingPath(value.landing) };
  }
  const refHosts = [
    ['youtube.com', 'youtube'], ['youtu.be','youtube'], ['bilibili.com','bilibili'], ['b23.tv','bilibili'],
    ['douyin.com','douyin'], ['xiaohongshu.com','xiaohongshu'], ['xhslink.com','xiaohongshu'],
    ['linkedin.com','linkedin'], ['lnkd.in','linkedin'], ['x.com','x'], ['twitter.com','x'], ['t.co','x'],
    ['weixin.qq.com','wechat'], ['google.com','google'], ['bing.com','bing'], ['baidu.com','baidu']
  ];
  function refSource() {
    try {
      const host = new URL(document.referrer).hostname.toLowerCase();
      const hit = refHosts.find(([domain]) => host === domain || host.endsWith('.' + domain));
      return hit ? hit[1] : '';
    } catch { return ''; }
  }
  let previous = {};
  try { previous = clean(JSON.parse(sessionStorage.getItem(key) || '{}')); } catch { previous = {}; }
  const params = new URLSearchParams(location.search);
  const explicit = allow(sources, params.get('utm_source')?.toLowerCase());
  const referred = refSource();
  const current = clean(explicit ? {
    source: explicit, medium: params.get('utm_medium')?.toLowerCase(), campaign: params.get('utm_campaign')?.toLowerCase(), landing: location.pathname
  } : (previous.landing || previous.source) ? previous : {
    source: referred, medium: ['google','bing','baidu'].includes(referred) ? 'search' : referred ? 'referral' : '', landing: location.pathname
  });
  try { sessionStorage.setItem(key, JSON.stringify(current)); } catch { /* private browsing / blocked storage */ }
  window.siteAttribution = Object.freeze({ get: () => ({ ...current }) });
})();
