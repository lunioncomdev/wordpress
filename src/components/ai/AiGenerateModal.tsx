import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ErrorBanner } from '../ui/ErrorBanner';
import { useStore } from '../../store';
import { generateFromUrl } from '../../api/ai';
import type { ElementorData } from '../../types';

interface AiGenerateModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (data: ElementorData, title: string) => void;
}

type Step = 'config' | 'generating' | 'done' | 'error';

export function AiGenerateModal({ open, onClose, onGenerated }: AiGenerateModalProps) {
  const { claudeApiKey, setClaudeApiKey, promptRules } = useStore();

  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState(claudeApiKey);
  const [saveKey, setSaveKey] = useState(!!claudeApiKey);
  const [step, setStep] = useState<Step>('config');
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState('');

  function addLog(msg: string) {
    setLog((l) => [...l, msg]);
  }

  async function handleGenerate() {
    if (!url || !apiKey) return;

    if (saveKey) setClaudeApiKey(apiKey);

    setStep('generating');
    setLog([]);
    setError('');

    try {
      const result = await generateFromUrl(url, apiKey, addLog, promptRules);
      addLog('');
      addLog('✓ Template prêt — ouverture dans l\'éditeur...');
      setStep('done');
      setTimeout(() => {
        onGenerated(result.data, result.title);
        onClose();
      }, 800);
    } catch (e: unknown) {
      const msg = (e as Error).message;
      setError(msg);
      addLog(`✗ ${msg}`);
      setStep('error');
    }
  }

  function reset() {
    setStep('config');
    setLog([]);
    setError('');
  }

  const canGenerate = !!url.trim() && !!apiKey.trim();

  return (
    <Modal open={open} onClose={onClose} title="Générer avec Claude AI" size="lg">
      {step === 'config' && (
        <div className="flex flex-col gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
            Claude analyse le contenu de l'URL fournie et génère automatiquement un template Elementor.
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">URL de la page source</label>
            <input
              type="url"
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://exemple.com/ma-page"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Clé API Anthropic</label>
            <input
              type="password"
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500 font-mono"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
            />
            <label className="flex items-center gap-2 text-xs text-gray-500 mt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={saveKey}
                onChange={(e) => setSaveKey(e.target.checked)}
                className="rounded"
              />
              Mémoriser la clé API (stockage local)
            </label>
          </div>

          {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={onClose}>Annuler</Button>
            <Button variant="primary" onClick={handleGenerate} disabled={!canGenerate}>
              Générer →
            </Button>
          </div>
        </div>
      )}

      {(step === 'generating' || step === 'done' || step === 'error') && (
        <div className="flex flex-col gap-3">
          <div className="bg-gray-900 rounded-lg p-4 min-h-[140px] font-mono text-xs">
            {log.map((line, i) => (
              <p
                key={i}
                className={
                  line.startsWith('✗') ? 'text-red-400' :
                  line.startsWith('⏳') ? 'text-yellow-400' :
                  line === '' ? 'h-2' :
                  'text-green-400'
                }
              >
                {line}
              </p>
            ))}
            {step === 'generating' && (
              <span className="inline-block w-2 h-3 bg-green-400 animate-pulse ml-0.5" />
            )}
          </div>

          {step === 'error' && <ErrorBanner message={error} />}

          <div className="flex justify-end gap-2">
            {step === 'error' && (
              <>
                <Button variant="secondary" onClick={reset}>Réessayer</Button>
                <Button variant="primary" onClick={onClose}>Fermer</Button>
              </>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
