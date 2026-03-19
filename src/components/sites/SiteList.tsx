import { useState } from 'react';
import { useStore } from '../../store';
import { SiteCard } from './SiteCard';
import { SiteFormModal } from './SiteFormModal';
import { Button } from '../ui/Button';

interface SiteListProps {
  onSelectSite: () => void;
}

export function SiteList({ onSelectSite }: SiteListProps) {
  const { sites, setActiveSite } = useStore();
  const [adding, setAdding] = useState(false);

  function handleSelect(siteId: string) {
    setActiveSite(siteId);
    onSelectSite();
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Sites WordPress</h2>
          <p className="text-sm text-gray-500">Gérez les sites et leurs identifiants de connexion.</p>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)} icon={<span>+</span>}>
          Ajouter un site
        </Button>
      </div>

      {sites.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <p className="text-4xl mb-3">🌐</p>
          <h3 className="text-base font-semibold text-gray-700 mb-1">Aucun site configuré</h3>
          <p className="text-sm text-gray-400 mb-4">
            Ajoutez votre premier site WordPress avec un Application Password pour commencer.
          </p>
          <Button variant="primary" onClick={() => setAdding(true)}>Ajouter un site</Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {sites.map((site) => (
            <SiteCard key={site.id} site={site} onSelect={() => handleSelect(site.id)} />
          ))}
        </div>
      )}

      <SiteFormModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
