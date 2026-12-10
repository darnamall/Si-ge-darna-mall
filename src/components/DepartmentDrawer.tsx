import React from 'react';
import { ArrowRight, Building2, FileText, Users, Video, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/hqData';
import { AgentData, DepartmentId, HQReport } from '../types/hq';

interface DepartmentDrawerProps {
  departmentId: DepartmentId | null;
  agents: AgentData[];
  reports: HQReport[];
  onClose: () => void;
  onSelectAgent: (agentId: string) => void;
  onFocusCamera: (deptId: DepartmentId) => void;
  onOpenMeetingModal: () => void;
}

export const DepartmentDrawer: React.FC<DepartmentDrawerProps> = ({
  departmentId,
  agents,
  reports,
  onClose,
  onSelectAgent,
  onFocusCamera,
  onOpenMeetingModal,
}) => {
  if (!departmentId) return null;
  const dept = DEPARTMENTS[departmentId];
  const deptAgents = agents.filter(
    (a) => a.homeDepartment === departmentId || a.currentDepartment === departmentId
  );
  const deptReports = reports.filter((r) => r.department === departmentId);

  return (
    <aside
      aria-label={`Département ${dept.name}`}
      className="fixed top-16 left-3 bottom-20 sm:top-20 sm:left-5 sm:bottom-24 z-40 w-[min(410px,calc(100vw-24px))] flex flex-col rounded-lg border border-[#D4AF37]/35 bg-[#051B14]/97 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#D4AF37]/20 px-5 py-4">
        <div className="min-w-0">
          <div className="text-xs text-[#D4AF37] font-medium flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>{dept.subtitle}</span>
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-[#F5F2EB] truncate">
            {dept.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le département"
          className="rounded border border-[#D4AF37]/25 p-1.5 text-[#D1FAE5] hover:bg-[#0D3B2E] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto hq-scroll px-5 py-4 space-y-5">
        <p className="text-xs text-[#D1FAE5]/85 leading-relaxed">{dept.description}</p>

        {/* Department KPIs */}
        <div className="grid grid-cols-3 gap-2">
          {dept.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded border border-[#D4AF37]/20 bg-[#08261D] p-2.5"
            >
              <div className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-[11px] text-[#D1FAE5]/70 leading-tight">
                {kpi.label}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onFocusCamera(departmentId)}
            className="flex-1 rounded border border-[#D4AF37]/40 bg-[#0B3529] px-3 py-2 text-xs font-semibold text-[#F5F2EB] hover:bg-[#114A39] transition-colors cursor-pointer"
          >
            Centrer la caméra 3D
          </button>

          {departmentId === 'meeting' && (
            <button
              type="button"
              onClick={onOpenMeetingModal}
              className="flex-1 flex items-center justify-center gap-1.5 rounded bg-[#D4AF37] px-3 py-2 text-xs font-semibold text-[#051410] hover:bg-[#E5C158] transition-colors cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Gérer la réunion</span>
            </button>
          )}
        </div>

        {/* Agents in or assigned to this department */}
        <div>
          <h3 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5 mb-2.5">
            <Users className="w-3.5 h-3.5" />
            <span>Agents associés ({deptAgents.length})</span>
          </h3>

          {deptAgents.length === 0 ? (
            <div className="rounded border border-[#D4AF37]/15 bg-[#08261D] p-3 text-xs text-[#D1FAE5]/65">
              Aucun agent présent dans cet espace pour le moment.
            </div>
          ) : (
            <div className="space-y-2">
              {deptAgents.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => onSelectAgent(ag.id)}
                  className="w-full flex items-center justify-between gap-3 rounded border border-[#D4AF37]/20 bg-[#08261D] p-3 text-left hover:border-[#D4AF37] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F5F2EB] truncate">
                      {ag.name}
                    </div>
                    <div className="text-[11px] text-[#D1FAE5]/70 truncate">
                      {ag.role} ·{' '}
                      {ag.currentDepartment === departmentId
                        ? 'Présent ici'
                        : `Dans ${DEPARTMENTS[ag.currentDepartment].name}`}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#D4AF37] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Department Reports */}
        {deptReports.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5 mb-2.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Rapports du département</span>
            </h3>
            <div className="space-y-2.5">
              {deptReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded border border-[#D4AF37]/20 bg-[#08261D] p-3"
                >
                  <div className="text-xs font-semibold text-[#F5F2EB]">
                    {rep.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#D4AF37]">
                    {rep.authorName} · {rep.createdAt}
                  </div>
                  <p className="mt-1.5 text-xs text-[#D1FAE5]/80 leading-relaxed">
                    {rep.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
