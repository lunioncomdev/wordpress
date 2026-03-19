import { useState } from 'react';
import type { ElementorElement } from '../../types';
import { useStore } from '../../store';
import { Button } from '../ui/Button';
import { WidgetPicker } from './WidgetPicker';

interface SectionRowProps {
  section: ElementorElement;
  index: number;
  total: number;
}

export function SectionRow({ section, index, total }: SectionRowProps) {
  const { removeSection, moveSection, addWidget, removeWidget, moveWidget, selectElement, selectedElementId } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  const [widgetPickerState, setWidgetPickerState] = useState<{ open: boolean; columnId: string }>({
    open: false,
    columnId: '',
  });

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      {/* Section header */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-b">
        <button onClick={() => setCollapsed((c) => !c)} className="text-gray-400 hover:text-gray-600 text-xs">
          {collapsed ? '▶' : '▼'}
        </button>
        <span className="text-xs font-semibold text-gray-600 flex-1">
          Section {index + 1}
          <span className="text-gray-400 font-normal ml-1">({(section.elements ?? []).length} colonne{(section.elements ?? []).length !== 1 ? 's' : ''})</span>
        </span>
        <Button size="sm" variant="ghost" onClick={() => moveSection(section.id, 'up')} disabled={index === 0}>↑</Button>
        <Button size="sm" variant="ghost" onClick={() => moveSection(section.id, 'down')} disabled={index === total - 1}>↓</Button>
        <Button size="sm" variant="ghost" onClick={() => removeSection(section.id)}>✕</Button>
      </div>

      {/* Columns */}
      {!collapsed && (
        <div className={`grid gap-3 p-3`} style={{ gridTemplateColumns: `repeat(${(section.elements ?? []).length}, 1fr)` }}>
          {(section.elements ?? []).map((col, ci) => (
            <div key={col.id} className="flex flex-col gap-2 min-h-[60px] bg-gray-50 rounded-lg p-2 border border-dashed border-gray-200">
              <p className="text-xs text-gray-400 font-medium">Colonne {ci + 1}</p>

              {(col.elements ?? []).map((widget, wi) => (
                <div
                  key={widget.id}
                  className={`flex items-center gap-2 bg-white border rounded-lg px-3 py-2 cursor-pointer hover:border-blue-400 transition-colors ${
                    selectedElementId === widget.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => selectElement(selectedElementId === widget.id ? null : widget.id)}
                >
                  <span className="text-xs flex-1 font-mono text-gray-700 truncate">{widget.widgetType}</span>
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); moveWidget(section.id, col.id, widget.id, 'up'); }} disabled={wi === 0}>↑</Button>
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); moveWidget(section.id, col.id, widget.id, 'down'); }} disabled={wi === (col.elements ?? []).length - 1}>↓</Button>
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); removeWidget(section.id, col.id, widget.id); }}>✕</Button>
                </div>
              ))}

              <button
                onClick={() => setWidgetPickerState({ open: true, columnId: col.id })}
                className="text-xs text-blue-500 hover:text-blue-700 text-center py-1 border border-dashed border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                + Ajouter un widget
              </button>
            </div>
          ))}
        </div>
      )}

      <WidgetPicker
        open={widgetPickerState.open}
        onClose={() => setWidgetPickerState((s) => ({ ...s, open: false }))}
        onSelect={(widgetType, settings) => {
          addWidget(section.id, widgetPickerState.columnId, widgetType, settings);
        }}
      />
    </div>
  );
}
