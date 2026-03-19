export interface ElementorElement {
  id: string; // 8-char hex, unique in page
  elType: 'section' | 'column' | 'widget' | 'container';
  settings: Record<string, unknown>;
  elements: ElementorElement[];
  isInner?: boolean;
  widgetType?: string; // e.g. 'heading', 'text-editor', 'image'
}

export type ElementorData = ElementorElement[];

export interface ElementorTemplate {
  id: string;
  title: string;
  type: 'page' | 'section' | 'header' | 'footer' | 'single' | 'archive' | string;
  data: ElementorData;
}
