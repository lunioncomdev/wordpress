import type { WordPressSite, WPPost } from '../types';
import { getClient } from './client';

/** Lists all Elementor library templates on a site */
export async function listTemplates(site: WordPressSite): Promise<WPPost[]> {
  const client = getClient(site);
  const response = await client.get<WPPost[]>('/elementor_library', {
    params: { per_page: 100, context: 'edit', orderby: 'title', order: 'asc' },
  });
  return response.data;
}

export async function getTemplate(site: WordPressSite, templateId: number): Promise<WPPost> {
  const client = getClient(site);
  const response = await client.get<WPPost>(`/elementor_library/${templateId}`, {
    params: { context: 'edit' },
  });
  return response.data;
}

export async function createTemplate(
  site: WordPressSite,
  title: string,
  elementorData: unknown,
  templateType = 'page',
): Promise<WPPost> {
  const client = getClient(site);
  const response = await client.post<WPPost>('/elementor_library', {
    title,
    status: 'publish',
    meta: {
      _elementor_edit_mode: 'builder',
      _elementor_data: JSON.stringify(elementorData),
      _elementor_template_type: templateType,
      _elementor_version: '3.0.0',
    },
  });
  return response.data;
}

export async function deleteTemplate(site: WordPressSite, templateId: number): Promise<void> {
  const client = getClient(site);
  await client.delete(`/elementor_library/${templateId}`, { params: { force: true } });
}
