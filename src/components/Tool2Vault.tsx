import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Search, Trash2 } from 'lucide-react';
import type { VaultCategory, VaultItem } from '../types/workspace';
import { downloadTextFile, generateOfflineVaultHtml } from '../utils/exportGenerators';

interface Tool2VaultProps {
  items: VaultItem[];
  onAddItem: (item: Omit<VaultItem, 'id' | 'updatedAt'>) => void;
  onDeleteItem: (id: string) => void;
  onMarkComplete: () => void;
}

const CATEGORIES: ('All' | VaultCategory)[] = ['All', 'Blueprints', 'System Prompts', 'UI Snippets', 'Checklists'];

export default function Tool2Vault({ items, onAddItem, onDeleteItem, onMarkComplete }: Tool2VaultProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | VaultCategory>('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<VaultCategory>('System Prompts');
  const [content, setContent] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q || item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [items, search, selectedCategory]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddItem({
      title: title.trim(),
      category,
      content: content.trim(),
    });
    setTitle('');
    setContent('');
    setShowAddForm(false);
    onMarkComplete();
  }

  function handleCopy(item: VaultItem) {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);
    onMarkComplete();
    window.setTimeout(() => setCopiedId(null), 1600);
  }

  function handleDownloadOfflineVault() {
    const html = generateOfflineVaultHtml(items);
    downloadTextFile('vault.html', html, 'text/html;charset=utf-8');
    onMarkComplete();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your Prompt & Template Library</h2>
            <p className="text-sm text-slate-600 mt-1">
              Store reusable prompts and blueprints locally, copy them in one click, or export a standalone <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">vault.html</code> file that works offline in any browser.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddForm ? 'Close Form' : 'New Template'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadOfflineVault}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download vault.html</span>
            </button>
          </div>
        </div>

        {showAddForm && (
          <form onSubmit={handleSave} className="pt-4 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="vault-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Template Title
                </label>
                <input
                  id="vault-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Weekly Study Planner Prompt"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="vault-category" className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="vault-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultCategory)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="System Prompts">System Prompts</option>
                  <option value="Blueprints">Blueprints</option>
                  <option value="UI Snippets">UI Snippets</option>
                  <option value="Checklists">Checklists</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="vault-content" className="block text-xs font-medium text-slate-700 mb-1">
                Prompt or Blueprint Text
              </label>
              <textarea
                id="vault-content"
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste the exact instructions you want to reuse..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Save Template
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter templates..."
              aria-label="Filter templates"
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
          <h3 className="text-sm font-medium text-slate-900">No templates match your filter</h3>
          <p className="text-xs text-slate-500">
            Clear your search or click New Template above to add a reusable prompt.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 mb-0.5">
                    {item.category} · {item.updatedAt}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <pre className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-800 whitespace-pre-wrap font-mono leading-relaxed">
                {item.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
