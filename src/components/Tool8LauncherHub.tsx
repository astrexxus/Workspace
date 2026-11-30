import { useState } from 'react';
import { CheckCircle2, Download, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { ROADMAP_TOOLS } from '../data/starterKitData';
import type { BlueprintSpec, LauncherBookmark, ToolId } from '../types/workspace';
import { downloadTextFile, generateLauncherHubHtml } from '../utils/exportGenerators';

interface Tool8LauncherHubProps {
  bookmarks: LauncherBookmark[];
  blueprints: BlueprintSpec[];
  completedToolIds: ToolId[];
  onAddBookmark: (bookmark: Omit<LauncherBookmark, 'id'>) => void;
  onDeleteBookmark: (id: string) => void;
  onSelectTool: (id: ToolId) => void;
  onMarkComplete: () => void;
}

export default function Tool8LauncherHub({
  bookmarks,
  blueprints,
  completedToolIds,
  onAddBookmark,
  onDeleteBookmark,
  onSelectTool,
  onMarkComplete,
}: Tool8LauncherHubProps) {
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Local File');
  const [showAdd, setShowAdd] = useState(false);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !target.trim()) return;
    onAddBookmark({
      title: title.trim(),
      target: target.trim(),
      description: description.trim() || 'Personal workspace shortcut.',
      category,
    });
    setTitle('');
    setTarget('');
    setDescription('');
    setShowAdd(false);
    onMarkComplete();
  }

  function handleDownloadHub() {
    const html = generateLauncherHubHtml(bookmarks, blueprints, ROADMAP_TOOLS, completedToolIds);
    downloadTextFile('index.html', html, 'text/html;charset=utf-8');
    onMarkComplete();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your Personal Workspace Dashboard</h2>
            <p className="text-sm text-slate-600 mt-1">
              Keep links to Google AI Studio, your local HTML tools, and your project folders in one place—then download a portable <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">index.html</code> homepage for your browser.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdd((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAdd ? 'Close Form' : 'Add Shortcut'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHub}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Portable index.html</span>
            </button>
          </div>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="bm-title" className="block text-xs font-medium text-slate-700 mb-1">
                Shortcut Name
              </label>
              <input
                id="bm-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., My Receipt Budget App"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bm-target" className="block text-xs font-medium text-slate-700 mb-1">
                URL or Local File Path
              </label>
              <input
                id="bm-target"
                required
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="e.g., ./budget-tool.html or https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bm-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Short Note
              </label>
              <input
                id="bm-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this tool do?"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bm-cat" className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <div className="flex gap-2">
                <select
                  id="bm-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="Local File">Local File</option>
                  <option value="Cloud Workspace">Cloud Workspace</option>
                  <option value="Local Utility">Local Utility</option>
                  <option value="Generated App">Generated App</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {bookmarks.map((bm) => (
            <div key={bm.id} className="rounded-lg border border-slate-200 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">{bm.category}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteBookmark(bm.id)}
                    aria-label={`Remove ${bm.title}`}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-1">{bm.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{bm.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-mono text-slate-500 truncate">{bm.target}</span>
                {bm.target.startsWith('http') && (
                  <a
                    href={bm.target}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">4-Phase Roadmap Overview</h3>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {completedToolIds.length} / {ROADMAP_TOOLS.length} completed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Step</th>
                <th className="py-2.5 pr-4 font-medium">Tool</th>
                <th className="py-2.5 pr-4 font-medium">Deliverable</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ROADMAP_TOOLS.map((tool) => {
                const done = completedToolIds.includes(tool.id);
                return (
                  <tr key={tool.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500 tabular-nums">{tool.number}</td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900">{tool.title}</div>
                      <div className="text-xs text-slate-500">{tool.phaseTitle}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{tool.outputLabel}</td>
                    <td className="py-3 pr-4 text-xs">
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ready</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">Not tested yet</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectTool(tool.id)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
                      >
                        Open Tool
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
