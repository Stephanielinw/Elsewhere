export type NativeMode = 'meeting' | 'theatre';
export type NativeRole = 'system' | 'user' | 'assistant';
export interface NativeDiagnostic { code: string; severity: 'info' | 'warning' | 'error'; message: string; sourceId?: string }
export interface NativePrompt {
  identifier: string; name: string; role: NativeRole; content: string; marker: boolean;
  originalEnabled: boolean; position: number; depth: number; injectionOrder: number;
  group: string; blockedReason?: string; styleEntry: boolean;
}
export interface NativeOrder { identifier: string; enabled: boolean }
export interface NativePreset {
  raw: Uint8Array; sha256: string; name: string;
  prompts: NativePrompt[]; order: NativeOrder[]; diagnostics: NativeDiagnostic[];
}
export interface NativeLength { min: number; max: number }
export type NativePromptEdit = Partial<Pick<NativePrompt,'name'|'role'|'content'|'position'|'depth'|'injectionOrder'>>;
export type NativeCustomPrompt = Pick<NativePrompt,'identifier'|'name'|'role'|'content'|'position'|'depth'|'injectionOrder'>;
export interface NativeProfile {
  edits?: Record<string,NativePromptEdit>;
  order?: string[];
  customPrompts?: NativeCustomPrompt[];
  overrides: Record<string, boolean>; style: string; length: NativeLength;
  output: { scene: boolean; summary: boolean; characters: boolean; auxiliary: boolean };
}
export interface NativeState {
  schema: 1; revision: number; enabled: boolean; preset: NativePreset | null;
  profiles: Record<NativeMode, NativeProfile>;
}
export type NativeLayer = 'identity' | 'relationship' | 'episodic' | 'currentState';
export interface NativeSource {
  id: string; text: string; layer: NativeLayer; knownBy: string[]; at: number;
  scope: string; active: boolean; revisionValid: boolean; marker?: string;
}
export interface NativeContext {
  source: 'isolated-fixture'; mode: NativeMode; actorId: string; scope: string; now: number;
  user: string; char: string; facts: NativeSource[];
  history: { id: string; role: NativeRole; text: string; knownBy: string[]; at: number; scope: string; active: boolean; revisionValid: boolean }[];
  examples: { role: NativeRole; text: string }[];
  capabilities: { keywordRetrieval: boolean; semanticRetrieval: boolean; completeRevisionChain: boolean };
}
export interface NativeCompiledMessage {
  role: NativeRole; content: string; sourceId: string; sourceName: string; orderIndex: number;
  marker?: string; depth?: number; injectionOrder?: number; sourceIds?: string[];
}
export interface NativeCompilation {
  previewOnly: true; sendAllowed: false; valid: boolean; mode: NativeMode; length: NativeLength;
  messages: NativeCompiledMessage[]; diagnostics: NativeDiagnostic[];
  variables: { local: Record<string,string>; global: Record<string,string> };
  memorySources: { id: string; layer: NativeLayer; at: number; scope: string; knownBy: string[] }[];
  excluded: { id: string; reason: string }[];
}
