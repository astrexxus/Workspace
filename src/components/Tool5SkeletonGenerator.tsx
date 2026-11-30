import { useEffect, useState } from 'react';
import { Check, Code2, Copy, Download, Eye, Loader2, Play } from 'lucide-react';
import type { BlueprintSpec } from '../types/workspace';
import { downloadTextFile, formatBlueprintMarkdown } from '../utils/exportGenerators';

interface SkeletonResult {
  fileName: string;
  summary: string;
  howToRun: string[];
  code: string;
}

interface Tool5SkeletonGeneratorProps {
  blueprints: BlueprintSpec[];
  selectedBlueprintForSkeleton: BlueprintSpec | null;
  onMarkComplete: () => void;
}

export default function Tool5SkeletonGenerator({
  blueprints,
  selectedBlueprintForSkeleton,
  onMarkComplete,
}: Tool5SkeletonGeneratorProps) {
  const [blueprintText, setBlueprintText] = useState('');
  const [format, setFormat] = useState<'html' | 'python'>('html');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SkeletonResult | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedBlueprintForSkeleton) {
      setBlueprintText(formatBlueprintMarkdown(selectedBlueprintForSkeleton));
    } else if (blueprints.length > 0 && !blueprintText) {
      setBlueprintText(formatBlueprintMarkdown(blueprints[0]));
    }
  }, [selectedBlueprintForSkeleton, blueprints, blueprintText]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!blueprintText.trim()) {
      setError('Paste a 4-part blueprint or generate one in Tool 1 first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/architect/generate-skeleton', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blueprintText, format }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate starter project.');
      }
      setResult(data);
      setViewMode(format === 'html' ? 'preview' : 'code');
      onMarkComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!result) return;
    navigator.clipboard.writeText(result.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Turn a Blueprint Into a Working Starter App</h2>
            <p className="text-sm text-slate-600 mt-1">
              Load any 4-part blueprint from Tool 1 (or paste your own) and generate a single-file <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">index.html</code> web app or <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">app.py</code> script.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFormat('html')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                format === 'html' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Single-File HTML App
            </button>
            <button
              type="button"
              onClick={() => setFormat('python')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                format === 'python' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Python 3 Script
            </button>
          </div>
        </div>

        {blueprints.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Load from Tool 1:</span>
            {blueprints.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => setBlueprintText(formatBlueprintMarkdown(bp))}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {bp.toolTitle}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label htmlFor="skeleton-blueprint" className="block text-xs font-medium text-slate-700 mb-1.5">
              4-Part Blueprint
            </label>
            <textarea
              id="skeleton-blueprint"
              rows={7}
              value={blueprintText}
              onChange={(e) => setBlueprintText(e.target.value)}
              placeholder="Paste your Purpose, Inputs, Step-by-Step Logic, and Output Format..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Starter Project...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Generate Starter App</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">Generated Starter File · {result.fileName}</div>
              <p className="text-sm text-slate-800 max-w-2xl">{result.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {result.fileName.endsWith('.html') && (
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mr-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      viewMode === 'preview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('code')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      viewMode === 'code' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Code</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile(result.fileName, result.code)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {result.fileName}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-500">How to run this at $0 cost</div>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {result.howToRun.map((step, idx) => (
                <li key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  <span className="font-mono font-semibold text-slate-900 mr-1.5">{idx + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {viewMode === 'preview' && result.fileName.endsWith('.html') ? (
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <iframe
                title="Generated App Preview"
                sandbox="allow-scripts allow-forms"
                srcDoc={result.code}
                className="w-full h-[460px] bg-white"
              />
            </div>
          ) : (
            <pre className="max-h-[460px] overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre">
              {result.code}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
