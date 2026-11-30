import { useState } from 'react';
import { ArrowRight, BookmarkPlus, Check, Copy, Loader2, Sparkles } from 'lucide-react';
import { IDEA_EXAMPLES } from '../data/starterKitData';
import type { BlueprintSpec } from '../types/workspace';
import { formatBlueprintMarkdown } from '../utils/exportGenerators';

interface Tool1TranslatorProps {
  blueprints: BlueprintSpec[];
  onSaveBlueprint: (blueprint: BlueprintSpec) => void;
  onSendToVault: (blueprint: BlueprintSpec) => void;
  onOpenInSkeleton: (blueprint: BlueprintSpec) => void;
  onMarkComplete: () => void;
  isCompleted: boolean;
}

export default function Tool1Translator({
  blueprints,
  onSaveBlueprint,
  onSendToVault,
  onOpenInSkeleton,
  onMarkComplete,
  isCompleted,
}: Tool1TranslatorProps) {
  const [idea, setIdea] = useState('');
  const [goalContext, setGoalContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeBlueprint, setActiveBlueprint] = useState<BlueprintSpec | null>(blueprints[0] ?? null);
  const [copiedKey, setCopiedKey] = useState<'full' | 'prompt' | null>(null);
  const [vaultSavedId, setVaultSavedId] = useState<string | null>(null);

  async function handleTranslate(e: React.FormEvent) {
    e.preventDefault();
    if (!idea.trim()) {
      setError('Type a short 1–2 sentence idea above or click one of the starter examples.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/architect/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, goalContext }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not translate your idea.');
      }

      const newBlueprint: BlueprintSpec = {
        id: `bp-${Date.now()}`,
        createdAt: new Date().toLocaleDateString(),
        rawIdea: idea.trim(),
        toolTitle: data.toolTitle,
        purpose: data.purpose,
        inputs: Array.isArray(data.inputs) ? data.inputs : [],
        logicSteps: Array.isArray(data.logicSteps) ? data.logicSteps : [],
        outputFormat: data.outputFormat,
        systemPrompt: data.systemPrompt,
        nextStepTip: data.nextStepTip,
      };

      setActiveBlueprint(newBlueprint);
      onSaveBlueprint(newBlueprint);
      onMarkComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopy(kind: 'full' | 'prompt') {
    if (!activeBlueprint) return;
    const text = kind === 'full' ? formatBlueprintMarkdown(activeBlueprint) : activeBlueprint.systemPrompt;
    navigator.clipboard.writeText(text);
    setCopiedKey(kind);
    window.setTimeout(() => setCopiedKey(null), 1800);
  }

  function handleSaveVault() {
    if (!activeBlueprint) return;
    onSendToVault(activeBlueprint);
    setVaultSavedId(activeBlueprint.id);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              What is your first rough tool idea?
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Describe something small you wish existed in 1 or 2 plain sentences. I will convert it into a structured 4-part blueprint (Purpose, Inputs, Step-by-Step Logic, Output Format) plus a ready-to-use system prompt.
            </p>
          </div>
          {isCompleted && (
            <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
              Tested and ready
            </span>
          )}
        </div>

        <form onSubmit={handleTranslate} className="space-y-4">
          <div>
            <label htmlFor="rough-idea" className="block text-sm font-medium text-slate-800 mb-1.5">
              Your rough idea
            </label>
            <textarea
              id="rough-idea"
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Example: I want a simple tool where I paste messy meeting notes and it pulls out every action item, who owns it, and when it is due."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 mr-1">Try an example:</span>
            {IDEA_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => {
                  setIdea(example.idea);
                  setError(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {example.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="flex-1 max-w-md">
              <label htmlFor="goal-context" className="block text-xs font-medium text-slate-600 mb-1">
                Who will use this? (Optional)
              </label>
              <input
                id="goal-context"
                type="text"
                value={goalContext}
                onChange={(e) => setGoalContext(e.target.value)}
                placeholder="e.g., Just me on my laptop, or a study group"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Building Blueprint...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Translate to 4-Part Blueprint</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
      </div>

      {blueprints.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">Saved blueprints:</span>
          {blueprints.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => setActiveBlueprint(bp)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeBlueprint?.id === bp.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {bp.toolTitle}
            </button>
          ))}
        </div>
      )}

      {activeBlueprint ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">
                4-Part Blueprint · Created {activeBlueprint.createdAt}
              </div>
              <h3 className="text-xl font-semibold text-slate-900">{activeBlueprint.toolTitle}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy('full')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'full' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'full' ? 'Copied Blueprint' : 'Copy Full Blueprint'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveVault}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {vaultSavedId === activeBlueprint.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <BookmarkPlus className="w-3.5 h-3.5" />
                )}
                <span>{vaultSavedId === activeBlueprint.id ? 'Saved in Vault' : 'Save to Tool 2 Vault'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenInSkeleton(activeBlueprint)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Build App in Tool 5</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">01. Purpose</div>
              <p className="text-sm text-slate-800 leading-relaxed">{activeBlueprint.purpose}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">04. Output Format</div>
              <p className="text-sm text-slate-800 leading-relaxed">{activeBlueprint.outputFormat}</p>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500">02. Inputs</div>
              <ul className="space-y-2">
                {activeBlueprint.inputs.map((inp, idx) => (
                  <li key={idx} className="text-sm text-slate-700 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                    <span className="font-medium text-slate-900">{inp.name}</span>{' '}
                    <span className="text-xs text-slate-500">({inp.inputType})</span>
                    <div className="text-slate-600 text-xs mt-0.5">{inp.description}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-500">03. Step-by-Step Logic</div>
              <ol className="space-y-2">
                {activeBlueprint.logicSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="font-mono text-xs text-slate-500 tabular-nums pt-0.5">{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-semibold text-slate-700">
                Copy-Paste Ready System Prompt (Use in Google AI Studio or Tool 7)
              </div>
              <button
                type="button"
                onClick={() => handleCopy('prompt')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'prompt' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'prompt' ? 'Copied Prompt' : 'Copy Prompt'}</span>
              </button>
            </div>
            <pre className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-mono">
              {activeBlueprint.systemPrompt}
            </pre>
            <p className="text-xs text-slate-600">{activeBlueprint.nextStepTip}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h3 className="text-base font-medium text-slate-900">Ready when you are</h3>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Enter a rough idea above or click one of the three starter examples to generate your first 4-part blueprint.
          </p>
        </div>
      )}
    </div>
  );
}
