import React, { useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  MapPin,
  Navigation,
  Plus,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/hqData';
import { AgentData, DepartmentId, HQReport } from '../types/hq';

interface AgentDrawerProps {
  agent: AgentData | null;
  reports: HQReport[];
  isFollowing: boolean;
  onClose: () => void;
  onToggleFollow: (agentId: string) => void;
  onMoveAgent: (agentId: string, targetDept: DepartmentId) => void;
  onCompleteTask: (agentId: string, taskId: string) => void;
  onAssignTask: (agentId: string, title: string) => void;
}

const BEHAVIOR_LABELS: Record<AgentData['behavior'], string> = {
  working: 'En poste à son bureau',
  walking: 'En déplacement dans le HQ',
  in_meeting: 'En salle de réunion',
  visiting: 'En collaboration inter-pôles',
};

const MOVE_DESTINATIONS: { id: DepartmentId; label: string }[] = [
  { id: 'marketing', label: 'Marketing' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'support', label: 'Support' },
  { id: 'operations', label: 'Opérations' },
  { id: 'ceo', label: 'Bureau du DG' },
  { id: 'reception', label: 'Réception' },
  { id: 'meeting', label: 'Salle de Réunion' },
];

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  agent,
  reports,
  isFollowing,
  onClose,
  onToggleFollow,
  onMoveAgent,
  onCompleteTask,
  onAssignTask,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!agent) return null;

  const agentReports = reports.filter((r) => r.authorId === agent.id);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAssignTask(agent.id, trimmed);
    setNewTaskTitle('');
  };

  return (
    <aside
      aria-label={`Fiche de ${agent.name}`}
      className="fixed top-16 right-3 bottom-20 sm:top-20 sm:right-5 sm:bottom-24 z-40 w-[min(410px,calc(100vw-24px))] flex flex-col rounded-lg border border-[#D4AF37]/35 bg-[#051B14]/97 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#D4AF37]/20 px-5 py-4">
        <div className="min-w-0">
          <div className="text-xs text-[#D4AF37] font-medium">
            {agent.deskLabel} · {DEPARTMENTS[agent.homeDepartment].name}
          </div>
          <h2 className="mt-0.5 text-lg font-bold text-[#F5F2EB] truncate">
            {agent.name}
          </h2>
          <p className="text-xs text-[#D1FAE5]/75">{agent.role}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche"
          className="rounded border border-[#D4AF37]/25 p-1.5 text-[#D1FAE5] hover:bg-[#0D3B2E] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto hq-scroll px-5 py-4 space-y-5">
        {/* Live State & Follow Camera */}
        <div className="rounded border border-[#D4AF37]/20 bg-[#08261D] p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#D1FAE5]/70">Statut actuel</span>
            <span className="font-semibold text-[#D4AF37]">
              {BEHAVIOR_LABELS[agent.behavior]}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#D1FAE5]/70">Localisation</span>
            <span className="font-medium text-[#F5F2EB] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
              {DEPARTMENTS[agent.currentDepartment].name}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#D1FAE5]/70">Productivité</span>
            <span className="font-mono-tabular font-semibold text-[#10B981]">
              {agent.efficiency} %
            </span>
          </div>
          <p className="border-t border-[#D4AF37]/15 pt-2.5 text-xs text-[#D1FAE5]/85 leading-relaxed">
            {agent.currentActivityText}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleFollow(agent.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isFollowing
                  ? 'bg-[#D4AF37] text-[#051410]'
                  : 'border border-[#D4AF37]/40 bg-[#0B3529] text-[#F5F2EB] hover:bg-[#114A39]'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{isFollowing ? 'Caméra verrouillée' : 'Suivre en 3D'}</span>
            </button>
            <button
              type="button"
              onClick={() => onMoveAgent(agent.id, agent.homeDepartment)}
              className="rounded border border-[#D4AF37]/30 bg-[#08291F] px-3 py-2 text-xs font-medium text-[#D1FAE5] hover:bg-[#0E3F30] transition-colors cursor-pointer"
            >
              Retour bureau
            </button>
          </div>
        </div>

        {/* Send Agent to Another Department */}
        <div>
          <h3 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5 mb-2.5">
            <Navigation className="w-3.5 h-3.5" />
            <span>Déplacer l’agent dans le siège</span>
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {MOVE_DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => onMoveAgent(agent.id, dest.id)}
                className={`px-2.5 py-2 rounded border text-xs font-medium text-left transition-colors cursor-pointer ${
                  agent.currentDepartment === dest.id
                    ? 'border-[#D4AF37] bg-[#0D3B2E] text-[#D4AF37]'
                    : 'border-[#D4AF37]/20 bg-[#08261D] text-[#D1FAE5]/85 hover:border-[#D4AF37]/50'
                }`}
              >
                {dest.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tasks List + Quick Assign */}
        <div>
          <h3 className="text-xs font-semibold text-[#D4AF37] mb-2.5">
            Tâches assignées ({agent.tasks.length})
          </h3>
          <div className="space-y-2.5">
            {agent.tasks.map((task) => (
              <div
                key={task.id}
                className="rounded border border-[#D4AF37]/20 bg-[#08261D] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-medium text-[#F5F2EB]">
                    {task.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteTask(agent.id, task.id)}
                    title={
                      task.status === 'termine'
                        ? 'Tâche terminée'
                        : 'Marquer comme terminée'
                    }
                    className={`shrink-0 cursor-pointer ${
                      task.status === 'termine'
                        ? 'text-[#10B981]'
                        : 'text-[#D1FAE5]/40 hover:text-[#10B981]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#D1FAE5]/65">
                  <span>
                    Priorité {task.priority} · {task.dueLabel}
                  </span>
                  <span className="font-mono-tabular text-[#D4AF37]">
                    {task.progress} %
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded bg-[#04140F] overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddTask} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Assigner une nouvelle tâche..."
              className="flex-1 rounded border border-[#D4AF37]/25 bg-[#041510] px-3 py-1.5 text-xs text-[#F5F2EB] placeholder:text-[#D1FAE5]/40 focus:border-[#D4AF37] focus:outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#051410] hover:bg-[#E5C158] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </button>
          </form>
        </div>

        {/* Recent Activities */}
        <div>
          <h3 className="text-xs font-semibold text-[#D4AF37] mb-2">
            Activité récente
          </h3>
          <div className="space-y-2 border-t border-[#D4AF37]/15 pt-2">
            {agent.activities.map((act) => (
              <div key={act.id} className="flex gap-2.5 text-xs">
                <span className="font-mono-tabular text-[#D4AF37] shrink-0">
                  {act.time}
                </span>
                <span className="text-[#D1FAE5]/85">{act.action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Agent Reports if any */}
        {agentReports.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-[#D4AF37] mb-2">
              Rapports produits
            </h3>
            <div className="space-y-2">
              {agentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded border border-[#D4AF37]/20 bg-[#08261D] p-3 text-xs"
                >
                  <div className="font-semibold text-[#F5F2EB]">{rep.title}</div>
                  <div className="mt-1 text-[#D1FAE5]/70">{rep.summary}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
