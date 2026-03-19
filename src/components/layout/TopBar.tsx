import { useStore } from '../../store';

type View = 'sites' | 'browser' | 'editor' | 'deploy' | 'settings';

const viewLabels: Record<View, string> = {
  sites: 'Gestion des Sites',
  browser: 'Pages & Templates',
  editor: 'Éditeur de Template',
  deploy: 'Déployer',
  settings: 'Configuration du Prompt IA',
};

interface TopBarProps {
  currentView: View;
}

export function TopBar({ currentView }: TopBarProps) {
  const { sites, activeSiteId, editorTitle, editorDirty } = useStore();
  const activeSite = sites.find((s) => s.id === activeSiteId);

  return (
    <header className="h-12 bg-white border-b flex items-center px-5 gap-3 flex-shrink-0">
      <span className="text-sm font-semibold text-gray-800">{viewLabels[currentView]}</span>
      {activeSite && currentView !== 'sites' && (
        <>
          <span className="text-gray-300">›</span>
          <span className="text-sm text-gray-500">{activeSite.label}</span>
        </>
      )}
      {currentView === 'editor' && (
        <>
          <span className="text-gray-300">›</span>
          <span className="text-sm text-gray-500 italic">{editorTitle}</span>
          {editorDirty && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">Non sauvegardé</span>
          )}
        </>
      )}
    </header>
  );
}
