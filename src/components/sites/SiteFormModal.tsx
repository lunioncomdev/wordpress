import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ErrorBanner } from '../ui/ErrorBanner';
import { useStore } from '../../store';
import type { WordPressSite } from '../../types';
import { verifySiteConnection } from '../../api/sites';
import { invalidateClient } from '../../api/client';

interface SiteFormModalProps {
  open: boolean;
  onClose: () => void;
  site?: WordPressSite; // if provided, editing mode
}

export function SiteFormModal({ open, onClose, site }: SiteFormModalProps) {
  const { addSite, updateSite } = useStore();
  const [form, setForm] = useState({
    label: site?.label ?? '',
    url: site?.url ?? '',
    username: site?.username ?? '',
    applicationPassword: site?.applicationPassword ?? '',
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'ok' | 'error' | null>(null);
  const [error, setError] = useState('');

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setTestResult(null);
    setError('');
  }

  async function handleTest() {
    setTesting(true);
    setError('');
    try {
      const cleanUrl = form.url.replace(/\/$/, '');
      await verifySiteConnection({ ...form, url: cleanUrl, id: site?.id ?? 'test' });
      setTestResult('ok');
    } catch (e: unknown) {
      const userMessage = (e as { userMessage?: string }).userMessage;
      const raw = (e as Error).message ?? '';
      const msg = userMessage ?? (raw || 'Connexion échouée');
      setError(msg);
      setTestResult('error');
    } finally {
      setTesting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanUrl = form.url.replace(/\/$/, '');
    const data = { ...form, url: cleanUrl };
    if (site) {
      updateSite(site.id, data);
      invalidateClient(site.id);
    } else {
      addSite(data);
    }
    onClose();
  }

  const isValid = form.label && form.url && form.username && form.applicationPassword;

  return (
    <Modal open={open} onClose={onClose} title={site ? 'Modifier le site' : 'Ajouter un site WordPress'} size="md">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Nom du site"
          placeholder="Mon Site WordPress"
          value={form.label}
          onChange={(e) => update('label', e.target.value)}
          required
        />
        <Input
          label="URL du site"
          type="url"
          placeholder="https://monsite.com"
          value={form.url}
          onChange={(e) => update('url', e.target.value)}
          hint="Sans slash final. Ex: https://monsite.com"
          required
        />
        <Input
          label="Nom d'utilisateur WordPress"
          placeholder="admin"
          value={form.username}
          onChange={(e) => update('username', e.target.value)}
          required
        />
        <Input
          label="Application Password"
          type="password"
          placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
          value={form.applicationPassword}
          onChange={(e) => update('applicationPassword', e.target.value)}
          hint="Créez un Application Password dans WordPress › Profil utilisateur"
          required
        />

        {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
        {testResult === 'ok' && (
          <div className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            ✓ Connexion réussie !
          </div>
        )}

        <div className="flex justify-between gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={handleTest} loading={testing}>
            Tester la connexion
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="primary" disabled={!isValid}>
              {site ? 'Enregistrer' : 'Ajouter'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
