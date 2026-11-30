import { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Trash2 } from 'lucide-react';
import { BUNDLER_PYTHON_SCRIPT } from '../data/starterKitData';
import { downloadTextFile } from '../utils/exportGenerators';

interface BundledFileEntry {
  path: string;
  content: string;
  size: number;
}

interface Tool3BundlerProps {
  onSendBundleToBugFixer: (bundleText: string) => void;
  onMarkComplete: () => void;
}

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.ts',
  '.tsx',
  '.jsx',
  '.py',
  '.json',
  '.md',
  '.txt',
  '.yml',
  '.yaml',
  '.sql',
  '.sh',
]);

const SKIP_SEGMENTS = ['node_modules', '.git', 'dist', 'build', '__pycache__', '.next', '.venv', 'venv'];

function shouldIncludeFile(relPath: string): boolean {
  const parts = relPath.split('/');
  if (parts.some((p) => SKIP_SEGMENTS.includes(p))) return false;
  const dotIdx = relPath.lastIndexOf('.');
  if (dotIdx === -1) return false;
  return TEXT_EXTENSIONS.has(relPath.slice(dotIdx).toLowerCase());
}

export default function Tool3Bundler({ onSendBundleToBugFixer, onMarkComplete }: Tool3BundlerProps) {
  const [files, setFiles] = useState<BundledFileEntry[]>([]);
  const [copiedMode, setCopiedMode] = useState<'bundle' | 'python' | null>(null);
  const [activeTab, setActiveTab] = useState<'browser' | 'python'>('browser');
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileSelection(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const loaded: BundledFileEntry[] = [];

    for (const file of Array.from(fileList)) {
      const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      if (!shouldIncludeFile(relPath)) continue;
      if (file.size > 300_000) continue;
      const content = await file.text();
      loaded.push({ path: relPath, content, size: file.size });
    }

    loaded.sort((a, b) => a.path.localeCompare(b.path));
    setFiles(loaded);
    if (loaded.length > 0) {
      onMarkComplete();
    }
  }

  const bundleText = useMemo(() => {
    if (files.length === 0) return '';
    return files
      .map((f) => `=== FILE: ${f.path} ===\n${f.content.trimEnd()}\n`)
      .join('\n');
  }, [files]);

  function loadSampleProject() {
    setFiles([
      {
        path: 'my-todo-app/index.html',
        size: 380,
        content: `<!doctype html>
<html>
  <body>
    <h1>Quick Task List</h1>
    <input id="task" placeholder="Add task..." />
    <button onclick="addTask()">Add</button>
    <ul id="list"></ul>
    <script src="app.js"></script>
  </body>
</html>`,
      },
      {
        path: 'my-todo-app/app.js',
        size: 210,
        content: `function addTask() {
  const input = document.getElementById('task');
  const li = document.createElement('li');
  li.textContent = input.value;
  document.getElementById('list').appendChild(li);
  input.value = '';
}`,
      },
    ]);
    onMarkComplete();
  }

  function handleCopy(kind: 'bundle' | 'python') {
    const text = kind === 'bundle' ? bundleText : BUNDLER_PYTHON_SCRIPT;
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedMode(kind);
    onMarkComplete();
    window.setTimeout(() => setCopiedMode(null), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Combine Any Project Folder into One .txt File</h2>
            <p className="text-sm text-slate-600 mt-1">
              Automatically skips heavy folders like <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">node_modules</code> and <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.git</code> so you can share your whole project with AI in one paste.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('browser')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'browser' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Browser Bundler
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('python')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'python' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              bundler.py Script
            </button>
          </div>
        </div>

        {activeTab === 'browser' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <div className="text-sm font-medium text-slate-800">
                Select a project folder or individual code files from your computer
              </div>
              <p className="text-xs text-slate-500">
                Everything runs privately inside your browser. No files are uploaded unless you paste them into an AI prompt.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <input
                  ref={folderInputRef}
                  type="file"
                  className="hidden"
                  webkitdirectory=""
                  multiple
                  onChange={(e) => handleFileSelection(e.target.files)}
                />
                <input
                  ref={filesInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  onChange={(e) => handleFileSelection(e.target.files)}
                />

                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Choose Folder</span>
                </button>
                <button
                  type="button"
                  onClick={() => filesInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Choose Files</span>
                </button>
                <button
                  type="button"
                  onClick={loadSampleProject}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load Sample Project
                </button>
              </div>
            </div>

            {files.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-medium text-slate-600 tabular-nums">
                    {files.length} files bundled · {bundleText.length.toLocaleString()} characters
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('bundle')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedMode === 'bundle' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedMode === 'bundle' ? 'Copied Bundle' : 'Copy Bundle'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadTextFile('project-bundle.txt', bundleText)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .txt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSendBundleToBugFixer(bundleText)}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Send to Tool 4 Bug Fixer
                    </button>
                    <button
                      type="button"
                      onClick={() => setFiles([])}
                      aria-label="Clear bundled files"
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <pre className="max-h-80 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre-wrap">
                  {bundleText}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Save <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">bundler.py</code> inside any project folder and run <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">python3 bundler.py</code>.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('python')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedMode === 'python' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedMode === 'python' ? 'Copied Script' : 'Copy bundler.py'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile('bundler.py', BUNDLER_PYTHON_SCRIPT, 'text/x-python;charset=utf-8');
                    onMarkComplete();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download bundler.py</span>
                </button>
              </div>
            </div>
            <pre className="max-h-96 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre">
              {BUNDLER_PYTHON_SCRIPT}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
