import { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, Wrench } from 'lucide-react';
import { downloadTextFile } from '../utils/exportGenerators';

interface BugFixResult {
  whatBroke: string;
  whyItHappened: string;
  howToVerify: string[];
  fixedFileName: string;
  fixedCode: string;
}

interface Tool4BugFixerProps {
  initialBundle: string;
  onMarkComplete: () => void;
}

const SAMPLE_BROKEN_CODE = `<!doctype html>
<html>
  <body>
    <h2>Tip Calculator</h2>
    <input id="billAmount" type="number" value="40" />
    <button id="calcBtn">Calculate 15% Tip</button>
    <p id="result"></p>
    <script>
      document.getElementById('calcButton').addEventListener('click', function () {
        const bill = Number(document.getElementById('billAmount').value);
        document.getElementById('result').textContent = 'Tip: $' + (bill * 0.15).toFixed(2);
      });
    </script>
  </body>
</html>`;

const SAMPLE_ERROR = `Uncaught TypeError: Cannot read properties of null (reading 'addEventListener') at index.html:9`;

export default function Tool4BugFixer({ initialBundle, onMarkComplete }: Tool4BugFixerProps) {
  const [codeBundle, setCodeBundle] = useState(initialBundle);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<BugFixResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialBundle) {
      setCodeBundle(initialBundle);
    }
  }, [initialBundle]);

  async function handleFix(e: React.FormEvent) {
    e.preventDefault();
    if (!codeBundle.trim() || !errorMessage.trim()) {
      setApiError('Paste both your code (or project bundle) and the error message.');
      return;
    }
    setLoading(true);
    setApiError(null);

    try {
      const response = await fetch('/api/architect/fix-bug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codeBundle, errorMessage }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not analyze the bug.');
      }
      setResult(data);
      onMarkComplete();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopyFixed() {
    if (!result) return;
    navigator.clipboard.writeText(result.fixedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Fix Errors Without Guessing Where Code Goes</h2>
            <p className="text-sm text-slate-600 mt-1">
              Paste your bundled <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">.txt</code> or single file along with the error message. You will get a plain-English explanation and the full replacement file.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCodeBundle(SAMPLE_BROKEN_CODE);
              setErrorMessage(SAMPLE_ERROR);
              setApiError(null);
            }}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sample Bug
          </button>
        </div>

        <form onSubmit={handleFix} className="space-y-4">
          <div>
            <label htmlFor="bug-code" className="block text-xs font-medium text-slate-700 mb-1.5">
              Your code or bundled .txt file
            </label>
            <textarea
              id="bug-code"
              rows={7}
              value={codeBundle}
              onChange={(e) => setCodeBundle(e.target.value)}
              placeholder="Paste your file contents or project-bundle.txt here..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label htmlFor="bug-error" className="block text-xs font-medium text-slate-700 mb-1.5">
              Error message (or describe what is happening instead)
            </label>
            <textarea
              id="bug-error"
              rows={2}
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              placeholder="e.g., Uncaught TypeError: Cannot read properties of null..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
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
                  <span>Diagnosing in Plain English...</span>
                </>
              ) : (
                <>
                  <Wrench className="w-4 h-4" />
                  <span>Explain & Fix File</span>
                </>
              )}
            </button>
          </div>
        </form>

        {apiError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {apiError}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-200 pb-5">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">What Broke (Plain English)</div>
              <p className="text-sm text-slate-800 leading-relaxed">{result.whatBroke}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Why It Happened</div>
              <p className="text-sm text-slate-800 leading-relaxed">{result.whyItHappened}</p>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 mb-2">How to Verify the Fix</div>
            <ol className="space-y-1.5">
              {result.howToVerify.map((step, idx) => (
                <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                  <span className="font-mono text-xs text-slate-500 tabular-nums pt-0.5">{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-900">
                Complete Replacement File: <span className="font-mono text-xs text-slate-600">{result.fixedFileName}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyFixed}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied File' : 'Copy Full File'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(result.fixedFileName || 'fixed-file.txt', result.fixedCode)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {result.fixedFileName}</span>
                </button>
              </div>
            </div>
            <pre className="max-h-96 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre">
              {result.fixedCode}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
