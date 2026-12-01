const CONTRIBUTOR_STUDENT_ID = '716690';
const $ = id => document.getElementById(id);
$('author').textContent = CONTRIBUTOR_STUDENT_ID;
const esc = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

async function load() {
  $('msg').textContent = '';
  try {
    const cfg = await (await fetch('config.json')).json();
    const headers = { apikey: cfg.supabaseAnonKey };
    const get = async p => {
      const r = await fetch(`${cfg.supabaseUrl}/rest/v1/${p}`, { headers });
      if (!r.ok) throw new Error(`${r.status}: ${await r.text()}`);
      return r.json();
    };
    const [tasks, categories] = await Promise.all([
      get('tasks?select=id,completed,category_id'),
      get('categories?select=id,name&order=id.asc')
    ]);
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    $('total').textContent = total;
    $('done').textContent = done;
    $('open').textContent = total - done;
    $('pct').textContent = total ? ((done / total) * 100).toFixed(1) + '%' : '0%';
    const rows = categories.map(c => [c.name, tasks.filter(t => t.category_id === c.id).length]);
    rows.push(['No category', tasks.filter(t => t.category_id == null).length]);
    $('perCat').innerHTML = rows.map(([n, k]) => `<tr><th>${esc(n)}</th><td>${k}</td></tr>`).join('');
  } catch (e) { $('msg').textContent = e.message; }
}
$('refresh').addEventListener('click', load);
load();