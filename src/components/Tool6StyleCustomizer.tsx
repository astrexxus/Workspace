import { useMemo, useState } from 'react';
import { BookmarkPlus, Check, Copy } from 'lucide-react';
import type { VaultCategory } from '../types/workspace';

type ComponentType = 'form' | 'buttons' | 'card' | 'header';
type AccentChoice = 'blue' | 'emerald' | 'slate' | 'amber';
type RadiusChoice = 'sharp' | 'balanced' | 'soft';

interface Tool6StyleCustomizerProps {
  onSaveSnippetToVault: (item: { title: string; category: VaultCategory; content: string }) => void;
  onMarkComplete: () => void;
}

const ACCENT_CLASSES: Record<
  AccentChoice,
  { label: string; bg: string; hover: string; ring: string; hex: string }
> = {
  blue: {
    label: 'Cobalt Blue',
    bg: 'bg-blue-600',
    hover: 'hover:bg-blue-700',
    ring: 'focus:ring-blue-600/20',
    hex: '#2563EB',
  },
  emerald: {
    label: 'Forest Green',
    bg: 'bg-emerald-600',
    hover: 'hover:bg-emerald-700',
    ring: 'focus:ring-emerald-600/20',
    hex: '#059669',
  },
  slate: {
    label: 'Deep Ink',
    bg: 'bg-slate-900',
    hover: 'hover:bg-slate-800',
    ring: 'focus:ring-slate-900/20',
    hex: '#0F172A',
  },
  amber: {
    label: 'Warm Amber',
    bg: 'bg-amber-600',
    hover: 'hover:bg-amber-700',
    ring: 'focus:ring-amber-600/20',
    hex: '#D97706',
  },
};

const RADIUS_CLASS: Record<RadiusChoice, { label: string; cls: string; px: string }> = {
  sharp: { label: 'Crisp (4px)', cls: 'rounded', px: '4px' },
  balanced: { label: 'Balanced (8px)', cls: 'rounded-lg', px: '8px' },
  soft: { label: 'Soft (12px)', cls: 'rounded-xl', px: '12px' },
};

export default function Tool6StyleCustomizer({
  onSaveSnippetToVault,
  onMarkComplete,
}: Tool6StyleCustomizerProps) {
  const [componentType, setComponentType] = useState<ComponentType>('form');
  const [accent, setAccent] = useState<AccentChoice>('blue');
  const [radius, setRadius] = useState<RadiusChoice>('balanced');
  const [headingText, setHeadingText] = useState('Submit Request');
  const [copied, setCopied] = useState(false);
  const [savedVault, setSavedVault] = useState(false);
  const [previewNote, setPreviewNote] = useState('');

  const accentSpec = ACCENT_CLASSES[accent];
  const radiusSpec = RADIUS_CLASS[radius];

  const generatedHtml = useMemo(() => {
    if (componentType === 'form') {
      return `<!-- Clean Accessible Input Form (${accentSpec.label}) -->
<form style="max-width:440px;background:#ffffff;border:1px solid #e2e8f0;border-radius:${radiusSpec.px};padding:24px;font-family:system-ui,sans-serif;">
  <h3 style="margin:0 0 6px;font-size:18px;color:#0f172a;">${headingText}</h3>
  <p style="margin:0 0 16px;font-size:14px;color:#475569;">Paste your input below to run the tool.</p>
  <label style="display:block;font-size:13px;font-weight:600;color:#334155;margin-bottom:6px;">Input Text</label>
  <textarea rows="3" placeholder="Enter details..." style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:${radiusSpec.px};font:inherit;margin-bottom:14px;"></textarea>
  <button type="submit" style="padding:10px 18px;background:${accentSpec.hex};color:#ffffff;border:none;border-radius:${radiusSpec.px};font-size:14px;font-weight:600;cursor:pointer;">
    ${headingText}
  </button>
</form>`;
    }
    if (componentType === 'buttons') {
      return `<!-- Action Button Pair (${accentSpec.label}) -->
<div style="display:flex;gap:10px;align-items:center;font-family:system-ui,sans-serif;">
  <button type="button" style="padding:9px 18px;background:${accentSpec.hex};color:#ffffff;border:none;border-radius:${radiusSpec.px};font-size:14px;font-weight:600;cursor:pointer;">
    ${headingText}
  </button>
  <button type="button" style="padding:9px 18px;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:${radiusSpec.px};font-size:14px;font-weight:500;cursor:pointer;">
    Cancel
  </button>
</div>`;
    }
    if (componentType === 'card') {
      return `<!-- Single-Elevation Output Card (${accentSpec.label}) -->
<section style="max-width:460px;background:#ffffff;border:1px solid #e2e8f0;border-radius:${radiusSpec.px};padding:20px;font-family:system-ui,sans-serif;">
  <div style="font-size:12px;color:#64748b;margin-bottom:4px;">Result · Ready</div>
  <h3 style="margin:0 0 8px;font-size:17px;color:#0f172a;">${headingText}</h3>
  <p style="margin:0 0 14px;font-size:14px;color:#475569;line-height:1.5;">Your formatted output appears here with clear spacing and high contrast.</p>
  <button type="button" style="padding:8px 14px;background:${accentSpec.hex};color:#ffffff;border:none;border-radius:${radiusSpec.px};font-size:13px;font-weight:600;cursor:pointer;">
    Copy Output
  </button>
</section>`;
    }
    return `<!-- Clean 3-Zone Header (${accentSpec.label}) -->
<header style="display:flex;align-items:center;justify-content:space-between;gap:24px;padding:14px 24px;background:#ffffff;border-bottom:1px solid #e2e8f0;font-family:system-ui,sans-serif;">
  <strong style="font-size:16px;color:#0f172a;white-space:nowrap;">My Workspace Tool</strong>
  <nav style="display:flex;gap:20px;font-size:14px;color:#475569;">
    <a href="#" style="color:inherit;text-decoration:none;">Overview</a>
    <a href="#" style="color:inherit;text-decoration:none;">Saved</a>
    <a href="#" style="color:inherit;text-decoration:none;">Guide</a>
  </nav>
  <button type="button" style="padding:8px 16px;background:${accentSpec.hex};color:#ffffff;border:none;border-radius:${radiusSpec.px};font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;">
    ${headingText}
  </button>
</header>`;
  }, [componentType, accentSpec, radiusSpec, headingText]);

  function handleCopy() {
    navigator.clipboard.writeText(generatedHtml);
    setCopied(true);
    onMarkComplete();
    window.setTimeout(() => setCopied(false), 1600);
  }

  function handleSaveVault() {
    onSaveSnippetToVault({
      title: `UI Snippet: ${headingText} (${componentType})`,
      category: 'UI Snippets',
      content: generatedHtml,
    });
    setSavedVault(true);
    onMarkComplete();
    window.setTimeout(() => setSavedVault(false), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Consistent UI Components for Every Project</h2>
          <p className="text-sm text-slate-600 mt-1">
            Pick a component, accent color, and corner style. Copy the standalone HTML snippet into any tool you build so everything shares one clean visual system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ui-comp" className="block text-xs font-medium text-slate-700 mb-1.5">
              Component
            </label>
            <select
              id="ui-comp"
              value={componentType}
              onChange={(e) => setComponentType(e.target.value as ComponentType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="form">Input Form</option>
              <option value="buttons">Button Pair</option>
              <option value="card">Output Card</option>
              <option value="header">Top Navigation Bar</option>
            </select>
          </div>

          <div>
            <label htmlFor="ui-accent" className="block text-xs font-medium text-slate-700 mb-1.5">
              Accent Color
            </label>
            <select
              id="ui-accent"
              value={accent}
              onChange={(e) => setAccent(e.target.value as AccentChoice)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              {Object.entries(ACCENT_CLASSES).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ui-radius" className="block text-xs font-medium text-slate-700 mb-1.5">
              Corner Radius
            </label>
            <select
              id="ui-radius"
              value={radius}
              onChange={(e) => setRadius(e.target.value as RadiusChoice)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              {Object.entries(RADIUS_CLASS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ui-label" className="block text-xs font-medium text-slate-700 mb-1.5">
              Primary Label
            </label>
            <input
              id="ui-label"
              type="text"
              value={headingText}
              onChange={(e) => setHeadingText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-4">Interactive Live Preview</div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-6 flex items-center justify-center min-h-[240px]">
              {componentType === 'form' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPreviewNote('Preview form submitted cleanly.');
                    onMarkComplete();
                  }}
                  className={`w-full max-w-sm bg-white border border-slate-200 p-5 ${radiusSpec.cls}`}
                >
                  <h3 className="text-base font-semibold text-slate-900">{headingText || 'Submit Request'}</h3>
                  <p className="text-xs text-slate-500 mt-1 mb-3">Paste your input below to run the tool.</p>
                  <textarea
                    rows={2}
                    placeholder="Enter details..."
                    className={`w-full border border-slate-300 px-3 py-2 text-sm mb-3 focus:outline-none ${radiusSpec.cls}`}
                  />
                  <button
                    type="submit"
                    className={`px-4 py-2 text-xs font-medium text-white ${accentSpec.bg} ${accentSpec.hover} ${radiusSpec.cls} cursor-pointer`}
                  >
                    {headingText || 'Submit Request'}
                  </button>
                  {previewNote && <div className="text-xs text-emerald-700 mt-2">{previewNote}</div>}
                </form>
              )}

              {componentType === 'buttons' && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewNote('Primary action clicked.');
                      onMarkComplete();
                    }}
                    className={`px-4 py-2 text-sm font-medium text-white ${accentSpec.bg} ${accentSpec.hover} ${radiusSpec.cls} cursor-pointer`}
                  >
                    {headingText || 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewNote('Secondary action clicked.')}
                    className={`px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 ${radiusSpec.cls} cursor-pointer`}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {componentType === 'card' && (
                <div className={`w-full max-w-sm bg-white border border-slate-200 p-5 ${radiusSpec.cls}`}>
                  <div className="text-xs text-slate-500 mb-1">Result · Ready</div>
                  <h3 className="text-base font-semibold text-slate-900 mb-1.5">{headingText || 'Output Card'}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Your formatted output appears here with clear spacing and high contrast.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`px-3.5 py-2 text-xs font-medium text-white ${accentSpec.bg} ${accentSpec.hover} ${radiusSpec.cls} cursor-pointer`}
                  >
                    Copy Output
                  </button>
                </div>
              )}

              {componentType === 'header' && (
                <div className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-sm font-bold text-slate-900 whitespace-nowrap">My Tool</span>
                  <div className="hidden sm:flex items-center gap-4 text-xs text-slate-600">
                    <span>Overview</span>
                    <span>Saved</span>
                    <span>Guide</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewNote('Header action clicked.')}
                    className={`px-3 py-1.5 text-xs font-medium text-white ${accentSpec.bg} ${accentSpec.hover} ${radiusSpec.cls} whitespace-nowrap cursor-pointer`}
                  >
                    {headingText || 'New'}
                  </button>
                </div>
              )}
            </div>
          </div>
          {previewNote && componentType !== 'form' && (
            <div className="text-xs text-slate-600">{previewNote}</div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-500">Copy-Paste HTML Snippet</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveVault}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                {savedVault ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                <span>{savedVault ? 'Saved in Vault' : 'Save to Vault'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied HTML' : 'Copy HTML'}</span>
              </button>
            </div>
          </div>
          <pre className="flex-1 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre-wrap">
            {generatedHtml}
          </pre>
        </div>
      </div>
    </div>
  );
}
