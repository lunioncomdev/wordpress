import { useState } from 'react';
import { useStore } from '../../store';
import { Button } from '../ui/Button';

const DEFAULT_PROMPT = `You are an Elementor page builder expert. Given the text content of a web page, generate an Elementor JSON template that faithfully reproduces its structure and content.

Rules:
- Return ONLY a valid JSON array — no explanation, no markdown code block, no extra text.
- The array contains Elementor sections (top-level elements).
- Structure: section → columns → widgets.
- Every element must have a unique "id" of exactly 8 lowercase hex characters (e.g. "a1b2c3d4").
- Section shape: { "id": "...", "elType": "section", "settings": {}, "elements": [<columns>] }
- Column shape: { "id": "...", "elType": "column", "settings": { "_column_size": 100 }, "elements": [<widgets>] }
- Widget shape: { "id": "...", "elType": "widget", "widgetType": "...", "settings": {}, "elements": [] }
- Available widgetTypes: heading, text-editor, button, image, spacer, divider, icon, icon-box, image-box
- Use multi-column sections (2 or 3 columns) when content is presented side by side.
- Map the page title to a heading h1 in the first section.
- Map paragraphs to text-editor widgets.
- Map links/CTAs to button widgets.
- Be thorough and reproduce all significant content blocks.`;

export function PromptConfigPage() {
  const { promptRules, setPromptRules, claudeApiKey, setClaudeApiKey } = useStore();

  const [rules, setRules] = useState(promptRules);
  const [apiKey, setApiKey] = useState(claudeApiKey);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setPromptRules(rules);
    setClaudeApiKey(apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    setRules('');
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Configuration du prompt</h2>
        <p className="text-sm text-gray-500 mt-1">
          Définissez les règles supplémentaires que Claude doit suivre lors de la génération des templates Elementor.
        </p>
      </div>

      {/* API Key */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-gray-700">Clé API Anthropic</h3>
        <input
          type="password"
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500 font-mono w-full"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-ant-..."
        />
        <p className="text-xs text-gray-400">Stockée dans le localStorage du navigateur.</p>
      </div>

      {/* Default prompt (read-only) */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Prompt de base (lecture seule)</h3>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">non modifiable</span>
        </div>
        <textarea
          readOnly
          rows={14}
          className="w-full border border-gray-200 rounded-md px-3 py-2 text-xs font-mono text-gray-500 bg-gray-50 resize-none outline-none"
          value={DEFAULT_PROMPT}
        />
      </div>

      {/* Custom rules */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Règles supplémentaires</h3>
          <button
            onClick={handleReset}
            className="text-xs text-red-500 hover:text-red-700 transition-colors"
          >
            Réinitialiser
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Ces règles sont ajoutées après le prompt de base. Une règle par ligne, en anglais ou en français.
        </p>
        <textarea
          rows={10}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono text-gray-800 bg-white resize-y outline-none focus:border-blue-500 transition-colors"
          value={rules}
          onChange={(e) => setRules(e.target.value)}
          placeholder={`Exemples :\n- Always use a full-width hero section with a heading h1 and a button as the first section.\n- Use a dark background (#1a1a2e) for hero sections.\n- Group features in 3-column sections with icon-box widgets.\n- Always end the page with a CTA section containing a button.`}
        />
      </div>

      <div className="flex justify-end gap-3">
        {saved && (
          <span className="text-sm text-green-600 font-medium self-center">
            Enregistré !
          </span>
        )}
        <Button variant="primary" onClick={handleSave}>
          Enregistrer
        </Button>
      </div>
    </div>
  );
}
