import { create } from 'zustand';
import type { SitesSlice } from './sitesSlice';
import type { EditorSlice } from './editorSlice';
import type { SettingsSlice } from './settingsSlice';
import { createSitesSlice } from './sitesSlice';
import { createEditorSlice } from './editorSlice';
import { createSettingsSlice } from './settingsSlice';

export type AppStore = SitesSlice & EditorSlice & SettingsSlice;

export const useStore = create<AppStore>()((...args) => ({
  ...createSitesSlice(...args),
  ...createEditorSlice(...args),
  ...createSettingsSlice(...args),
}));
