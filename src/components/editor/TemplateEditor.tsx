import { useState } from 'react';
import { useStore } from '../../store';
import { SectionRow } from './SectionRow';
import { WidgetEditor } from './WidgetEditor';
import { JsonPreviewModal } from './JsonPreviewModal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { ElementorElement } from '../../types';

interface TemplateEditorProps {
  onDeploy: () => void;
  onAiGenerate: () => void;
}

function findElement(elements: ElementorElement[], id: string): ElementorElement | null {
  for (const el of elements) {
    if (el.id === id) return el;
    const found = findElement(el.elements ?? [], id);
    if (found) return found;
  }
  return null;
}

export function TemplateEditor({ onDeploy, onAiGenerate }: TemplateEditorProps) {
  const { editorData, editorTitle, setEditorTitle, addSection, getEditorJson, selectedElementId } = useStore();
  const [jsonOpen, setJsonOpen] = useState(false);
  const [cols, setCols] = useState<1 | 2 | 3 | 4>(1);

  const selectedWidget =
    selectedElementId
      ? findElement(editorData, selectedElementId)
      : null;

  return (
    <div className="flex gap-5 max-w-6xl mx-auto">
      {/* Main editor */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Toolbar */}
        <div className="bg-white rounded-xl border p-3 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-40">
            <Input
              value={editorTitle}
              onChange={(e) => setEditorTitle(e.target.value)}
              placeholder="Nom du template"
            />
          </div>

          <div className="flex items-center gap-1 border rounded-lg p-1">
            {([1, 2, 3, 4] as const).map((n) => (
              <button
                key={n}
                onClick={() => setCols(n)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${cols === n ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                {n} col
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => addSection(cols)} icon={<span>+</span>}>
            Section
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setJsonOpen(true)}>JSON</Button>
          <Button variant="secondary" size="sm" onClick={onAiGenerate}>✦ IA</Button>
          <Button variant="primary" size="sm" onClick={onDeploy}>Déployer →</Button>
        </div>

        {/* Sections */}
        {editorData.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-400">
            <p className="text-3xl mb-2">📐</p>
            <p className="text-sm mb-3">Aucune section. Cliquez sur "+ Section" pour commencer.</p>
            <Button variant="primary" onClick={() => addSection(1)}>Ajouter la première section</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {editorData.map((section, i) => (
              <SectionRow key={section.id} section={section} index={i} total={editorData.length} />
            ))}
          </div>
        )}
      </div>

      {/* Settings panel */}
      <div className="w-72 flex-shrink-0">
        <div className="bg-white rounded-xl border p-4 sticky top-0">
          {selectedWidget?.elType === 'widget' ? (
            <WidgetEditor widget={selectedWidget} />
          ) : (
            <div className="text-center text-gray-400 py-8">
              <p className="text-2xl mb-2">🎛️</p>
              <p className="text-xs">Cliquez sur un widget pour éditer ses paramètres.</p>
            </div>
          )}
        </div>
      </div>

      <JsonPreviewModal open={jsonOpen} onClose={() => setJsonOpen(false)} json={getEditorJson()} />
    </div>
  );
}
