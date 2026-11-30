export type ToolId =
  | 'tool-1'
  | 'tool-2'
  | 'tool-3'
  | 'tool-4'
  | 'tool-5'
  | 'tool-6'
  | 'tool-7'
  | 'tool-8'
  | 'skill-studio';

export type PhaseId = 1 | 2 | 3 | 4;

export interface RoadmapToolMeta {
  id: ToolId;
  number: string;
  phase: PhaseId;
  phaseTitle: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  whyFirst: string;
  outputLabel: string;
}

export interface BlueprintInput {
  name: string;
  inputType: string;
  description: string;
}

export interface BlueprintSpec {
  id: string;
  createdAt: string;
  rawIdea: string;
  toolTitle: string;
  purpose: string;
  inputs: BlueprintInput[];
  logicSteps: string[];
  outputFormat: string;
  systemPrompt: string;
  nextStepTip: string;
}

export type VaultCategory = 'Blueprints' | 'System Prompts' | 'UI Snippets' | 'Checklists';

export interface VaultItem {
  id: string;
  title: string;
  category: VaultCategory;
  content: string;
  updatedAt: string;
}

export interface LauncherBookmark {
  id: string;
  title: string;
  description: string;
  target: string;
  category: string;
}

export type SkillCategory =
  | 'S1 Admin'
  | 'Workflows'
  | 'Coding & Debug'
  | 'Writing & Research'
  | 'UI & Design';

export interface SkillDefinition {
  id: string;
  slug: string;
  title: string;
  category: SkillCategory;
  description: string;
  recommendedModel?: string;
  setupSteps?: string[];
  whenToUse: string[];
  rules: string[];
  outputTemplate: string;
  updatedAt: string;
}
