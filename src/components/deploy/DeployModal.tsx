import { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { ErrorBanner } from '../ui/ErrorBanner';
import { Spinner } from '../ui/Spinner';
import { useStore } from '../../store';
import type { WPPage } from '../../types';
import { listPages, createPage } from '../../api/pages';
import { setElementorData } from '../../api/elementor';
import { createTemplate } from '../../api/templates';
import { validateElementorData } from '../../utils/elementorValidator';

interface DeployModalProps {
  open: boolean;
  onClose: () => void;
}

type Step = 'config' | 'deploying' | 'done' | 'error';
type Target = 'existing' | 'new' | 'library';

export function DeployModal({ open, onClose }: DeployModalProps) {
  const { sites, activeSiteId, editorData, editorTitle } = useStore();

  // Derive a default site id: active site first, fallback to first site
  const defaultSiteId = activeSiteId ?? sites[0]?.id ?? '';

  const [targetSiteId, setTargetSiteId] = useState(defaultSiteId);
  const [target, setTarget] = useState<Target>('existing');
  const [pages, setPages] = useState<WPPage[]>([]);
  const [pageId, setPageId] = useState('');
  const [newPageTitle, setNewPageTitle] = useState(editorTitle);
  const [loadingPages, setLoadingPages] = useState(false);
  const [pagesError, setPagesError] = useState('');
  const [step, setStep] = useState<Step>('config');
  const [log, setLog] = useState<string[]>([]);
  const [resultUrl, setResultUrl] = useState('');
  const [error, setError] = useState('');

  const targetSite = sites.find((s) => s.id === targetSiteId);

  // Reset state each time the modal opens
  useEffect(() => {
    if (!open) return;
    const sid = activeSiteId ?? sites[0]?.id ?? '';
    setTargetSiteId(sid);
    setTarget('existing');
    setPages([]);
    setPageId('');
    setNewPageTitle(editorTitle);
    setPagesError('');
    setStep('config');
    setLog([]);
    setError('');
    setResultUrl('');
  }, [open]);

  // Load pages whenever site, target mode, or modal opens
  useEffect(() => {
    if (!open || !targetSite || target !== 'existing') return;
    setLoadingPages(true);
    setPages([]);
    setPageId('');
    setPagesError('');
    listPages(targetSite)
      .then((p) => {
        setPages(p);
        if (p.length > 0) setPageId(String(p[0].id));
        else setPagesError('Aucune page trouvée sur ce site.');
      })
      .catch((e: unknown) => {
        const msg = (e as { userMessage?: string; message?: string }).userMessage ?? (e as Error).message;
        setPagesError(`Impossible de charger les pages : ${msg}`);
      })
      .finally(() => setLoadingPages(false));
  }, [open, targetSiteId, target]);

  function addLog(msg: string) {
    setLog((l) => [...l, msg]);
  }

  async function handleDeploy() {
    if (!targetSite) return;

    const validation = validateElementorData(editorData);
    if (!validation.valid) {
      setError('Validation échouée :\n' + validation.errors.join('\n'));
      return;
    }

    setStep('deploying');
    setLog([]);
    setError('');

    try {
      addLog('✓ Validation du template...');

      if (target === 'library') {
        addLog('⏳ Envoi vers la bibliothèque Elementor...');
        const tpl = await createTemplate(targetSite, editorTitle, editorData);
        addLog(`✓ Template créé (ID: ${tpl.id})`);
        setResultUrl(tpl.link);
      } else {
        let targetPageId: number;

        if (target === 'new') {
          addLog(`⏳ Création de la page "${newPageTitle}"...`);
          const page = await createPage(targetSite, newPageTitle, 'draft');
          targetPageId = page.id;
          addLog(`✓ Page créée (ID: ${page.id})`);
        } else {
          targetPageId = Number(pageId);
          addLog(`✓ Page cible : ID ${targetPageId}`);
        }

        addLog(`⏳ Envoi des données Elementor (${editorData.length} section(s))...`);
        const { page: updated, verified } = await setElementorData(targetSite, targetPageId, editorData);
        setResultUrl(updated.link);

        if (verified) {
          addLog('✓ Données Elementor sauvegardées et vérifiées !');
          addLog('ℹ Ouvrez la page dans Elementor Editor pour régénérer le rendu CSS.');
        } else {
          addLog('⚠ Requête POST envoyée (HTTP 200) mais _elementor_data absent en relecture.');
          addLog('');
          addLog('► Cause probable : le meta n\'est pas enregistré comme REST-writable.');
          addLog('  WordPress ignore silencieusement les meta inconnus dans les requêtes REST.');
          addLog('');
          addLog('► Solution — ajoutez dans functions.php de votre thème :');
          addLog('');
          addLog('  add_action(\'init\', function () {');
          addLog('    register_post_meta(\'page\', \'_elementor_data\', [');
          addLog('      \'show_in_rest\'  => true,');
          addLog('      \'single\'        => true,');
          addLog('      \'type\'          => \'string\',');
          addLog('      \'auth_callback\' => fn() => current_user_can(\'edit_posts\'),');
          addLog('    ]);');
          addLog('    register_post_meta(\'page\', \'_elementor_edit_mode\', [');
          addLog('      \'show_in_rest\'  => true,');
          addLog('      \'single\'        => true,');
          addLog('      \'type\'          => \'string\',');
          addLog('      \'auth_callback\' => fn() => current_user_can(\'edit_posts\'),');
          addLog('    ]);');
          addLog('  });');
          addLog('');
          addLog('► Vérifiez aussi : Elementor installé et activé sur le site cible.');
          setError(
            'Les données ont été envoyées (HTTP 200) mais WordPress n\'a pas sauvegardé _elementor_data.\n\n' +
            '→ Enregistrez les meta dans functions.php (voir code dans le log ci-dessus).\n' +
            '→ Elementor doit être installé et activé sur le site cible.'
          );
          setStep('error');
          return;
        }
      }

      setStep('done');
    } catch (e: unknown) {
      const msg = (e as { userMessage?: string; message?: string }).userMessage ?? (e as Error).message;
      setError(msg);
      addLog(`✗ Erreur : ${msg}`);
      setStep('error');
    }
  }

  function reset() {
    setStep('config');
    setLog([]);
    setError('');
    setResultUrl('');
  }

  const siteOptions = sites.length > 0
    ? sites.map((s) => ({ value: s.id, label: s.label }))
    : [{ value: '', label: 'Aucun site configuré' }];

  const pageOptions = pages.map((p) => ({
    value: String(p.id),
    label: p.title.rendered.replace(/<[^>]+>/g, '') || `Page ${p.id}`,
  }));

  const canDeploy =
    !!targetSite &&
    (target !== 'existing' || (pageId !== '' && !loadingPages));

  return (
    <Modal open={open} onClose={onClose} title="Déployer le template" size="lg">
      {step === 'config' && (
        <div className="flex flex-col gap-4">
          {sites.length === 0 && (
            <ErrorBanner message="Aucun site configuré. Ajoutez un site dans la section Sites." />
          )}

          <Select
            label="Site cible"
            options={siteOptions}
            value={targetSiteId}
            onChange={(e) => setTargetSiteId(e.target.value)}
            disabled={sites.length === 0}
          />

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Destination</p>
            <div className="flex flex-col gap-2">
              {(
                [
                  { value: 'existing', label: 'Page existante', desc: 'Remplacer le contenu Elementor d\'une page existante' },
                  { value: 'new', label: 'Nouvelle page', desc: 'Créer une nouvelle page WordPress (brouillon)' },
                  { value: 'library', label: 'Bibliothèque Elementor', desc: 'Sauvegarder comme template réutilisable dans Elementor' },
                ] as const
              ).map(({ value, label, desc }) => (
                <label
                  key={value}
                  className={`flex items-start gap-3 border rounded-lg px-3 py-2.5 cursor-pointer transition-colors
                    ${target === value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                >
                  <input
                    type="radio"
                    name="target"
                    value={value}
                    checked={target === value}
                    onChange={() => setTarget(value)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{label}</p>
                    <p className="text-xs text-gray-400">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {target === 'existing' && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Page cible</label>
              {loadingPages ? (
                <div className="flex items-center gap-2 text-sm text-gray-500 py-2">
                  <Spinner size="sm" /> Chargement des pages…
                </div>
              ) : pagesError ? (
                <ErrorBanner message={pagesError} onDismiss={() => setPagesError('')} />
              ) : pageOptions.length > 0 ? (
                <Select
                  options={pageOptions}
                  value={pageId}
                  onChange={(e) => setPageId(e.target.value)}
                />
              ) : (
                <p className="text-sm text-gray-400 italic">Aucune page disponible</p>
              )}
            </div>
          )}

          {target === 'new' && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Titre de la nouvelle page</label>
              <input
                className="border border-gray-300 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                placeholder="Titre de la page"
              />
            </div>
          )}

          {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

          <div className="flex items-center justify-end gap-2 pt-1">
            {!canDeploy && target === 'existing' && !loadingPages && (
              <span className="text-xs text-gray-400">
                {pagesError ? 'Erreur de chargement' : pageId === '' ? 'Sélectionnez une page' : ''}
              </span>
            )}
            <Button variant="secondary" onClick={onClose}>Annuler</Button>
            <Button variant="primary" onClick={handleDeploy} disabled={!canDeploy} loading={loadingPages && target === 'existing'}>
              Déployer
            </Button>
          </div>
        </div>
      )}

      {(step === 'deploying' || step === 'done' || step === 'error') && (
        <div className="flex flex-col gap-3">
          <div className="bg-gray-900 rounded-lg p-4 min-h-[120px] font-mono text-xs">
            {log.map((line, i) => (
              <p
                key={i}
                className={
                  line.startsWith('✗') ? 'text-red-400' :
                  line.startsWith('⚠') ? 'text-orange-400' :
                  line.startsWith('⏳') ? 'text-yellow-400' :
                  line.startsWith('►') ? 'text-yellow-300 mt-1' :
                  line.startsWith('  ') ? 'text-cyan-300' :
                  line === '' ? 'h-2' :
                  'text-green-400'
                }
              >
                {line}
              </p>
            ))}
            {step === 'deploying' && (
              <span className="inline-block w-2 h-3 bg-green-400 animate-pulse ml-0.5" />
            )}
          </div>

          {step === 'done' && (
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700">
              ✓ Déploiement réussi !
              {resultUrl && (
                <a href={resultUrl} target="_blank" rel="noreferrer" className="ml-2 underline">
                  Voir la page ↗
                </a>
              )}
            </div>
          )}

          {step === 'error' && <ErrorBanner message={error} />}

          <div className="flex justify-end gap-2">
            {step !== 'deploying' && (
              <>
                <Button variant="secondary" onClick={reset}>Nouvelle tentative</Button>
                <Button variant="primary" onClick={onClose}>Fermer</Button>
              </>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
