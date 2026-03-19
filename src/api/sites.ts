import axios, { AxiosError } from 'axios';
import type { WordPressSite, WPSiteInfo } from '../types';
import { getClient } from './client';
import { proxyUrl } from '../utils/devProxy';

function makeAuthHeaders(site: WordPressSite) {
  return { Authorization: `Basic ${btoa(`${site.username}:${site.applicationPassword}`)}` };
}

export async function verifySiteConnection(site: WordPressSite): Promise<WPSiteInfo> {
  const headers = makeAuthHeaders(site);

  // Try the standard REST API root first
  try {
    const url = proxyUrl(`${site.url}/wp-json/`);
    const response = await axios.get<WPSiteInfo>(url, { headers, timeout: 10000 });
    return response.data;
  } catch (err) {
    const status = (err as AxiosError).response?.status;

    // 404 usually means pretty permalinks are disabled — try the fallback route
    if (status === 404 || status === undefined) {
      try {
        const fallback = proxyUrl(`${site.url}/?rest_route=/`);
        const response = await axios.get<WPSiteInfo>(fallback, { headers, timeout: 10000 });
        return response.data;
      } catch (err2) {
        const status2 = (err2 as AxiosError).response?.status;
        if (status2 === 404) {
          throw Object.assign(new Error('404'), {
            userMessage:
              'API REST WordPress introuvable (404).\n\n' +
              '→ Allez dans WordPress Admin › Réglages › Permaliens\n' +
              '→ Sélectionnez "Nom de l\'article" et cliquez Enregistrer\n\n' +
              'Si le problème persiste, l\'API REST est peut-être désactivée par un plugin.',
          });
        }
        throw err2;
      }
    }

    if (status === 401) {
      throw Object.assign(new Error('401'), {
        userMessage: 'Identifiants incorrects (401). Vérifiez le nom d\'utilisateur et l\'Application Password.',
      });
    }

    if (status === 403) {
      throw Object.assign(new Error('403'), {
        userMessage: 'Accès refusé (403). Vérifiez les permissions du compte WordPress.',
      });
    }

    throw err;
  }
}

export async function testAuth(site: WordPressSite): Promise<boolean> {
  const client = getClient(site);
  await client.get('/users/me');
  return true;
}
