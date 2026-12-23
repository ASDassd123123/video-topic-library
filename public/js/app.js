// 前台：选题浏览、筛选与搜索
const $ = (id) => document.getElementById(id);

const els = {
  platform: $('filter-platform'),
  category: $('filter-category'),
  tag: $('filter-tag'),
  status: $('filter-status'),
  q: $('filter-q'),
  grid: $('topic-grid'),
  empty: $('empty'),
  stats: $('stats'),
  reset: $('btn-reset')
};

let meta = { platforms: [], categories: [], tags: [] };

function fillSelect(select, values, placeholder) {
  const current = select.value;
  select.innerHTML = `<option value="">${placeholder}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join('');
  if ([...select.options].some((o) => o.value === current)) select.value = current;
}

async function loadMeta() {
  const res = await fetch('/api/meta');
  meta = await res.json();
  fillSelect(els.platform, meta.platforms, '全部平台');
  fillSelect(els.category, meta.categories, '全部分类');
  fillSelect(els.tag, meta.tags, '全部标签');
}

function badgeList(arr, cls = '') {
  return (arr || [])
    .map((t) => `<span class="badge tag ${cls}">${t}</span>`)
    .join('');
}

function render(topics) {
  els.stats.innerHTML = `共 <strong>${topics.length}</strong> 条选题`;
  if (!topics.length) {
    els.grid.innerHTML = '';
    els.empty.style.display = 'block';
    return;
  }
  els.empty.style.display = 'none';
  els.grid.innerHTML = topics.map((t) => `
    <div class="card">
      <div class="badges">
        ${(t.platforms || []).map((p) => `<span class="badge">${p}</span>`).join('')}
        <span class="badge status">${t.status || '待拍摄'}</span>
      </div>
      <h3>${t.title}</h3>
      <div class="summary">${t.summary || ''}</div>
      <div class="angle">${t.angle || ''}</div>
      <div class="badges">${badgeList(t.tags)}</div>
      <div class="meta-row">
        <span>分类：${t.category || '—'}</span>
        <span>时长：${t.duration || '—'}</span>
        <span>难度：${t.difficulty || '—'}</span>
      </div>
    </div>
  `).join('');
}

async function loadTopics() {
  const params = new URLSearchParams();
  if (els.platform.value) params.set('platform', els.platform.value);
  if (els.category.value) params.set('category', els.category.value);
  if (els.tag.value) params.set('tag', els.tag.value);
  if (els.status.value) params.set('status', els.status.value);
  if (els.q.value.trim()) params.set('q', els.q.value.trim());
  const res = await fetch('/api/topics?' + params.toString());
  const data = await res.json();
  render(data.topics || []);
}

function bindEvents() {
  [els.platform, els.category, els.tag, els.status].forEach((el) =>
    el.addEventListener('change', loadTopics)
  );
  els.q.addEventListener('input', () => {
    clearTimeout(els.q._t);
    els.q._t = setTimeout(loadTopics, 250);
  });
  els.reset.addEventListener('click', () => {
    els.platform.value = '';
    els.category.value = '';
    els.tag.value = '';
    els.status.value = '';
    els.q.value = '';
    loadTopics();
  });
}

(async function init() {
  await loadMeta();
  bindEvents();
  await loadTopics();
})();
