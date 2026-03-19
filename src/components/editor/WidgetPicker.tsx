import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { WIDGET_CATALOG, WIDGET_CATEGORIES } from '../../constants/widgetTypes';

interface WidgetPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (widgetType: string, defaultSettings: Record<string, unknown>) => void;
}

export function WidgetPicker({ open, onClose, onSelect }: WidgetPickerProps) {
  const [activeCategory, setActiveCategory] = useState(WIDGET_CATEGORIES[0]);
  const [search, setSearch] = useState('');

  const filtered = WIDGET_CATALOG.filter((w) => {
    const matchesCat = !search && w.category === activeCategory;
    const matchesSearch = search && w.label.toLowerCase().includes(search.toLowerCase());
    return matchesCat || matchesSearch;
  });

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un widget" size="lg">
      <input
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 outline-none focus:border-blue-400"
        placeholder="Rechercher un widget…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {!search && (
        <div className="flex gap-1 flex-wrap mb-3">
          {WIDGET_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                activeCategory === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {filtered.map((widget) => (
          <button
            key={widget.type}
            onClick={() => { onSelect(widget.type, widget.defaultSettings); onClose(); }}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-left transition-colors"
          >
            <span className="text-lg">🧩</span>
            <div>
              <p className="text-sm font-medium text-gray-800">{widget.label}</p>
              <p className="text-xs text-gray-400">{widget.type}</p>
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
