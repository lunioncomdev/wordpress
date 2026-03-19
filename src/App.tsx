import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { SiteList } from './components/sites/SiteList';
import { BrowserPanel } from './components/browser/BrowserPanel';
import { TemplateEditor } from './components/editor/TemplateEditor';
import { DeployModal } from './components/deploy/DeployModal';
import { AiGenerateModal } from './components/ai/AiGenerateModal';
import { PromptConfigPage } from './components/settings/PromptConfigPage';
import { useStore } from './store';
import type { ElementorData } from './types';

type View = 'sites' | 'browser' | 'editor' | 'deploy' | 'settings';

export default function App() {
  const [view, setView] = useState<View>('sites');
  const [deployOpen, setDeployOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const { initEditor } = useStore();

  function handleEditTemplate(data: ElementorData, title: string) {
    initEditor(data, title);
  }

  function navigate(v: View) {
    setView(v);
  }

  return (
    <>
      <AppShell currentView={view} onNavigate={navigate}>
        {view === 'sites' && (
          <SiteList onSelectSite={() => navigate('browser')} />
        )}
        {view === 'browser' && (
          <BrowserPanel
            onEditTemplate={handleEditTemplate}
            onNavigateEditor={() => navigate('editor')}
          />
        )}
        {view === 'editor' && (
          <TemplateEditor
            onDeploy={() => setDeployOpen(true)}
            onAiGenerate={() => setAiOpen(true)}
          />
        )}
        {view === 'settings' && <PromptConfigPage />}
      </AppShell>

      <DeployModal open={deployOpen} onClose={() => setDeployOpen(false)} />
      <AiGenerateModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onGenerated={(data, title) => {
          initEditor(data, title);
          navigate('editor');
        }}
      />
    </>
  );
}
