import React, { useState, useEffect } from 'react';
import { Button, Modal } from 'glisse';
import { Terminal, CheckCircle2, RefreshCw } from 'lucide-react';

interface McpInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const McpInspectorModal: React.FC<McpInspectorModalProps> = ({ isOpen, onClose }) => {
  const [mcpData, setMcpData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchMcpData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mcp');
      const data = await res.json();
      setMcpData(data.mcpData);
      setStatusMsg(data.status);
    } catch {
      setStatusMsg('Failed to connect to MCP endpoint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMcpData();
    }
  }, [isOpen]);

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="MCP Endpoint Inspector"
      size="md"
      style={{ '--lg-modal-width': '620px' } as React.CSSProperties}
      footer={
        <Button variant="filled" tint="#E05336" onClick={onClose}>
          Close Inspector
        </Button>
      }
    >
      <div className="text-[#F1EDE4]">
        <div className="flex items-center gap-2 text-[#C4C0B6] font-semibold text-xs uppercase tracking-widest mb-2">
          <Terminal className="w-4 h-4" />
          MotionSites MCP Integration
        </div>
        <p className="text-xs text-[#C4C0B6] mb-5 font-mono-tabular">
          https://studio.motionsites.ai/api/mcp
        </p>

        <div className="flex items-center justify-between mb-4 p-3 rounded-sm border border-[#F1EDE4]/15">
          <span className="text-xs font-medium text-[#F1EDE4] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#F1EDE4]" />
            {statusMsg || 'Connected'}
          </span>
          <Button
            variant="glass"
            size="sm"
            loading={loading}
            onClick={fetchMcpData}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>

        <div className="surface-concrete border border-[#F1EDE4]/15 p-4 rounded-sm font-mono-tabular text-xs text-[#C4C0B6] overflow-x-auto max-h-64">
          <pre>{JSON.stringify(mcpData, null, 2)}</pre>
        </div>
      </div>
    </Modal>
  );
};
