import { useStore } from '../../store';

type View = 'sites' | 'browser' | 'editor' | 'deploy' | 'settings';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
}


export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { sites, activeSiteId, setActiveSite } = useStore();

  const navItems: { view: View; icon: string; label: string }[] = [
    { view: 'sites', icon: '🌐', label: 'Sites' },
    { view: 'browser', icon: '📄', label: 'Pages & Templates' },
    { view: 'editor', icon: '✏️', label: 'Éditeur' },
    { view: 'settings', icon: '⚙️', label: 'Prompt IA' },
  ];

  return (
    <aside className="w-56 flex-shrink-0 bg-gray-900 text-gray-100 flex flex-col h-full">
      <div className="px-4 py-4 border-b border-gray-700">
        <h1 className="text-sm font-bold text-white tracking-wide">Elementor Manager</h1>
        <p className="text-xs text-gray-500 mt-0.5">WordPress Migration Tool</p>
      </div>

      {/* Navigation */}
      <nav className="px-2 py-3 flex flex-col gap-0.5">
        {navItems.map(({ view, icon, label }) => (
          <button
            key={view}
            onClick={() => onNavigate(view)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-colors w-full
              ${currentView === view ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      {/* Sites list */}
      {sites.length > 0 && (
        <div className="px-2 mt-2 flex-1 overflow-y-auto">
          <p className="text-xs text-gray-500 px-3 mb-1 font-medium uppercase tracking-wider">Sites actifs</p>
          {sites.map((site) => (
            <button
              key={site.id}
              onClick={() => { setActiveSite(site.id); onNavigate('browser'); }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left w-full transition-colors
                ${activeSiteId === site.id ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
            >
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                site.status === 'online' ? 'bg-green-500' :
                site.status === 'error' ? 'bg-red-500' : 'bg-gray-500'
              }`} />
              <span className="truncate flex-1">{site.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="px-4 py-3 border-t border-gray-700 text-xs text-gray-500">
        {sites.length} site{sites.length !== 1 ? 's' : ''} configuré{sites.length !== 1 ? 's' : ''}
      </div>
    </aside>
  );
}
