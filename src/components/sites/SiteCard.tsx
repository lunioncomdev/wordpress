import { useState } from 'react';
import type { WordPressSite } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SiteFormModal } from './SiteFormModal';
import { useStore } from '../../store';
import { verifySiteConnection } from '../../api/sites';

interface SiteCardProps {
  site: WordPressSite;
  onSelect: () => void;
}

function statusBadge(status?: WordPressSite['status']) {
  if (status === 'online') return <Badge color="green" dot>En ligne</Badge>;
  if (status === 'offline') return <Badge color="red" dot>Hors ligne</Badge>;
  if (status === 'error') return <Badge color="red" dot>Erreur</Badge>;
  return <Badge color="gray" dot>Inconnu</Badge>;
}

export function SiteCard({ site, onSelect }: SiteCardProps) {
  const { removeSite, setSiteStatus } = useStore();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pinging, setPinging] = useState(false);

  async function ping() {
    setPinging(true);
    try {
      await verifySiteConnection(site);
      setSiteStatus(site.id, 'online');
    } catch {
      setSiteStatus(site.id, 'error');
    } finally {
      setPinging(false);
    }
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col gap-3 hover:shadow-sm transition-shadow">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{site.label}</h3>
            <a
              href={site.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-blue-500 hover:underline truncate block"
            >
              {site.url}
            </a>
          </div>
          {statusBadge(site.status)}
        </div>

        <div className="text-xs text-gray-400">
          Utilisateur: <span className="text-gray-600">{site.username}</span>
          {site.lastChecked && (
            <span className="ml-2">· Vérifié {new Date(site.lastChecked).toLocaleString('fr-FR', { timeStyle: 'short', dateStyle: 'short' })}</span>
          )}
        </div>

        <div className="flex gap-2 flex-wrap">
          <Button variant="primary" size="sm" onClick={onSelect}>Ouvrir</Button>
          <Button variant="ghost" size="sm" onClick={ping} loading={pinging}>Tester</Button>
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Modifier</Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>Supprimer</Button>
        </div>
      </div>

      <SiteFormModal open={editing} onClose={() => setEditing(false)} site={site} />
      <ConfirmDialog
        open={confirming}
        title="Supprimer le site"
        message={`Supprimer "${site.label}" de la liste ? Aucune donnée WordPress ne sera supprimée.`}
        confirmLabel="Supprimer"
        danger
        onConfirm={() => { removeSite(site.id); setConfirming(false); }}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
