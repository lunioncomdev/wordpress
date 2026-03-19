import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store';
import type { WPPage, WPPost, ElementorData } from '../../types';
import { listPages } from '../../api/pages';
import { listTemplates } from '../../api/templates';
import { getElementorData, getTemplateData } from '../../api/elementor';
import { Spinner } from '../ui/Spinner';
import { ErrorBanner } from '../ui/ErrorBanner';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface BrowserPanelProps {
  onEditTemplate: (data: ElementorData, title: string) => void;
  onNavigateEditor: () => void;
}

type Tab = 'pages' | 'templates';

export function BrowserPanel({ onEditTemplate, onNavigateEditor }: BrowserPanelProps) {
  const { sites, activeSiteId } = useStore();
  const site = sites.find((s) => s.id === activeSiteId);
  const [tab, setTab] = useState<Tab>('pages');
  const [pages, setPages] = useState<WPPage[]>([]);
  const [templates, setTemplates] = useState<WPPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadData() {
    if (!site) return;
    setLoading(true);
    setError('');
    try {
      const [p, t] = await Promise.all([listPages(site), listTemplates(site)]);
      setPages(p);
      setTemplates(t);
    } catch (e: unknown) {
      const msg = (e as { userMessage?: string; message?: string }).userMessage ?? (e as Error).message;
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [activeSiteId]);

  async function openInEditor(type: 'page' | 'template', id: number, title: string) {
    if (!site) return;
    try {
      const data =
        type === 'page'
          ? await getElementorData(site, id)
          : await getTemplateData(site, id);
      if (data) {
        onEditTemplate(data, title);
        onNavigateEditor();
      } else {
        setError('Aucune donnée Elementor trouvée. La page n\'est peut-être pas construite avec Elementor.');
      }
    } catch (e: unknown) {
      const msg = (e as { userMessage?: string; message?: string }).userMessage ?? (e as Error).message;
      setError(msg);
    }
  }

  /** Handle JSON file upload — supports raw Elementor array or Elementor export wrapper */
  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = ev.target?.result as string;
        const parsed = JSON.parse(raw);

        let data: ElementorData | null = null;
        let title = file.name.replace(/\.json$/i, '');

        // Format 1 — raw Elementor array: [{ elType: 'section', ... }, ...]
        if (Array.isArray(parsed)) {
          data = parsed as ElementorData;
        }
        // Format 2 — Elementor export wrapper: { content: [...], title: "..." }
        else if (parsed.content && Array.isArray(parsed.content)) {
          data = parsed.content as ElementorData;
          if (parsed.title) title = parsed.title;
        }
        // Format 3 — Elementor library export: { templates: [{ content: [...], title: "..." }] }
        else if (parsed.templates && Array.isArray(parsed.templates) && parsed.templates.length > 0) {
          const tpl = parsed.templates[0];
          data = tpl.content ?? tpl.data ?? null;
          if (tpl.title) title = tpl.title;
        }
        // Format 4 — single template object: { id, title, content: [...] }
        else if (parsed.content === undefined && parsed.data && Array.isArray(parsed.data)) {
          data = parsed.data as ElementorData;
          if (parsed.title) title = parsed.title;
        }

        if (!data || !Array.isArray(data)) {
          setError(
            'Format JSON non reconnu.\n\nFormats acceptés :\n' +
            '→ Tableau Elementor brut : [{ "elType": "section", ... }]\n' +
            '→ Export Elementor : { "content": [...], "title": "..." }\n' +
            '→ Export bibliothèque : { "templates": [{ "content": [...] }] }'
          );
          return;
        }

        onEditTemplate(data, title);
        onNavigateEditor();
      } catch {
        setError('Fichier JSON invalide. Vérifiez que le fichier est un JSON valide.');
      } finally {
        // Reset input so the same file can be re-uploaded
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  }

  if (!site) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <p className="text-4xl mb-3">📄</p>
        <p className="text-sm">Sélectionnez un site dans la barre latérale.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{site.label}</h2>
          <a href={site.url} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">
            {site.url}
          </a>
        </div>
        <Button variant="secondary" size="sm" onClick={loadData} loading={loading} icon={<span>↻</span>}>
          Rafraîchir
        </Button>
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} onDismiss={() => setError('')} /></div>}

      {/* Tabs + upload button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {(['pages', 'templates'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === 'pages' ? `Pages (${pages.length})` : `Templates (${templates.length})`}
            </button>
          ))}
        </div>

        {tab === 'templates' && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button
              variant="primary"
              size="sm"
              icon={<span>↑</span>}
              onClick={() => fileInputRef.current?.click()}
            >
              Importer un JSON
            </Button>
          </>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : tab === 'pages' ? (
        <PagesList pages={pages} onEdit={(id, title) => openInEditor('page', id, title)} />
      ) : (
        <TemplatesList
          templates={templates}
          onEdit={(id, title) => openInEditor('template', id, title)}
          onUpload={() => fileInputRef.current?.click()}
        />
      )}
    </div>
  );
}

function PagesList({ pages, onEdit }: { pages: WPPage[]; onEdit: (id: number, title: string) => void }) {
  if (pages.length === 0) return <EmptyState text="Aucune page trouvée." />;
  return (
    <div className="bg-white rounded-xl border divide-y">
      {pages.map((page) => (
        <div key={page.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate" dangerouslySetInnerHTML={{ __html: page.title.rendered }} />
            <p className="text-xs text-gray-400 truncate">/{page.slug}</p>
          </div>
          <StatusBadge status={page.status} />
          <ElementorBadge meta={page.meta} />
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => onEdit(page.id, page.title.rendered)}>
              Éditer
            </Button>
            <a href={page.link} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost">↗</Button>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

function TemplatesList({
  templates,
  onEdit,
  onUpload,
}: {
  templates: WPPost[];
  onEdit: (id: number, title: string) => void;
  onUpload: () => void;
}) {
  if (templates.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
        <p className="text-3xl mb-2">📋</p>
        <p className="text-sm text-gray-500 mb-1">Aucun template Elementor sur ce site.</p>
        <p className="text-xs text-gray-400 mb-4">Importez un fichier JSON pour créer un template dans l'éditeur.</p>
        <Button variant="primary" size="sm" onClick={onUpload} icon={<span>↑</span>}>
          Importer un JSON
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border divide-y">
      {templates.map((tpl) => (
        <div key={tpl.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate" dangerouslySetInnerHTML={{ __html: tpl.title.rendered }} />
            <p className="text-xs text-gray-400">Template Elementor · ID {tpl.id}</p>
          </div>
          <StatusBadge status={tpl.status} />
          <Button size="sm" variant="ghost" onClick={() => onEdit(tpl.id, tpl.title.rendered)}>
            Éditer
          </Button>
          <a href={tpl.link} target="_blank" rel="noreferrer">
            <Button size="sm" variant="ghost">↗</Button>
          </a>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: WPPage['status'] }) {
  const map: Record<string, { color: 'green' | 'gray' | 'yellow' | 'blue'; label: string }> = {
    publish: { color: 'green', label: 'Publié' },
    draft: { color: 'yellow', label: 'Brouillon' },
    private: { color: 'gray', label: 'Privé' },
    pending: { color: 'blue', label: 'En attente' },
    future: { color: 'blue', label: 'Planifié' },
  };
  const cfg = map[status] ?? { color: 'gray', label: status };
  return <Badge color={cfg.color}>{cfg.label}</Badge>;
}

function ElementorBadge({ meta }: { meta?: WPPage['meta'] }) {
  if (meta?._elementor_edit_mode !== 'builder') return null;
  return <Badge color="purple">Elementor</Badge>;
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="bg-white rounded-xl border p-12 text-center text-gray-400 text-sm">{text}</div>
  );
}
