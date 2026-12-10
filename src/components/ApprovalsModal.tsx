import React, { useState } from 'react';
import { Check, CheckSquare, FileText, X, XCircle } from 'lucide-react';
import { DEPARTMENTS } from '../data/hqData';
import { HQApproval, HQReport } from '../types/hq';

interface ApprovalsModalProps {
  open: boolean;
  initialTab: 'approvals' | 'reports';
  approvals: HQApproval[];
  reports: HQReport[];
  onClose: () => void;
  onDecision: (approvalId: string, decision: 'approved' | 'rejected') => void;
}

export const ApprovalsModal: React.FC<ApprovalsModalProps> = ({
  open,
  initialTab,
  approvals,
  reports,
  onClose,
  onDecision,
}) => {
  const [tab, setTab] = useState<'approvals' | 'reports'>(initialTab);

  // Sync tab when opened specifically for reports or approvals
  React.useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Approbations et Rapports DARNA MALL HQ"
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-[#D4AF37]/40 bg-[#051B14] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded border border-[#D4AF37]/25 bg-[#04140F] p-1">
              <button
                type="button"
                onClick={() => setTab('approvals')}
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === 'approvals'
                    ? 'bg-[#D4AF37] text-[#051410]'
                    : 'text-[#D1FAE5]/80 hover:text-[#F5F2EB]'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Approbations ({pendingCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('reports')}
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === 'reports'
                    ? 'bg-[#D4AF37] text-[#051410]'
                    : 'text-[#D1FAE5]/80 hover:text-[#F5F2EB]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Rapports ({reports.length})</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded border border-[#D4AF37]/25 p-1.5 text-[#D1FAE5] hover:bg-[#0D3B2E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto hq-scroll p-5 space-y-3">
          {tab === 'approvals' ? (
            approvals.map((app) => (
              <div
                key={app.id}
                className="rounded border border-[#D4AF37]/25 bg-[#08261D] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#D4AF37] font-medium">
                      {DEPARTMENTS[app.department].name} · {app.requestedByName} · {app.createdAt}
                    </div>
                    <h3 className="mt-0.5 text-sm font-bold text-[#F5F2EB]">
                      {app.title}
                    </h3>
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      app.status === 'approved'
                        ? 'text-[#10B981]'
                        : app.status === 'rejected'
                        ? 'text-rose-400'
                        : 'text-[#D4AF37]'
                    }`}
                  >
                    {app.status === 'approved'
                      ? 'Approuvée'
                      : app.status === 'rejected'
                      ? 'Refusée'
                      : 'En attente DG'}
                  </span>
                </div>

                <p className="text-xs text-[#D1FAE5]/85 leading-relaxed">
                  {app.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/15 pt-3 text-xs">
                  <div className="text-[#D1FAE5]/75">
                    Impact : <span className="font-semibold text-[#F5F2EB]">{app.impact}</span>{' '}
                    · <span className="font-mono-tabular text-[#D4AF37]">{app.budgetOrMetric}</span>
                  </div>

                  {app.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDecision(app.id, 'rejected')}
                        className="flex items-center gap-1 rounded border border-rose-400/40 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-950/50 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Refuser</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDecision(app.id, 'approved')}
                        className="flex items-center gap-1 rounded bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-[#04140F] hover:bg-[#34D399] transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approuver</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded border border-[#D4AF37]/25 bg-[#08261D] p-4 space-y-3"
              >
                <div>
                  <div className="text-[11px] text-[#D4AF37] font-medium">
                    {DEPARTMENTS[rep.department].name} · {rep.authorName} · {rep.createdAt}
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold text-[#F5F2EB]">
                    {rep.title}
                  </h3>
                </div>

                <p className="text-xs text-[#D1FAE5]/85 leading-relaxed">
                  {rep.summary}
                </p>

                <div className="grid grid-cols-3 gap-2 border-t border-[#D4AF37]/15 pt-3">
                  {rep.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                        {m.value}
                      </div>
                      <div className="text-[11px] text-[#D1FAE5]/70">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
