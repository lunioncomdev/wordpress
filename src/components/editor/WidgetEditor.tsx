import { useState } from 'react';
import type { ElementorElement } from '../../types';
import { useStore } from '../../store';
import { Button } from '../ui/Button';

interface WidgetEditorProps {
  widget: ElementorElement;
}

export function WidgetEditor({ widget }: WidgetEditorProps) {
  const { updateElementSettings } = useStore();
  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');

  function handleChange(key: string, value: string) {
    updateElementSettings(widget.id, { [key]: value });
  }

  function addEntry() {
    if (!newKey) return;
    updateElementSettings(widget.id, { [newKey]: newVal });
    setNewKey('');
    setNewVal('');
  }

  const entries = Object.entries(widget.settings);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Paramètres — {widget.widgetType}
      </p>
      <div className="flex flex-col gap-2">
        {entries.map(([key, val]) => (
          <div key={key} className="flex gap-2 items-start">
            <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 w-32 flex-shrink-0 mt-0.5 truncate">{key}</span>
            <input
              className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-400"
              value={typeof val === 'string' ? val : JSON.stringify(val)}
              onChange={(e) => handleChange(key, e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="border-t pt-3 flex gap-2">
        <input
          className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-400"
          placeholder="Clé"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
        />
        <input
          className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs outline-none focus:border-blue-400"
          placeholder="Valeur"
          value={newVal}
          onChange={(e) => setNewVal(e.target.value)}
        />
        <Button size="sm" variant="ghost" onClick={addEntry}>+</Button>
      </div>
    </div>
  );
}
