import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface JsonPreviewModalProps {
  open: boolean;
  onClose: () => void;
  json: string;
}

export function JsonPreviewModal({ open, onClose, json }: JsonPreviewModalProps) {
  function copy() {
    navigator.clipboard.writeText(json);
  }

  return (
    <Modal open={open} onClose={onClose} title="Aperçu JSON Elementor" size="2xl">
      <div className="flex justify-end mb-2">
        <Button size="sm" variant="ghost" onClick={copy}>Copier</Button>
      </div>
      <pre className="bg-gray-900 text-green-400 text-xs rounded-lg p-4 overflow-auto max-h-[60vh] font-mono leading-relaxed">
        {json}
      </pre>
    </Modal>
  );
}
