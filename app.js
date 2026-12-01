let BASE, HEADERS;
let categories = [], tasks = [], editingId = null;
const $ = id => document.getElementById(id);

async function api(path, options = {}) {
  const res = await fetch(`${BASE}/rest/v1/${path}`, {
    ...options,
    headers: { ...HEADERS, ...(options.headers || {}) }
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json().catch(() => null); // DELETE returns an empty body
}

function showError(e) { $('msg').textContent = e ? e.message : ''; }

// GET /categories?select=*
async function loadCategories() {
  categories = await api('categories?select=*&order=id.asc');
  $('catList').textContent = categories.map(c => c.name).join(', ') || 'No categories yet.';
  const opts = categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const keepForm = $('category').value, keepFilter = $('fCat').value;
  $('category').innerHTML = '<option value="">No category</option>' + opts;
  $('fCat').innerHTML = '<option value="">All categories</option>' + opts;
  $('category').value = keepForm; $('fCat').value = keepFilter;
}

// GET /tasks?select=*,categories(name)[&category_id=eq.X][&completed=eq.Y]
async function loadTasks() {
  let q = 'tasks?select=*,categories(name)&order=id.desc';
  if ($('fCat').value) q += `&category_id=eq.${$('fCat').value}`;
  if ($('fStatus').value) q += `&completed=eq.${$('fStatus').value}`;
  tasks = await api(q);
  renderTasks();
}

function esc(s) { const d = document.createElement('div'); d.textContent = s ?? ''; return d.innerHTML; }

function renderTasks() {
  const ul = $('tasks');
  if (!tasks.length) { ul.innerHTML = '<li class="desc">No tasks match. Add one above.</li>'; return; }
  ul.innerHTML = tasks.map(t => `
    <li class="task ${t.completed ? 'done' : ''}">
      <input type="checkbox" data-toggle="${t.id}" ${t.completed ? 'checked' : ''} aria-label="Completed">
      <div><div class="title">${esc(t.title)}</div>
           <div class="desc">${esc(t.description)}</div></div>
      <span class="badge">${esc(t.categories?.name || 'No category')}</span>
      <div class="actions">
        <select data-cat="${t.id}" aria-label="Change category">
          <option value="">No category</option>
          ${categories.map(c => `<option value="${c.id}" ${c.id === t.category_id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
        <button data-edit="${t.id}">Edit</button>
        <button class="danger" data-del="${t.id}">Delete</button>
      </div>
    </li>`).join('');
}

function resetForm() {
  editingId = null; $('taskForm').reset();
  $('formTitle').textContent = 'New task'; $('saveBtn').textContent = 'Add task'; $('cancelBtn').hidden = true;
}

async function run(fn) { try { showError(); await fn(); } catch (e) { showError(e); } }

// POST /categories
$('catForm').addEventListener('submit', e => { e.preventDefault(); run(async () => {
  await api('categories', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({ name: $('catName').value.trim() }) });
  $('catForm').reset(); await loadCategories(); await loadTasks();
}); });

// POST /tasks  or  PATCH /tasks?id=eq.X
$('taskForm').addEventListener('submit', e => { e.preventDefault(); run(async () => {
  const body = { title: $('title').value.trim(), description: $('description').value.trim() || null,
                 category_id: $('category').value ? Number($('category').value) : null };
  const h = { 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (editingId) await api(`tasks?id=eq.${editingId}`, { method: 'PATCH', headers: h, body: JSON.stringify(body) });
  else await api('tasks', { method: 'POST', headers: h, body: JSON.stringify(body) });
  resetForm(); await loadTasks();
}); });

$('cancelBtn').addEventListener('click', resetForm);
$('fCat').addEventListener('change', () => run(loadTasks));
$('fStatus').addEventListener('change', () => run(loadTasks));

$('tasks').addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.del) run(async () => {
    await api(`tasks?id=eq.${t.dataset.del}`, { method: 'DELETE' }); await loadTasks();
  });
  if (t.dataset.edit) {
    const task = tasks.find(x => x.id === Number(t.dataset.edit));
    editingId = task.id; $('title').value = task.title; $('description').value = task.description || '';
    $('category').value = task.category_id ?? '';
    $('formTitle').textContent = 'Edit task'; $('saveBtn').textContent = 'Save changes'; $('cancelBtn').hidden = false;
    $('title').focus();
  }
});

$('tasks').addEventListener('change', e => {
  const t = e.target, h = { 'Content-Type': 'application/json' };
  if (t.dataset.toggle) run(async () => {
    await api(`tasks?id=eq.${t.dataset.toggle}`, { method: 'PATCH', headers: h, body: JSON.stringify({ completed: t.checked }) });
    await loadTasks();
  });
  if (t.dataset.cat) run(async () => {
    await api(`tasks?id=eq.${t.dataset.cat}`, { method: 'PATCH', headers: h,
      body: JSON.stringify({ category_id: t.value ? Number(t.value) : null }) });
    await loadTasks();
  });
});

(async () => {
  try {
    const cfg = await (await fetch('config.json')).json();
    BASE = cfg.supabaseUrl;
    HEADERS = { apikey: cfg.supabaseAnonKey };
    await loadCategories(); await loadTasks();
  } catch (e) { showError(e); }
})();
