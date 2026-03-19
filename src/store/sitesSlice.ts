import type { StateCreator } from 'zustand';
import type { WordPressSite } from '../types';
import { storageGet, storageSet } from '../utils/storage';
import { generateId } from '../utils/idGenerator';

export interface SitesSlice {
  sites: WordPressSite[];
  activeSiteId: string | null;
  addSite: (site: Omit<WordPressSite, 'id'>) => WordPressSite;
  updateSite: (id: string, patch: Partial<WordPressSite>) => void;
  removeSite: (id: string) => void;
  setActiveSite: (id: string | null) => void;
  setSiteStatus: (id: string, status: WordPressSite['status']) => void;
}

export const createSitesSlice: StateCreator<SitesSlice> = (set, get) => ({
  sites: storageGet<WordPressSite[]>('sites', []),
  activeSiteId: null,

  addSite: (site) => {
    const newSite: WordPressSite = { ...site, id: generateId() };
    set((state) => {
      const sites = [...state.sites, newSite];
      storageSet('sites', sites);
      return { sites };
    });
    return newSite;
  },

  updateSite: (id, patch) => {
    set((state) => {
      const sites = state.sites.map((s) => (s.id === id ? { ...s, ...patch } : s));
      storageSet('sites', sites);
      return { sites };
    });
  },

  removeSite: (id) => {
    set((state) => {
      const sites = state.sites.filter((s) => s.id !== id);
      storageSet('sites', sites);
      const activeSiteId = state.activeSiteId === id ? null : state.activeSiteId;
      return { sites, activeSiteId };
    });
  },

  setActiveSite: (id) => set({ activeSiteId: id }),

  setSiteStatus: (id, status) => {
    get().updateSite(id, { status, lastChecked: new Date().toISOString() });
  },
});
