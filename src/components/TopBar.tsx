import React from 'react';
import { CheckSquare, FileText, Users, Video } from 'lucide-react';

interface TopBarProps {
  activeAgentsCount: number;
  pendingApprovalsCount: number;
  meetingActive: boolean;
  onOpenAgentsDirectory: () => void;
  onOpenApprovals: () => void;
  onOpenReports: () => void;
  onOpenMeeting: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeAgentsCount,
  pendingApprovalsCount,
  meetingActive,
  onOpenAgentsDirectory,
  onOpenApprovals,
  onOpenReports,
  onOpenMeeting,
}) => {
  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6">
      <div className="pointer-events-auto flex w-full items-center justify-between gap-4 rounded-lg border border-[#D4AF37]/30 bg-[#051B14]/95 px-4 py-2.5 shadow-xl">
        {/* Zone 1: Single-line luxury brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#D4AF37] whitespace-nowrap">
            DARNA MALL HQ
          </span>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#D1FAE5]/85">
          <button
            type="button"
            onClick={onOpenAgentsDirectory}
            className="flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Équipe ({activeAgentsCount}/9)</span>
          </button>

          <button
            type="button"
            onClick={onOpenReports}
            className="flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Rapports</span>
          </button>

          <button
            type="button"
            onClick={onOpenApprovals}
            className="flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Approbations ({pendingApprovalsCount})</span>
          </button>
        </nav>

        {/* Zone 3: Primary action + compact mobile actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAgentsDirectory}
            aria-label="Liste des 9 agents"
            className="md:hidden flex items-center justify-center rounded border border-[#D4AF37]/30 bg-[#08291F] p-2 text-[#D4AF37] hover:bg-[#0D3B2E] transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenApprovals}
            aria-label="Approbations"
            className="md:hidden flex items-center gap-1 rounded border border-[#D4AF37]/30 bg-[#08291F] px-2.5 py-2 text-xs font-medium text-[#F5F2EB] hover:bg-[#0D3B2E] transition-colors cursor-pointer tabular-nums"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{pendingApprovalsCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenMeeting}
            className={`flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              meetingActive
                ? 'bg-[#D4AF37] text-[#051410] hover:bg-[#E5C158]'
                : 'border border-[#D4AF37]/50 bg-[#0A3327] text-[#F5F2EB] hover:bg-[#114A39]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>{meetingActive ? 'Réunion en cours' : 'Salle de réunion'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
