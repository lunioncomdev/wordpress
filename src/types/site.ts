export interface WordPressSite {
  id: string;
  label: string;
  url: string; // https://example.com (no trailing slash)
  username: string;
  applicationPassword: string;
  status?: 'online' | 'offline' | 'error';
  lastChecked?: string;
}
