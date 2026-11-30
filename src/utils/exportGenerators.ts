import type { BlueprintSpec, LauncherBookmark, RoadmapToolMeta, VaultItem } from '../types/workspace';

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatBlueprintMarkdown(bp: BlueprintSpec): string {
  const inputsList = bp.inputs
    .map((inp) => `- ${inp.name} (${inp.inputType}): ${inp.description}`)
    .join('\n');
  const stepsList = bp.logicSteps.map((step, i) => `${i + 1}. ${step}`).join('\n');

  return `# ${bp.toolTitle}

## 1. Purpose
${bp.purpose}

## 2. Inputs
${inputsList}

## 3. Step-by-Step Logic
${stepsList}

## 4. Output Format
${bp.outputFormat}

---

## Ready-to-Use System Prompt
${bp.systemPrompt}
`;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function generateOfflineVaultHtml(items: VaultItem[]): string {
  const serialized = JSON.stringify(items).replaceAll('</script>', '<\\/script>');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Prompt & Template Vault</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.5; }
    .wrap { max-width: 960px; margin: 0 auto; padding: 32px 20px; }
    h1 { font-size: 24px; margin: 0 0 6px; }
    .sub { color: #475569; margin: 0 0 24px; font-size: 14px; }
    .controls { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
    input, textarea, select { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; background: #fff; }
    .btn { padding: 8px 16px; border: 1px solid #0f172a; background: #0f172a; color: #fff; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; }
    .btn-ghost { background: #fff; color: #0f172a; border-color: #cbd5e1; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 14px; }
    .card-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px; }
    .meta { font-size: 12px; color: #64748b; }
    pre { white-space: pre-wrap; background: #f1f5f9; padding: 12px; border-radius: 6px; font-size: 13px; margin: 10px 0 0; font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Prompt & Template Vault</h1>
    <p class="sub">Offline single-file vault exported from Workspace Architect. Changes save in this browser.</p>
    <div class="controls">
      <input id="search" type="search" placeholder="Search saved prompts..." style="flex:1;min-width:220px;" />
      <select id="cat" style="width:180px;">
        <option value="All">All Categories</option>
        <option value="Blueprints">Blueprints</option>
        <option value="System Prompts">System Prompts</option>
        <option value="UI Snippets">UI Snippets</option>
        <option value="Checklists">Checklists</option>
      </select>
    </div>
    <div class="card">
      <strong style="display:block;margin-bottom:10px;">Add New Template</strong>
      <div style="display:grid;gap:10px;">
        <input id="newTitle" placeholder="Template title" />
        <select id="newCat">
          <option value="System Prompts">System Prompts</option>
          <option value="Blueprints">Blueprints</option>
          <option value="UI Snippets">UI Snippets</option>
          <option value="Checklists">Checklists</option>
        </select>
        <textarea id="newBody" rows="4" placeholder="Paste prompt or blueprint text..."></textarea>
        <div><button class="btn" id="addBtn">Save to Vault</button></div>
      </div>
    </div>
    <div id="list"></div>
  </div>
  <script>
    const KEY = 'offline_prompt_vault_v1';
    const seed = ${serialized};
    let items = JSON.parse(localStorage.getItem(KEY) || 'null') || seed;
    const listEl = document.getElementById('list');
    const searchEl = document.getElementById('search');
    const catEl = document.getElementById('cat');
    function save() { localStorage.setItem(KEY, JSON.stringify(items)); render(); }
    function esc(s) { return s.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
    function render() {
      const q = searchEl.value.toLowerCase();
      const cat = catEl.value;
      const filtered = items.filter(it => (cat === 'All' || it.category === cat) && (it.title.toLowerCase().includes(q) || it.content.toLowerCase().includes(q)));
      listEl.innerHTML = filtered.map(it => \`
        <div class="card">
          <div class="card-head">
            <div>
              <strong>\${esc(it.title)}</strong>
              <div class="meta">\${esc(it.category)} · \${esc(it.updatedAt || 'Saved')}</div>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-ghost" onclick="copyItem('\${it.id}')">Copy</button>
              <button class="btn btn-ghost" onclick="delItem('\${it.id}')">Delete</button>
            </div>
          </div>
          <pre>\${esc(it.content)}</pre>
        </div>
      \`).join('') || '<p style="color:#64748b;">No matching templates.</p>';
    }
    window.copyItem = (id) => {
      const found = items.find(i => i.id === id);
      if (found) navigator.clipboard.writeText(found.content);
    };
    window.delItem = (id) => { items = items.filter(i => i.id !== id); save(); };
    document.getElementById('addBtn').onclick = () => {
      const title = document.getElementById('newTitle').value.trim();
      const category = document.getElementById('newCat').value;
      const content = document.getElementById('newBody').value.trim();
      if (!title || !content) return;
      items.unshift({ id: String(Date.now()), title, category, content, updatedAt: new Date().toLocaleDateString() });
      document.getElementById('newTitle').value = '';
      document.getElementById('newBody').value = '';
      save();
    };
    searchEl.oninput = render;
    catEl.onchange = render;
    render();
  </script>
</body>
</html>`;
}

export function generateLauncherHubHtml(
  bookmarks: LauncherBookmark[],
  blueprints: BlueprintSpec[],
  tools: RoadmapToolMeta[],
  completedIds: string[],
): string {
  const bookmarkCards = bookmarks
    .map(
      (b) => `
      <a class="card link-card" href="${escapeHtml(b.target)}" target="_blank" rel="noreferrer">
        <div class="meta">${escapeHtml(b.category)}</div>
        <h3>${escapeHtml(b.title)}</h3>
        <p>${escapeHtml(b.description)}</p>
        <div class="target">${escapeHtml(b.target)}</div>
      </a>`,
    )
    .join('\n');

  const toolRows = tools
    .map((t) => {
      const done = completedIds.includes(t.id);
      return `<tr>
        <td class="mono">${escapeHtml(t.number)}</td>
        <td><strong>${escapeHtml(t.title)}</strong><div class="meta">${escapeHtml(t.phaseTitle)}</div></td>
        <td>${escapeHtml(t.outputLabel)}</td>
        <td>${done ? 'Completed' : 'In Progress'}</td>
      </tr>`;
    })
    .join('\n');

  const blueprintList =
    blueprints.length > 0
      ? blueprints
          .map(
            (bp) => `<div class="card">
          <div class="meta">Blueprint · ${escapeHtml(bp.createdAt)}</div>
          <h3>${escapeHtml(bp.toolTitle)}</h3>
          <p>${escapeHtml(bp.purpose)}</p>
        </div>`,
          )
          .join('\n')
      : '<p class="meta">No blueprints exported yet. Create one with Tool 1 in Workspace Architect.</p>';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My AI Workspace Launcher Hub</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.5; }
    .wrap { max-width: 1080px; margin: 0 auto; padding: 36px 24px; }
    h1 { font-size: 28px; margin: 0 0 6px; }
    h2 { font-size: 18px; margin: 32px 0 12px; }
    h3 { font-size: 16px; margin: 4px 0 6px; }
    p { margin: 0; color: #475569; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .card { display: block; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; text-decoration: none; color: inherit; }
    .link-card:hover { border-color: #2563eb; }
    .meta { font-size: 12px; color: #64748b; }
    .target { margin-top: 10px; font-size: 12px; color: #2563eb; font-family: ui-monospace, monospace; word-break: break-all; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    th { background: #f1f5f9; font-size: 12px; color: #475569; }
    .mono { font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Personal AI Workspace Hub</h1>
    <p>Your portable offline launcher for local tools, Google AI Studio bookmarks, and saved blueprints.</p>

    <h2>Quick Bookmarks</h2>
    <div class="grid">${bookmarkCards}</div>

    <h2>Saved Tool Blueprints</h2>
    <div class="grid">${blueprintList}</div>

    <h2>4-Phase Starter Kit Progress</h2>
    <table>
      <thead><tr><th>Step</th><th>Tool</th><th>Deliverable</th><th>Status</th></tr></thead>
      <tbody>${toolRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}
