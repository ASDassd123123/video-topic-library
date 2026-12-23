// 后台：选题的新增、编辑、删除
const $ = (id) => document.getElementById(id);

const tbody = $('topic-tbody');
const stats = $('stats');
const mask = $('modal-mask');
const modalTitle = $('modal-title');
let editingId = null;
let meta = { categories: [] };

function splitList(str) {
  return [...new Set(
    (str || '').split(/[,，、]/).map((s) => s.trim()).filter(Boolean)
  )];
}

async function loadMeta() {
  const res = await fetch('/api/meta');
  meta = await res.json();
  $('f-category').innerHTML =
    meta.categories.map((c) => `<option value="${c}">${c}</option>`).join('');
}

async function loadTopics() {
  const res = await fetch('/api/topics');
  const data = await res.json();
  const topics = data.topics || [];
  stats.innerHTML = `共 <strong>${topics.length}</strong> 条选题`;
  tbody.innerHTML = topics.map((t) => `
    <tr>
      <td><strong>${t.title}</strong><div style="color:#6b7686;font-size:12px;margin-top:4px">${t.summary || ''}</div></td>
      <td>${(t.platforms || []).join('、')}</td>
      <td>${t.category || '—'}</td>
      <td>${(t.tags || []).join('、')}</td>
      <td>${t.status || '待拍摄'}</td>
      <td>${t.duration || '—'} / ${t.difficulty || '—'}</td>
      <td>
        <div class="ops">
          <button class="link-btn" data-edit="${t.id}">编辑</button>
          <button class="link-btn danger" data-del="${t.id}">删除</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openModal(topic) {
  editingId = topic ? topic.id : null;
  modalTitle.textContent = topic ? '编辑选题' : '新增选题';
  $('f-title').value = topic ? topic.title : '';
  $('f-platforms').value = topic ? (topic.platforms || []).join(',') : '';
  $('f-category').value = topic ? topic.category : (meta.categories[0] || '');
  $('f-tags').value = topic ? (topic.tags || []).join(',') : '';
  $('f-status').value = topic ? topic.status : '待拍摄';
  $('f-duration').value = topic ? topic.duration : '';
  $('f-difficulty').value = topic ? topic.difficulty : '简单';
  $('f-summary').value = topic ? topic.summary : '';
  $('f-angle').value = topic ? topic.angle : '';
  mask.classList.add('show');
}

function closeModal() {
  mask.classList.remove('show');
  editingId = null;
}

function collectForm() {
  return {
    title: $('f-title').value.trim(),
    platforms: splitList($('f-platforms').value),
    category: $('f-category').value,
    tags: splitList($('f-tags').value),
    status: $('f-status').value,
    duration: $('f-duration').value.trim(),
    difficulty: $('f-difficulty').value,
    summary: $('f-summary').value.trim(),
    angle: $('f-angle').value.trim()
  };
}

async function save() {
  const body = collectForm();
  if (!body.title) {
    alert('标题不能为空');
    return;
  }
  const url = editingId ? `/api/topics/${editingId}` : '/api/topics';
  const method = editingId ? 'PUT' : 'POST';
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    alert(err.message || '保存失败');
    return;
  }
  closeModal();
  await loadTopics();
}

async function remove(id) {
  if (!confirm('确定删除这条选题吗？删除后不可恢复。')) return;
  const res = await fetch(`/api/topics/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    alert('删除失败');
    return;
  }
  await loadTopics();
}

document.addEventListener('click', (e) => {
  const editId = e.target.dataset && e.target.dataset.edit;
  const delId = e.target.dataset && e.target.dataset.del;
  if (editId) {
    fetch(`/api/topics/${editId}`).then((r) => r.json()).then((t) => openModal(t));
  } else if (delId) {
    remove(delId);
  }
});

$('btn-add').addEventListener('click', () => openModal(null));
$('btn-cancel').addEventListener('click', closeModal);
$('btn-save').addEventListener('click', save);
mask.addEventListener('click', (e) => {
  if (e.target === mask) closeModal();
});

(async function init() {
  await loadMeta();
  await loadTopics();
})();
