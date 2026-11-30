import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Loader2,
  Pencil,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { S1_CLERK_PACK_SKILLS, S1_NIPR_SETUP_GUIDE } from '../data/starterKitData';
import type { BlueprintSpec, SkillCategory, SkillDefinition } from '../types/workspace';
import { downloadTextFile, formatBlueprintMarkdown } from '../utils/exportGenerators';

interface Tool9SkillStudioProps {
  skills: SkillDefinition[];
  blueprints: BlueprintSpec[];
  onSaveSkill: (skill: SkillDefinition) => void;
  onDeleteSkill: (id: string) => void;
  onRestoreS1Pack: () => void;
  onTestSkillInTool7: (systemInstruction: string) => void;
}

const SKILL_CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'S1 Admin',
  'Workflows',
  'Coding & Debug',
  'Writing & Research',
  'UI & Design',
];

const SKILL_EXAMPLES: { label: string; category: SkillCategory; goal: string }[] = [
  {
    label: 'AR 25-50 Reviewer',
    category: 'S1 Admin',
    goal: 'Check a sanitized Army memorandum draft for AR 25-50 paragraph numbering, active voice, and missing POC or suspense lines.',
  },
  {
    label: 'Plain-English Explainer',
    category: 'Coding & Debug',
    goal: 'Explain any piece of code or terminal error to a complete beginner using everyday analogies and zero intimidating jargon.',
  },
  {
    label: 'Weekly Review Coach',
    category: 'Workflows',
    goal: 'Turn messy weekly bullet notes into 3 wins, 2 blockers, and a realistic 3-item priority list for next week.',
  },
];

export function formatSkillMarkdown(
  skill: Pick<
    SkillDefinition,
    'slug' | 'title' | 'description' | 'recommendedModel' | 'setupSteps' | 'whenToUse' | 'rules' | 'outputTemplate'
  >,
): string {
  const whenLines = skill.whenToUse.map((item) => `- ${item}`).join('\n');
  const ruleLines = skill.rules.map((rule, idx) => `${idx + 1}. ${rule}`).join('\n');
  const setupSection =
    skill.setupSteps && skill.setupSteps.length > 0
      ? `\n## Setup Instructions\n${skill.setupSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`
      : '';
  const modelLine = skill.recommendedModel ? `\n**Recommended Model:** ${skill.recommendedModel}\n` : '';

  return `---
name: ${skill.slug}
description: ${skill.description}
---

# ${skill.title}
${modelLine}${setupSection}
## When to Use This Skill
${whenLines}

## Rules & Step-by-Step Instructions
${ruleLines}

## Output Format
\`\`\`markdown
${skill.outputTemplate.trim()}
\`\`\`
`;
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom-skill'
  );
}

export default function Tool9SkillStudio({
  skills,
  blueprints,
  onSaveSkill,
  onDeleteSkill,
  onRestoreS1Pack,
  onTestSkillInTool7,
}: Tool9SkillStudioProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'builder'>('library');
  const [goalInput, setGoalInput] = useState('');
  const [builderCategory, setBuilderCategory] = useState<SkillCategory>('S1 Admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Draft / Editor fields
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSlug, setDraftSlug] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<SkillCategory>('S1 Admin');
  const [draftModel, setDraftModel] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftSetupText, setDraftSetupText] = useState('');
  const [draftWhenText, setDraftWhenText] = useState('');
  const [draftRulesText, setDraftRulesText] = useState('');
  const [draftOutputTemplate, setDraftOutputTemplate] = useState('');
  const [hasDraft, setHasDraft] = useState(false);

  // Library filters & UI states
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [showNiprGuide, setShowNiprGuide] = useState(true);
  const [expandedSetupIds, setExpandedSetupIds] = useState<string[]>(() =>
    S1_CLERK_PACK_SKILLS.map((s) => s.id),
  );

  const draftSkillObj = useMemo(
    () => ({
      slug: slugify(draftSlug || draftTitle),
      title: draftTitle.trim() || 'Untitled Skill',
      description: draftDescription.trim() || 'Reusable AI skill module.',
      recommendedModel: draftModel.trim() || undefined,
      setupSteps: draftSetupText
        .split('\n')
        .map((s) => s.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean),
      whenToUse: draftWhenText
        .split('\n')
        .map((s) => s.replace(/^[-*]\s*/, '').trim())
        .filter(Boolean),
      rules: draftRulesText
        .split('\n')
        .map((s) => s.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean),
      outputTemplate: draftOutputTemplate.trim() || 'Provide a concise structured response.',
    }),
    [
      draftSlug,
      draftTitle,
      draftModel,
      draftDescription,
      draftSetupText,
      draftWhenText,
      draftRulesText,
      draftOutputTemplate,
    ],
  );

  const draftMarkdown = useMemo(() => formatSkillMarkdown(draftSkillObj), [draftSkillObj]);

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter((sk) => {
      const catMatch = selectedCategory === 'All' || sk.category === selectedCategory;
      const textMatch =
        !q ||
        sk.title.toLowerCase().includes(q) ||
        sk.slug.toLowerCase().includes(q) ||
        sk.description.toLowerCase().includes(q) ||
        (sk.recommendedModel || '').toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [skills, search, selectedCategory]);

  const s1SkillsCount = useMemo(
    () => skills.filter((s) => s.category === 'S1 Admin').length,
    [skills],
  );

  async function handleGenerateSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!goalInput.trim()) {
      setError('Describe what you want this skill to do or click one of the starter examples.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/architect/build-skill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goalInput, category: builderCategory }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate skill.');
      }

      setEditingId(null);
      setDraftSlug(data.slug || slugify(data.title || 'custom-skill'));
      setDraftTitle(data.title || 'Custom Skill');
      setDraftCategory(builderCategory);
      setDraftModel(builderCategory === 'S1 Admin' ? 'ChatGPT or Gemini' : '');
      setDraftDescription(data.description || '');
      setDraftSetupText(
        'Open your authorized AI portal and start a new chat.\nPaste this Skill as Message 1 before pasting sanitized task details.',
      );
      setDraftWhenText(Array.isArray(data.whenToUse) ? data.whenToUse.join('\n') : '');
      setDraftRulesText(Array.isArray(data.rules) ? data.rules.join('\n') : '');
      setDraftOutputTemplate(data.outputTemplate || '');
      setHasDraft(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  function startBlankSkill() {
    setEditingId(null);
    setDraftSlug('my-custom-skill');
    setDraftTitle('My Custom Clerk Skill');
    setDraftCategory('S1 Admin');
    setDraftModel('ChatGPT or Gemini');
    setDraftDescription('Use when automating or standardizing a repeatable admin task.');
    setDraftSetupText(
      'Open an authorized NIPR AI chat and paste this Skill first.\nRemove or replace real PII before pasting your task.',
    );
    setDraftWhenText('User pastes sanitized notes or roster columns\nUser asks for a standardized memo or checklist');
    setDraftRulesText('Use plain English with zero jargon\nKeep output ready for Word, Excel, or Adobe');
    setDraftOutputTemplate('## Summary\n- Key action item\n\n## Next Steps\n1. First action');
    setHasDraft(true);
    setError(null);
  }

  function handleSaveDraftToLibrary() {
    if (!draftTitle.trim()) return;
    const saved: SkillDefinition = {
      id: editingId || `skill-${Date.now()}`,
      slug: draftSkillObj.slug,
      title: draftSkillObj.title,
      category: draftCategory,
      recommendedModel: draftSkillObj.recommendedModel,
      setupSteps: draftSkillObj.setupSteps.length > 0 ? draftSkillObj.setupSteps : undefined,
      description: draftSkillObj.description,
      whenToUse: draftSkillObj.whenToUse.length > 0 ? draftSkillObj.whenToUse : ['General use'],
      rules: draftSkillObj.rules.length > 0 ? draftSkillObj.rules : ['Follow instructions carefully'],
      outputTemplate: draftSkillObj.outputTemplate,
      updatedAt: new Date().toLocaleDateString(),
    };
    onSaveSkill(saved);
    setEditingId(saved.id);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  }

  function handleEditExistingSkill(skill: SkillDefinition) {
    setEditingId(skill.id);
    setDraftSlug(skill.slug);
    setDraftTitle(skill.title);
    setDraftCategory(skill.category);
    setDraftModel(skill.recommendedModel || '');
    setDraftDescription(skill.description);
    setDraftSetupText((skill.setupSteps || []).join('\n'));
    setDraftWhenText(skill.whenToUse.join('\n'));
    setDraftRulesText(skill.rules.join('\n'));
    setDraftOutputTemplate(skill.outputTemplate);
    setHasDraft(true);
    setActiveTab('builder');
  }

  function handleCopyText(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  }

  function toggleSetupExpanded(id: string) {
    setExpandedSetupIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleExportS1Pack() {
    const s1Skills = skills.filter((s) => s.category === 'S1 Admin');
    const source = s1Skills.length > 0 ? s1Skills : S1_CLERK_PACK_SKILLS;
    const header = `S1 ADMIN CLERK SKILL PACK & NIPR SETUP GUIDE
================================================
${S1_NIPR_SETUP_GUIDE.map((step, i) => `${i + 1}. ${step}`).join('\n')}

`;
    const body = source
      .map((sk) => `=== SKILL: ${sk.slug}/SKILL.md ===\n${formatSkillMarkdown(sk)}\n`)
      .join('\n');
    downloadTextFile('s1-clerk-pack-nipr.txt', header + body);
  }

  function handleExportAllSkills() {
    const bundle = skills
      .map((sk) => `=== SKILL: ${sk.slug}/SKILL.md ===\n${formatSkillMarkdown(sk)}\n`)
      .join('\n');
    downloadTextFile('workspace-skills-bundle.txt', bundle);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Build & Organize Reusable AI Skills</h2>
            <p className="text-sm text-slate-600 mt-1">
              Includes the 5-part <strong>S1 Admin Clerk Pack</strong> with step-by-step NIPR setup instructions, plus a custom Skill Builder to create your own <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">SKILL.md</code> cards.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                activeTab === 'library'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Skill Library ({skills.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'builder'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Skill Builder
            </button>
          </div>
        </div>

        {activeTab === 'builder' && (
          <form onSubmit={handleGenerateSkill} className="space-y-4 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-3">
                <label htmlFor="skill-goal" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Describe the skill or clerk role you want to build
                </label>
                <textarea
                  id="skill-goal"
                  rows={3}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="Example: A skill that checks Soldier award citations (DA 638) for impact phrasing, acronyms, and word-count limits."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>

              <div>
                <label htmlFor="skill-cat" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="skill-cat"
                  value={builderCategory}
                  onChange={(e) => setBuilderCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="S1 Admin">S1 Admin</option>
                  <option value="Workflows">Workflows</option>
                  <option value="Coding & Debug">Coding & Debug</option>
                  <option value="Writing & Research">Writing & Research</option>
                  <option value="UI & Design">UI & Design</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Examples:</span>
                {SKILL_EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setGoalInput(ex.goal);
                      setBuilderCategory(ex.category);
                      setError(null);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {ex.label}
                  </button>
                ))}
                {blueprints.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setGoalInput(formatBlueprintMarkdown(blueprints[0]));
                      setError(null);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Use Latest Tool 1 Blueprint
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startBlankSkill}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write Manually</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Building Skill...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate SKILL.md</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}
          </form>
        )}
      </div>

      {activeTab === 'builder' && hasDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {editingId ? 'Edit Skill Fields' : 'Customize Generated Skill'}
              </h3>
              <span className="text-xs font-mono text-slate-500">{draftSkillObj.slug}/SKILL.md</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="draft-title" className="block text-xs font-medium text-slate-700 mb-1">
                  Skill Title
                </label>
                <input
                  id="draft-title"
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="draft-slug" className="block text-xs font-medium text-slate-700 mb-1">
                  Folder Slug
                </label>
                <input
                  id="draft-slug"
                  type="text"
                  value={draftSlug}
                  onChange={(e) => setDraftSlug(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="draft-cat" className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="draft-cat"
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="S1 Admin">S1 Admin</option>
                  <option value="Workflows">Workflows</option>
                  <option value="Coding & Debug">Coding & Debug</option>
                  <option value="Writing & Research">Writing & Research</option>
                  <option value="UI & Design">UI & Design</option>
                </select>
              </div>
              <div>
                <label htmlFor="draft-model" className="block text-xs font-medium text-slate-700 mb-1">
                  Recommended Model (Optional)
                </label>
                <input
                  id="draft-model"
                  type="text"
                  value={draftModel}
                  onChange={(e) => setDraftModel(e.target.value)}
                  placeholder="e.g., ChatGPT or Gemini"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="draft-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Trigger Description (When AI loads this skill)
              </label>
              <textarea
                id="draft-desc"
                rows={2}
                value={draftDescription}
                onChange={(e) => setDraftDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-setup" className="block text-xs font-medium text-slate-700 mb-1">
                Setup Instructions (One step per line)
              </label>
              <textarea
                id="draft-setup"
                rows={3}
                value={draftSetupText}
                onChange={(e) => setDraftSetupText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-when" className="block text-xs font-medium text-slate-700 mb-1">
                When to Use (One scenario per line)
              </label>
              <textarea
                id="draft-when"
                rows={3}
                value={draftWhenText}
                onChange={(e) => setDraftWhenText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-rules" className="block text-xs font-medium text-slate-700 mb-1">
                Step-by-Step Rules (One rule per line)
              </label>
              <textarea
                id="draft-rules"
                rows={4}
                value={draftRulesText}
                onChange={(e) => setDraftRulesText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="draft-template" className="block text-xs font-medium text-slate-700 mb-1">
                Output Template
              </label>
              <textarea
                id="draft-template"
                rows={3}
                value={draftOutputTemplate}
                onChange={(e) => setDraftOutputTemplate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="text-sm font-semibold text-slate-900">Ready-to-Save SKILL.md</div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraftToLibrary}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {savedToast ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{savedToast ? 'Saved to Library' : 'Save to Library'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyText('draft', draftMarkdown)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'draft' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === 'draft' ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`${draftSkillObj.slug}-SKILL.md`, draftMarkdown, 'text/markdown;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTestSkillInTool7(draftMarkdown)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Test in Tool 7</span>
                </button>
              </div>
            </div>

            <pre className="flex-1 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-800 font-mono whitespace-pre-wrap leading-relaxed">
              {draftMarkdown}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  NIPR Zero-Install Setup Guide (S1 Shop Workflow)
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  No 3rd-party software required—export the S1 Clerk Pack to a plain text file and run each clerk inside your authorized NIPR Gemini or ChatGPT portal.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportS1Pack}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export S1 Pack (.txt)</span>
                </button>
                {s1SkillsCount < S1_CLERK_PACK_SKILLS.length && (
                  <button
                    type="button"
                    onClick={onRestoreS1Pack}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Restore S1 Pack
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowNiprGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{showNiprGuide ? 'Hide Steps' : 'Show Steps'}</span>
                  {showNiprGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {showNiprGuide && (
              <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                {S1_NIPR_SETUP_GUIDE.map((step, idx) => (
                  <li key={idx} className="text-xs text-slate-700 leading-relaxed flex items-start gap-2.5">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {SKILL_CATEGORIES.map((cat) => (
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

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search skills..."
                  aria-label="Search skills"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleExportAllSkills}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export All</span>
              </button>
            </div>
          </div>

          {filteredSkills.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <h3 className="text-sm font-medium text-slate-900">No skills match your filter</h3>
              <p className="text-xs text-slate-500">
                Clear the search box or switch to the Skill Builder tab to create a new skill.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSkills.map((skill) => {
                const md = formatSkillMarkdown(skill);
                const hasSetup = Array.isArray(skill.setupSteps) && skill.setupSteps.length > 0;
                const setupExpanded = expandedSetupIds.includes(skill.id);

                return (
                  <div key={skill.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500 mb-0.5">
                          {skill.category} · <span className="font-mono">{skill.slug}</span>
                          {skill.recommendedModel ? ` · ${skill.recommendedModel}` : ''} · {skill.updatedAt}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">{skill.title}</h3>
                        <p className="text-sm text-slate-600 mt-1 max-w-2xl">{skill.description}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onTestSkillInTool7(md)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Test in Tool 7</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditExistingSkill(skill)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyText(skill.id, md)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedId === skill.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === skill.id ? 'Copied' : 'Copy SKILL.md'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadTextFile(`${skill.slug}-SKILL.md`, md, 'text/markdown;charset=utf-8')}
                          aria-label={`Download ${skill.title}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSkill(skill.id)}
                          aria-label={`Delete ${skill.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {hasSetup && (
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <button
                          type="button"
                          onClick={() => toggleSetupExpanded(skill.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                        >
                          <span>Setup Instructions</span>
                          {setupExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {setupExpanded && (
                          <ol className="space-y-1.5 pl-1">
                            {skill.setupSteps!.map((step, idx) => (
                              <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                                <span className="font-mono text-slate-500 tabular-nums shrink-0">{idx + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>
                    )}

                    <pre className="max-h-56 overflow-auto rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-800 font-mono whitespace-pre-wrap leading-relaxed">
                      {md}
                    </pre>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
