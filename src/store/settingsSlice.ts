import type { StateCreator } from 'zustand';
import { storageGet, storageSet } from '../utils/storage';

export interface SettingsSlice {
  claudeApiKey: string;
  setClaudeApiKey: (key: string) => void;
  promptRules: string;
  setPromptRules: (rules: string) => void;
}

export const createSettingsSlice: StateCreator<SettingsSlice> = (set) => ({
  claudeApiKey: storageGet<string>('claude_api_key', ''),

  setClaudeApiKey: (key) => {
    storageSet('claude_api_key', key);
    set({ claudeApiKey: key });
  },

  promptRules: storageGet<string>('prompt_rules', ''),

  setPromptRules: (rules) => {
    storageSet('prompt_rules', rules);
    set({ promptRules: rules });
  },
});
