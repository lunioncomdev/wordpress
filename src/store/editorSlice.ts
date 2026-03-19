import type { StateCreator } from 'zustand';
import type { ElementorData, ElementorElement } from '../types';
import { createEmptyPage } from '../utils/elementorBuilder';

export interface EditorSlice {
  editorData: ElementorData;
  editorTitle: string;
  editorDirty: boolean;
  selectedElementId: string | null;

  initEditor: (data?: ElementorData, title?: string) => void;
  setEditorTitle: (title: string) => void;
  selectElement: (id: string | null) => void;

  addSection: (columnCount?: 1 | 2 | 3 | 4, atIndex?: number) => void;
  removeSection: (sectionId: string) => void;
  moveSection: (sectionId: string, direction: 'up' | 'down') => void;

  addWidget: (sectionId: string, columnId: string, widgetType: string, settings?: Record<string, unknown>) => void;
  removeWidget: (sectionId: string, columnId: string, widgetId: string) => void;
  moveWidget: (sectionId: string, columnId: string, widgetId: string, direction: 'up' | 'down') => void;

  updateElementSettings: (elementId: string, settings: Record<string, unknown>) => void;
  getEditorJson: () => string;
}

function findAndUpdate(
  elements: ElementorElement[],
  targetId: string,
  updater: (el: ElementorElement) => ElementorElement,
): ElementorElement[] {
  return elements.map((el) => {
    if (el.id === targetId) return updater(el);
    return { ...el, elements: findAndUpdate(el.elements, targetId, updater) };
  });
}

import { createSection as buildSection, createWidget as buildWidget } from '../utils/elementorBuilder';

export const createEditorSlice: StateCreator<EditorSlice> = (set, get) => ({
  editorData: createEmptyPage(),
  editorTitle: 'Nouveau template',
  editorDirty: false,
  selectedElementId: null,

  initEditor: (data, title) =>
    set({
      editorData: data ?? createEmptyPage(),
      editorTitle: title ?? 'Nouveau template',
      editorDirty: false,
      selectedElementId: null,
    }),

  setEditorTitle: (title) => set({ editorTitle: title, editorDirty: true }),
  selectElement: (id) => set({ selectedElementId: id }),

  addSection: (columnCount = 1, atIndex) => {
    const section = buildSection(columnCount);
    set((state) => {
      const data = [...state.editorData];
      const idx = atIndex !== undefined ? atIndex : data.length;
      data.splice(idx, 0, section);
      return { editorData: data, editorDirty: true };
    });
  },

  removeSection: (sectionId) => {
    set((state) => ({
      editorData: state.editorData.filter((s) => s.id !== sectionId),
      editorDirty: true,
    }));
  },

  moveSection: (sectionId, direction) => {
    set((state) => {
      const data = [...state.editorData];
      const idx = data.findIndex((s) => s.id === sectionId);
      if (idx < 0) return {};
      const newIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= data.length) return {};
      [data[idx], data[newIdx]] = [data[newIdx], data[idx]];
      return { editorData: data, editorDirty: true };
    });
  },

  addWidget: (_sectionId, columnId, widgetType, settings = {}) => {
    const widget = buildWidget(widgetType, settings);
    set((state) => {
      const data = findAndUpdate(state.editorData, columnId, (col) => ({
        ...col,
        elements: [...col.elements, widget],
      })) as ElementorData;
      return { editorData: data, editorDirty: true };
    });
  },

  removeWidget: (_sectionId, columnId, widgetId) => {
    set((state) => {
      const data = findAndUpdate(state.editorData, columnId, (col) => ({
        ...col,
        elements: col.elements.filter((w) => w.id !== widgetId),
      })) as ElementorData;
      return { editorData: data, editorDirty: true };
    });
  },

  moveWidget: (_sectionId, columnId, widgetId, direction) => {
    set((state) => {
      const data = findAndUpdate(state.editorData, columnId, (col) => {
        const els = [...col.elements];
        const idx = els.findIndex((w) => w.id === widgetId);
        if (idx < 0) return col;
        const newIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (newIdx < 0 || newIdx >= els.length) return col;
        [els[idx], els[newIdx]] = [els[newIdx], els[idx]];
        return { ...col, elements: els };
      }) as ElementorData;
      return { editorData: data, editorDirty: true };
    });
  },

  updateElementSettings: (elementId, settings) => {
    set((state) => {
      const data = findAndUpdate(state.editorData, elementId, (el) => ({
        ...el,
        settings: { ...el.settings, ...settings },
      })) as ElementorData;
      return { editorData: data, editorDirty: true };
    });
  },

  getEditorJson: () => JSON.stringify(get().editorData, null, 2),
});
