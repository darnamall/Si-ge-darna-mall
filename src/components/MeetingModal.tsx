import React, { useState } from 'react';
import { Check, MessageSquarePlus, Play, Square, Users, Video, X } from 'lucide-react';
import { MEETING_TOPICS } from '../data/hqData';
import { AgentData, MeetingSession } from '../types/hq';

interface MeetingModalProps {
  open: boolean;
  agents: AgentData[];
  meeting: MeetingSession;
  onClose: () => void;
  onStartMeeting: (title: string, topic: string, agenda: string[], participantIds: string[]) => void;
  onEndMeeting: () => void;
  onAddMeetingNote: (note: string) => void;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({
  open,
  agents,
  meeting,
  onClose,
  onStartMeeting,
  onEndMeeting,
  onAddMeetingNote,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState(MEETING_TOPICS[0].id);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    agents.map((a) => a.id)
  );
  const [noteInput, setNoteInput] = useState('');

  if (!open) return null;

  const chosenTemplate =
    MEETING_TOPICS.find((t) => t.id === selectedTopicId) || MEETING_TOPICS[0];

  const toggleParticipant = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLaunch = () => {
    const participants = selectedIds.length > 0 ? selectedIds : agents.map((a) => a.id);
    onStartMeeting(
      chosenTemplate.title,
      chosenTemplate.topic,
      chosenTemplate.agenda,
      participants
    );
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddMeetingNote(trimmed);
    setNoteInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Grande Salle de Réunion"
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-lg border border-[#D4AF37]/40 bg-[#051B14] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <h2 className="text-base font-bold text-[#F5F2EB]">
                Grande Salle de Réunion — Conseil HQ
              </h2>
              <p className="text-xs text-[#D1FAE5]/70">
                {meeting.active
                  ? `Session active depuis ${meeting.startedAt} · ${meeting.participantIds.length} agents convoqués`
                  : 'Convoquez les agents IA en 3D autour de la table de conférence'}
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto hq-scroll p-5 space-y-5">
          {!meeting.active ? (
            <>
              <div>
                <h3 className="text-xs font-semibold text-[#D4AF37] mb-2">
                  1. Choisir l’ordre du jour
                </h3>
                <div className="space-y-2">
                  {MEETING_TOPICS.map((t) => {
                    const active = selectedTopicId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTopicId(t.id)}
                        className={`w-full rounded border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D4AF37] bg-[#0B3529]'
                            : 'border-[#D4AF37]/20 bg-[#08261D] hover:border-[#D4AF37]/45'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#F5F2EB]">
                          {t.title}
                        </div>
                        <div className="mt-1 text-[11px] text-[#D1FAE5]/75">
                          {t.topic}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-[#D4AF37] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>2. Participants convoqués ({selectedIds.length}/9)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIds(
                        selectedIds.length === agents.length
                          ? []
                          : agents.map((a) => a.id)
                      )
                    }
                    className="text-[11px] font-medium text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    {selectedIds.length === agents.length
                      ? 'Tout désélectionner'
                      : 'Convoquer les 9 agents'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {agents.map((ag) => {
                    const checked = selectedIds.includes(ag.id);
                    return (
                      <button
                        key={ag.id}
                        type="button"
                        onClick={() => toggleParticipant(ag.id)}
                        className={`flex items-center justify-between rounded border px-3 py-2 text-xs transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#D4AF37]/70 bg-[#0B3529] text-[#F5F2EB]'
                            : 'border-[#D4AF37]/15 bg-[#08261D] text-[#D1FAE5]/60'
                        }`}
                      >
                        <span className="truncate">
                          {ag.name} · {ag.shortRole}
                        </span>
                        {checked && <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded border border-[#D4AF37]/30 bg-[#08261D] p-4">
                <div className="text-sm font-bold text-[#D4AF37]">
                  {meeting.title}
                </div>
                <p className="mt-1 text-xs text-[#D1FAE5]/85">{meeting.topic}</p>
                <div className="mt-3 space-y-1.5 border-t border-[#D4AF37]/15 pt-3">
                  <div className="text-[11px] font-semibold text-[#D4AF37]">
                    Points à l’ordre du jour
                  </div>
                  {meeting.agendaItems.map((item, idx) => (
                    <div key={item} className="text-xs text-[#F5F2EB]">
                      {idx + 1}. {item}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#D4AF37] mb-2">
                  Présence en salle de réunion 3D
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {agents
                    .filter((a) => meeting.participantIds.includes(a.id))
                    .map((a) => (
                      <div
                        key={a.id}
                        className="rounded border border-[#D4AF37]/20 bg-[#08261D] px-2.5 py-2 text-xs"
                      >
                        <div className="font-medium text-[#F5F2EB] truncate">
                          {a.name}
                        </div>
                        <div className="text-[10px] text-[#10B981]">
                          {a.behavior === 'in_meeting'
                            ? 'Installé à la table'
                            : 'En chemin...'}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#D4AF37] mb-2">
                  Décisions & compte-rendu en direct
                </h3>
                <div className="space-y-1.5 mb-3">
                  {meeting.notes.map((n, i) => (
                    <div
                      key={`${i}-${n}`}
                      className="rounded border border-[#D4AF37]/15 bg-[#08261D] px-3 py-2 text-xs text-[#D1FAE5]/90"
                    >
                      {n}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmitNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Consigner une directive ou décision..."
                    className="flex-1 rounded border border-[#D4AF37]/25 bg-[#041510] px-3 py-2 text-xs text-[#F5F2EB] placeholder:text-[#D1FAE5]/40 focus:border-[#D4AF37] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded bg-[#0B3529] border border-[#D4AF37]/40 px-3 py-2 text-xs font-semibold text-[#D4AF37] hover:bg-[#114A39] transition-colors cursor-pointer"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span>Noter</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#D4AF37]/20 px-5 py-3.5 bg-[#041510]">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#D4AF37]/25 px-4 py-2 text-xs font-medium text-[#D1FAE5] hover:bg-[#08291F] transition-colors cursor-pointer"
          >
            Fermer
          </button>

          {!meeting.active ? (
            <button
              type="button"
              onClick={handleLaunch}
              className="flex items-center gap-1.5 rounded bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#051410] hover:bg-[#E5C158] transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Démarrer la réunion en 3D</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onEndMeeting}
              className="flex items-center gap-1.5 rounded bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#051410] hover:bg-[#E5C158] transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Clôturer et renvoyer aux bureaux</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
