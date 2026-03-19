import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { WordPressSite } from '../types';
import { proxyUrl } from '../utils/devProxy';

const instances = new Map<string, AxiosInstance>();

export function getClient(site: WordPressSite): AxiosInstance {
  const cacheKey = `${site.id}_${site.url}_${site.username}`;
  if (instances.has(cacheKey)) return instances.get(cacheKey)!;

  const token = btoa(`${site.username}:${site.applicationPassword}`);
  const wpBase = `${site.url}/wp-json/wp/v2`;

  const instance = axios.create({
    // In DEV: baseURL points to the Vite proxy so requests are server-to-server (no CORS)
    // In PROD: baseURL points directly to the WordPress site (CORS must be configured)
    baseURL: proxyUrl(wpBase),
    headers: {
      Authorization: `Basic ${token}`,
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

  instance.interceptors.response.use(
    (r) => r,
    (err) => {
      const status = err.response?.status;
      if (status === 401) {
        err.userMessage = 'Identifiants incorrects (401). Vérifiez le nom d\'utilisateur et l\'Application Password.';
      } else if (status === 403) {
        err.userMessage = 'Accès refusé (403). Vérifiez les permissions du compte WordPress.';
      } else if (status === 404) {
        err.userMessage = `Ressource introuvable (404) : ${err.config?.url ?? ''}\n→ Vérifiez que les permaliens WordPress sont configurés (Réglages › Permaliens › Nom de l'article).`;
      } else if (!err.response) {
        err.userMessage = 'Impossible de joindre le site. Vérifiez l\'URL.';
      }
      return Promise.reject(err);
    },
  );

  instances.set(cacheKey, instance);
  return instance;
}

/** Invalidate cached instance for a site (call after updating credentials) */
export function invalidateClient(siteId: string): void {
  for (const key of instances.keys()) {
    if (key.startsWith(siteId)) instances.delete(key);
  }
}
