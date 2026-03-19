import type { WordPressSite, WPPage, ElementorData } from '../types';
import { getClient } from './client';

/** Read _elementor_data from a page (requires context=edit) */
export async function getElementorData(site: WordPressSite, pageId: number): Promise<ElementorData | null> {
  const client = getClient(site);
  const response = await client.get<WPPage>(`/pages/${pageId}`, { params: { context: 'edit' } });
  const raw = response.data.meta?._elementor_data;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ElementorData;
  } catch {
    return null;
  }
}

/** Write Elementor data to an existing page, then verify the save succeeded */
export async function setElementorData(
  site: WordPressSite,
  pageId: number,
  data: ElementorData,
): Promise<{ page: WPPage; verified: boolean }> {
  const client = getClient(site);
  const jsonData = JSON.stringify(data);

  // Write
  const writeResponse = await client.post<WPPage>(`/pages/${pageId}`, {
    meta: {
      _elementor_edit_mode: 'builder',
      _elementor_data: jsonData,
      _elementor_version: '3.0.0',
    },
  });

  // Verify: read back with context=edit to confirm meta was actually saved
  const verifyResponse = await client.get<WPPage>(`/pages/${pageId}`, {
    params: { context: 'edit' },
  });
  const saved = verifyResponse.data.meta?._elementor_data;
  const verified = (() => {
    if (!saved) return false;
    try {
      const readBack = JSON.parse(saved) as ElementorData;
      // Compare first element ID to confirm our write was persisted, not old data
      return Array.isArray(readBack) && readBack.length > 0
        && data.length > 0 && readBack[0].id === data[0].id;
    } catch { return false; }
  })();

  return { page: writeResponse.data, verified };
}

/** Read _elementor_data from an elementor_library template */
export async function getTemplateData(site: WordPressSite, templateId: number): Promise<ElementorData | null> {
  const client = getClient(site);
  const response = await client.get<WPPage>(`/elementor_library/${templateId}`, {
    params: { context: 'edit' },
  });
  const raw = response.data.meta?._elementor_data;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ElementorData;
  } catch {
    return null;
  }
}
