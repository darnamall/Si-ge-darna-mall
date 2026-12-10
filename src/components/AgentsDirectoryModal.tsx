import React from 'react';
import { ArrowRight, MapPin, Users, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/hqData';
import { AgentData } from '../types/hq';

interface AgentsDirectoryModalProps {
  open: boolean;
  agents: AgentData[];
  onClose: () => void;
  onSelectAgent: (agentId: string) => void;
}

const BEHAVIOR_TEXT: Record<AgentData['behavior'], string> = {
  working: 'Au bureau',
  walking: 'En trajet',
  in_meeting: 'En réunion',
  visiting: 'En visite',
};

export const AgentsDirectoryModal: React.FC<AgentsDirectoryModalProps> = ({
  open,
  agents,
  onClose,
  onSelectAgent,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Annuaire des 9 Agents IA"
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-[#D4AF37]/40 bg-[#051B14] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h2 className="text-base font-bold text-[#F5F2EB]">
                Équipe DARNA MALL HQ (9 Agents IA)
              </h2>
              <p className="text-xs text-[#D1FAE5]/70">
                Cliquez sur un collaborateur pour zoomer sur lui en 3D et ouvrir sa fiche
              </p>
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

        <div className="flex-1 overflow-y-auto hq-scroll p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {agents.map((ag) => (
            <button
              key={ag.id}
              type="button"
              onClick={() => {
                onSelectAgent(ag.id);
                onClose();
              }}
              className="flex items-center justify-between gap-3 rounded border border-[#D4AF37]/25 bg-[#08261D] p-3.5 text-left hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-bold text-[#F5F2EB] truncate">
                  {ag.name}
                </div>
                <div className="text-xs text-[#D4AF37] truncate">{ag.role}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#D1FAE5]/75">
                  <MapPin className="w-3 h-3 text-[#10B981] shrink-0" />
                  <span className="truncate">
                    {DEPARTMENTS[ag.currentDepartment].name} · {BEHAVIOR_TEXT[ag.behavior]}
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#D4AF37] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
