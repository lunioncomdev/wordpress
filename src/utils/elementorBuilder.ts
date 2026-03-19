import type { ElementorElement, ElementorData } from '../types';
import { generateId } from './idGenerator';

export function createWidget(widgetType: string, settings: Record<string, unknown> = {}): ElementorElement {
  return {
    id: generateId(),
    elType: 'widget',
    widgetType,
    settings,
    elements: [],
  };
}

export function createColumn(size = 100): ElementorElement {
  return {
    id: generateId(),
    elType: 'column',
    settings: { _column_size: size },
    elements: [],
    isInner: false,
  };
}

export function createSection(columnCount: 1 | 2 | 3 | 4 = 1): ElementorElement {
  const size = Math.floor(100 / columnCount);
  const columns = Array.from({ length: columnCount }, (_, i) => {
    // Last column gets remainder
    const colSize = i === columnCount - 1 ? 100 - size * (columnCount - 1) : size;
    return createColumn(colSize);
  });

  return {
    id: generateId(),
    elType: 'section',
    settings: { layout: 'boxed' },
    elements: columns,
  };
}

export function createEmptyPage(): ElementorData {
  return [createSection(1)];
}

/** Deep-clone an element tree */
export function cloneElement(el: ElementorElement): ElementorElement {
  return {
    ...el,
    id: generateId(),
    elements: (el.elements ?? []).map(cloneElement),
  };
}

/** Collect all element IDs in a tree */
export function collectIds(data: ElementorData): Set<string> {
  const ids = new Set<string>();
  function walk(el: ElementorElement) {
    ids.add(el.id);
    (el.elements ?? []).forEach(walk);
  }
  data.forEach(walk);
  return ids;
}
