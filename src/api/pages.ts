import type { WordPressSite, WPPage } from '../types';
import { getClient } from './client';

export async function listPages(site: WordPressSite, perPage = 100): Promise<WPPage[]> {
  const client = getClient(site);
  const response = await client.get<WPPage[]>('/pages', {
    params: { per_page: perPage, context: 'edit', orderby: 'title', order: 'asc' },
  });
  return response.data;
}

export async function getPage(site: WordPressSite, pageId: number): Promise<WPPage> {
  const client = getClient(site);
  const response = await client.get<WPPage>(`/pages/${pageId}`, {
    params: { context: 'edit' },
  });
  return response.data;
}

export async function createPage(
  site: WordPressSite,
  title: string,
  status: WPPage['status'] = 'draft',
): Promise<WPPage> {
  const client = getClient(site);
  const response = await client.post<WPPage>('/pages', { title, status });
  return response.data;
}

export async function updatePageMeta(
  site: WordPressSite,
  pageId: number,
  meta: Record<string, unknown>,
  extraFields?: Record<string, unknown>,
): Promise<WPPage> {
  const client = getClient(site);
  const response = await client.post<WPPage>(`/pages/${pageId}`, {
    meta,
    ...extraFields,
  });
  return response.data;
}
