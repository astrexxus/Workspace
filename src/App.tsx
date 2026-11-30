import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Menu, X } from 'lucide-react';
import StarterKitModal from './components/StarterKitModal';
import Tool1Translator from './components/Tool1Translator';
import Tool2Vault from './components/Tool2Vault';
import Tool3Bundler from './components/Tool3Bundler';
import Tool4BugFixer from './components/Tool4BugFixer';
import Tool5SkeletonGenerator from './components/Tool5SkeletonGenerator';
import Tool6StyleCustomizer from './components/Tool6StyleCustomizer';
import Tool7ApiTool from './components/Tool7ApiTool';
import Tool8LauncherHub from './components/Tool8LauncherHub';
import Tool9SkillStudio from './components/Tool9SkillStudio';
import {
  ROADMAP_TOOLS,
  S1_CLERK_PACK_SKILLS,
  SEED_BOOKMARKS,
  SEED_SKILLS,
  SEED_VAULT_ITEMS,
  SKILL_STUDIO_META,
} from './data/starterKitData';
import type {
  BlueprintSpec,
  LauncherBookmark,
  PhaseId,
  SkillDefinition,
  ToolId,
  VaultCategory,
  VaultItem,
} from './types/workspace';
import { formatBlueprintMarkdown } from './utils/exportGenerators';

const STORAGE_KEYS = {
  activeTool: 'wa_active_tool_v1',
  completed: 'wa_completed_tools_v1',
  blueprints: 'wa_blueprints_v1',
  vault: 'wa_vault_v1',
  bookmarks: 'wa_bookmarks_v1',
  skills: 'wa_skills_v1',
  s1PackSeeded: 'wa_s1_pack_loaded_v1',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId>(() =>
    readStored<ToolId>(STORAGE_KEYS.activeTool, 'tool-1'),
  );
  const [completedToolIds, setCompletedToolIds] = useState<ToolId[]>(() =>
    readStored<ToolId[]>(STORAGE_KEYS.completed, []),
  );
  const [blueprints, setBlueprints] = useState<BlueprintSpec[]>(() =>
    readStored<BlueprintSpec[]>(STORAGE_KEYS.blueprints, []),
  );
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(() =>
    readStored<VaultItem[]>(STORAGE_KEYS.vault, SEED_VAULT_ITEMS),
  );
  const [bookmarks, setBookmarks] = useState<LauncherBookmark[]>(() =>
    readStored<LauncherBookmark[]>(STORAGE_KEYS.bookmarks, SEED_BOOKMARKS),
  );
  const [skills, setSkills] = useState<SkillDefinition[]>(() => {
    const existing = readStored<SkillDefinition[]>(STORAGE_KEYS.skills, SEED_SKILLS);
    const alreadySeededS1 = readStored<boolean>(STORAGE_KEYS.s1PackSeeded, false);
    if (alreadySeededS1) return existing;
    const existingIds = new Set(existing.map((s) => s.id));
    const missingS1 = S1_CLERK_PACK_SKILLS.filter((s) => !existingIds.has(s.id));
    localStorage.setItem(STORAGE_KEYS.s1PackSeeded, JSON.stringify(true));
    return [...missingS1, ...existing];
  });

  const [bundleDraftForBugFixer, setBundleDraftForBugFixer] = useState('');
  const [blueprintForSkeleton, setBlueprintForSkeleton] = useState<BlueprintSpec | null>(null);
  const [skillPromptForTool7, setSkillPromptForTool7] = useState<string | undefined>(undefined);
  const [guideOpen, setGuideOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeTool, JSON.stringify(activeToolId));
  }, [activeToolId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedToolIds));
  }, [completedToolIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.blueprints, JSON.stringify(blueprints));
  }, [blueprints]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.vault, JSON.stringify(vaultItems));
  }, [vaultItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.skills, JSON.stringify(skills));
  }, [skills]);

  const activeToolIndex = ROADMAP_TOOLS.findIndex((t) => t.id === activeToolId);
  const isSkillStudio = activeToolId === 'skill-studio';
  const activeTool = isSkillStudio
    ? SKILL_STUDIO_META
    : ROADMAP_TOOLS[activeToolIndex] ?? ROADMAP_TOOLS[0];
  const nextTool =
    activeToolIndex >= 0 ? ROADMAP_TOOLS[activeToolIndex + 1] ?? ROADMAP_TOOLS[0] : ROADMAP_TOOLS[0];

  const phases = useMemo(() => {
    const grouped: { phase: PhaseId; title: string; tools: typeof ROADMAP_TOOLS }[] = [
      { phase: 1, title: 'Phase 1: The Foundation', tools: [] },
      { phase: 2, title: 'Phase 2: Context & Code Helpers', tools: [] },
      { phase: 3, title: 'Phase 3: App & Asset Generators', tools: [] },
      { phase: 4, title: 'Phase 4: Workspace Expansion', tools: [] },
    ];
    for (const tool of ROADMAP_TOOLS) {
      grouped[tool.phase - 1].tools.push(tool);
    }
    return grouped;
  }, []);

  function markToolComplete(id: ToolId) {
    setCompletedToolIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function handleSaveBlueprint(bp: BlueprintSpec) {
    setBlueprints((prev) => [bp, ...prev]);
  }

  function handleSendBlueprintToVault(bp: BlueprintSpec) {
    setVaultItems((prev) => [
      {
        id: `vault-${Date.now()}`,
        title: `Blueprint: ${bp.toolTitle}`,
        category: 'Blueprints',
        content: formatBlueprintMarkdown(bp),
        updatedAt: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);
  }

  function handleAddVaultItem(item: { title: string; category: VaultCategory; content: string }) {
    setVaultItems((prev) => [
      {
        id: `vault-${Date.now()}`,
        ...item,
        updatedAt: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);
  }

  function handleDeleteVaultItem(id: string) {
    setVaultItems((prev) => prev.filter((it) => it.id !== id));
  }

  function handleAddBookmark(bm: Omit<LauncherBookmark, 'id'>) {
    setBookmarks((prev) => [{ id: `bm-${Date.now()}`, ...bm }, ...prev]);
  }

  function handleDeleteBookmark(id: string) {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }

  function handleSaveSkill(skill: SkillDefinition) {
    setSkills((prev) => {
      const exists = prev.some((s) => s.id === skill.id);
      if (exists) {
        return prev.map((s) => (s.id === skill.id ? skill : s));
      }
      return [skill, ...prev];
    });
  }

  function handleDeleteSkill(id: string) {
    setSkills((prev) => prev.filter((s) => s.id !== id));
  }

  function handleRestoreS1Pack() {
    setSkills((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const missing = S1_CLERK_PACK_SKILLS.filter((s) => !existingIds.has(s.id));
      return [...missing, ...prev];
    });
  }

  function selectTool(id: ToolId) {
    setActiveToolId(id);
    setMobileNavOpen(false);
  }

  const progressPercent = Math.round((completedToolIds.length / ROADMAP_TOOLS.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label="Toggle roadmap navigation"
            className="lg:hidden p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-md cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              selectTool('tool-1');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Workspace Architect
          </a>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => selectTool('tool-1')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeToolId === 'tool-1' ? 'text-slate-900' : ''
            }`}
          >
            Idea Translator
          </button>
          <button
            type="button"
            onClick={() => selectTool('tool-2')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeToolId === 'tool-2' ? 'text-slate-900' : ''
            }`}
          >
            Prompt Vault
          </button>
          <button
            type="button"
            onClick={() => selectTool('skill-studio')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeToolId === 'skill-studio' ? 'text-slate-900' : ''
            }`}
          >
            Skill Library
          </button>
          <button
            type="button"
            onClick={() => selectTool('tool-8')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeToolId === 'tool-8' ? 'text-slate-900' : ''
            }`}
          >
            Launcher Hub
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Starter Guide
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => selectTool(nextTool.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {activeToolIndex < ROADMAP_TOOLS.length - 1
                ? `Next: Tool ${nextTool.number}`
                : 'Back to Tool 01'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside
          className={`${
            mobileNavOpen ? 'fixed inset-0 top-14 z-20 block bg-white' : 'hidden'
          } lg:block lg:static lg:w-72 shrink-0 border-r border-slate-200 bg-white overflow-y-auto`}
        >
          <div className="p-5 space-y-6">
            <div className="space-y-2 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Starter Kit Progress</span>
                <span className="font-mono text-slate-500 tabular-nums">
                  {completedToolIds.length} / {ROADMAP_TOOLS.length}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-5">
              {phases.map((group) => (
                <div key={group.phase} className="space-y-1.5">
                  <div className="px-2 text-xs font-semibold text-slate-500">{group.title}</div>
                  <div className="space-y-1">
                    {group.tools.map((tool) => {
                      const isActive = tool.id === activeToolId;
                      const isDone = completedToolIds.includes(tool.id);
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => selectTool(tool.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-blue-50 text-blue-900 font-medium'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`font-mono text-xs tabular-nums shrink-0 ${
                                isActive ? 'text-blue-700' : 'text-slate-400'
                              }`}
                            >
                              {tool.number}
                            </span>
                            <span className="truncate">{tool.shortTitle}</span>
                          </div>
                          {isDone && (
                            <Check
                              className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                              aria-label="Completed"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="space-y-1.5 pt-3 border-t border-slate-200">
                <div className="px-2 text-xs font-semibold text-slate-500">Workspace Extensions</div>
                <button
                  type="button"
                  onClick={() => selectTool('skill-studio')}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer ${
                    activeToolId === 'skill-studio'
                      ? 'bg-blue-50 text-blue-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">Skill Builder & Library</span>
                  <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                    {skills.length}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-500">
                  {isSkillStudio ? 'Workspace Extension' : `Tool ${activeTool.number}`} · {activeTool.phaseTitle} · Deliverable: {activeTool.outputLabel}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  {activeTool.title}
                </h1>
                <p className="text-sm text-slate-600 max-w-2xl">{activeTool.whyFirst}</p>
              </div>

              {!isSkillStudio && (
                <button
                  type="button"
                  onClick={() => {
                    markToolComplete(activeTool.id);
                    if (activeToolIndex < ROADMAP_TOOLS.length - 1) {
                      selectTool(nextTool.id);
                    }
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {completedToolIds.includes(activeTool.id)
                    ? activeToolIndex < ROADMAP_TOOLS.length - 1
                      ? `Continue to Tool ${nextTool.number}`
                      : 'All Tools Complete'
                    : 'Mark Tool Done'}
                </button>
              )}
            </div>

            {activeToolId === 'tool-1' && (
              <Tool1Translator
                blueprints={blueprints}
                onSaveBlueprint={handleSaveBlueprint}
                onSendToVault={handleSendBlueprintToVault}
                onOpenInSkeleton={(bp) => {
                  setBlueprintForSkeleton(bp);
                  selectTool('tool-5');
                }}
                onMarkComplete={() => markToolComplete('tool-1')}
                isCompleted={completedToolIds.includes('tool-1')}
              />
            )}

            {activeToolId === 'tool-2' && (
              <Tool2Vault
                items={vaultItems}
                onAddItem={handleAddVaultItem}
                onDeleteItem={handleDeleteVaultItem}
                onMarkComplete={() => markToolComplete('tool-2')}
              />
            )}

            {activeToolId === 'tool-3' && (
              <Tool3Bundler
                onSendBundleToBugFixer={(bundle) => {
                  setBundleDraftForBugFixer(bundle);
                  selectTool('tool-4');
                }}
                onMarkComplete={() => markToolComplete('tool-3')}
              />
            )}

            {activeToolId === 'tool-4' && (
              <Tool4BugFixer
                initialBundle={bundleDraftForBugFixer}
                onMarkComplete={() => markToolComplete('tool-4')}
              />
            )}

            {activeToolId === 'tool-5' && (
              <Tool5SkeletonGenerator
                blueprints={blueprints}
                selectedBlueprintForSkeleton={blueprintForSkeleton}
                onMarkComplete={() => markToolComplete('tool-5')}
              />
            )}

            {activeToolId === 'tool-6' && (
              <Tool6StyleCustomizer
                onSaveSnippetToVault={handleAddVaultItem}
                onMarkComplete={() => markToolComplete('tool-6')}
              />
            )}

            {activeToolId === 'tool-7' && (
              <Tool7ApiTool
                blueprints={blueprints}
                initialSystemInstruction={skillPromptForTool7}
                onMarkComplete={() => markToolComplete('tool-7')}
              />
            )}

            {activeToolId === 'tool-8' && (
              <Tool8LauncherHub
                bookmarks={bookmarks}
                blueprints={blueprints}
                completedToolIds={completedToolIds}
                onAddBookmark={handleAddBookmark}
                onDeleteBookmark={handleDeleteBookmark}
                onSelectTool={selectTool}
                onMarkComplete={() => markToolComplete('tool-8')}
              />
            )}

            {activeToolId === 'skill-studio' && (
              <Tool9SkillStudio
                skills={skills}
                blueprints={blueprints}
                onSaveSkill={handleSaveSkill}
                onDeleteSkill={handleDeleteSkill}
                onRestoreS1Pack={handleRestoreS1Pack}
                onTestSkillInTool7={(instruction) => {
                  setSkillPromptForTool7(instruction);
                  selectTool('tool-7');
                }}
              />
            )}
          </div>
        </main>
      </div>

      <StarterKitModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onJumpToTool={selectTool}
      />
    </div>
  );
}
