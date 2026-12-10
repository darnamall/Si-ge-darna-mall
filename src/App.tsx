/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AgentDrawer } from './components/AgentDrawer';
import { AgentsDirectoryModal } from './components/AgentsDirectoryModal';
import { ApprovalsModal } from './components/ApprovalsModal';
import { BottomDock } from './components/BottomDock';
import { DepartmentDrawer } from './components/DepartmentDrawer';
import { MeetingModal } from './components/MeetingModal';
import { TopBar } from './components/TopBar';
import {
  DEPARTMENTS,
  INITIAL_AGENTS,
  INITIAL_APPROVALS,
  INITIAL_REPORTS,
} from './data/hqData';
import { AgentMoveCommand, CameraRequest, HQ3D } from './three/HQ3D';
import {
  AgentBehaviorState,
  AgentData,
  CameraPreset,
  DepartmentId,
  HQApproval,
  HQReport,
  MeetingSession,
} from './types/hq';

export default function App() {
  const [agents, setAgents] = useState<AgentData[]>(INITIAL_AGENTS);
  const [approvals, setApprovals] = useState<HQApproval[]>(INITIAL_APPROVALS);
  const [reports] = useState<HQReport[]>(INITIAL_REPORTS);

  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] =
    useState<DepartmentId | null>(null);
  const [followedAgentId, setFollowedAgentId] = useState<string | null>(null);

  const [activePresetId, setActivePresetId] = useState<string>('overview');
  const [cameraRequest, setCameraRequest] = useState<CameraRequest | null>(null);
  const [moveCommand, setMoveCommand] = useState<AgentMoveCommand | null>(null);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState<1 | 2>(1);

  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [meetingModalOpen, setMeetingModalOpen] = useState(false);
  const [approvalsModalState, setApprovalsModalState] = useState<{
    open: boolean;
    tab: 'approvals' | 'reports';
  }>({ open: false, tab: 'approvals' });

  const [meeting, setMeeting] = useState<MeetingSession>({
    active: false,
    title: '',
    topic: '',
    participantIds: [],
    startedAt: '',
    agendaItems: [],
    notes: [],
  });

  // Escape key closes open panels cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedAgentId(null);
        setSelectedDepartmentId(null);
        setMeetingModalOpen(false);
        setDirectoryOpen(false);
        setApprovalsModalState((prev) => ({ ...prev, open: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const flyToDepartment = useCallback((deptId: DepartmentId) => {
    const dept = DEPARTMENTS[deptId];
    setFollowedAgentId(null);
    setActivePresetId(deptId);
    setCameraRequest({
      position: dept.cameraPos,
      target: dept.cameraTarget,
      nonce: Date.now() + Math.random(),
    });
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setFollowedAgentId(null);
    setActivePresetId(preset.id);
    setCameraRequest({
      position: preset.position,
      target: preset.target,
      nonce: Date.now() + Math.random(),
    });
    if (preset.departmentId) {
      setSelectedDepartmentId(preset.departmentId);
    } else {
      setSelectedDepartmentId(null);
    }
  }, []);

  const handleSelectAgent = useCallback((agentId: string) => {
    setSelectedAgentId(agentId);
    setFollowedAgentId(agentId);
  }, []);

  const handleSelectDepartment = useCallback(
    (deptId: DepartmentId) => {
      setSelectedDepartmentId(deptId);
      flyToDepartment(deptId);
      if (deptId === 'meeting') {
        setMeetingModalOpen(true);
      }
    },
    [flyToDepartment]
  );

  const handleAgentStatusUpdate = useCallback(
    (
      agentId: string,
      behavior: AgentBehaviorState,
      currentDepartment: DepartmentId,
      activityText?: string
    ) => {
      setAgents((prev) =>
        prev.map((a) => {
          if (a.id !== agentId) return a;
          const changedDept = a.currentDepartment !== currentDepartment;
          const nowStr = new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          });
          return {
            ...a,
            behavior,
            currentDepartment,
            currentActivityText: activityText ?? a.currentActivityText,
            activities:
              changedDept && activityText
                ? [
                    {
                      id: `act-${Date.now()}-${Math.random()}`,
                      time: nowStr,
                      action: activityText,
                      department: currentDepartment,
                    },
                    ...a.activities.slice(0, 7),
                  ]
                : a.activities,
          };
        })
      );
    },
    []
  );

  const handleMoveAgent = useCallback(
    (agentId: string, targetDepartment: DepartmentId) => {
      setMoveCommand({
        agentId,
        targetDepartment,
        nonce: Date.now() + Math.random(),
      });
    },
    []
  );

  const handleToggleFollow = useCallback((agentId: string) => {
    setFollowedAgentId((prev) => (prev === agentId ? null : agentId));
  }, []);

  const handleCompleteTask = useCallback((agentId: string, taskId: string) => {
    setAgents((prev) =>
      prev.map((ag) => {
        if (ag.id !== agentId) return ag;
        return {
          ...ag,
          tasks: ag.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: t.status === 'termine' ? 'en_cours' : 'termine',
                  progress: t.status === 'termine' ? 60 : 100,
                }
              : t
          ),
        };
      })
    );
  }, []);

  const handleAssignTask = useCallback((agentId: string, title: string) => {
    setAgents((prev) =>
      prev.map((ag) => {
        if (ag.id !== agentId) return ag;
        return {
          ...ag,
          tasks: [
            {
              id: `task-${Date.now()}`,
              title,
              priority: 'haute',
              status: 'en_cours',
              progress: 10,
              dueLabel: 'Aujourd’hui',
            },
            ...ag.tasks,
          ],
        };
      })
    );
  }, []);

  const handleStartMeeting = useCallback(
    (
      title: string,
      topic: string,
      agendaItems: string[],
      participantIds: string[]
    ) => {
      const nowStr = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setMeeting({
        active: true,
        title,
        topic,
        participantIds,
        startedAt: nowStr,
        agendaItems,
        notes: [
          `${nowStr} · Ouverture de la séance : ${participantIds.length} agents convoqués en salle de réunion.`,
        ],
      });
      setMeetingModalOpen(false);
      flyToDepartment('meeting');
    },
    [flyToDepartment]
  );

  const handleEndMeeting = useCallback(() => {
    setMeeting((prev) => ({
      ...prev,
      active: false,
    }));
    setMeetingModalOpen(false);
  }, []);

  const handleAddMeetingNote = useCallback((note: string) => {
    const nowStr = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMeeting((prev) => ({
      ...prev,
      notes: [...prev.notes, `${nowStr} · ${note}`],
    }));
  }, []);

  const handleApprovalDecision = useCallback(
    (approvalId: string, decision: 'approved' | 'rejected') => {
      setApprovals((prev) =>
        prev.map((a) => (a.id === approvalId ? { ...a, status: decision } : a))
      );
    },
    []
  );

  const selectedAgent = agents.find((a) => a.id === selectedAgentId) || null;
  const followedAgent = agents.find((a) => a.id === followedAgentId) || null;
  const pendingApprovalsCount = approvals.filter(
    (a) => a.status === 'pending'
  ).length;

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#051410]">
      {/* Full-viewport 3D Virtual HQ Scene */}
      <HQ3D
        agents={agents}
        selectedAgentId={selectedAgentId}
        selectedDepartmentId={selectedDepartmentId}
        followedAgentId={followedAgentId}
        cameraRequest={cameraRequest}
        moveCommand={moveCommand}
        meetingActive={meeting.active}
        meetingParticipantIds={meeting.participantIds}
        simulationRunning={simulationRunning}
        simulationSpeed={simulationSpeed}
        onSelectAgent={handleSelectAgent}
        onSelectDepartment={handleSelectDepartment}
        onAgentStatusUpdate={handleAgentStatusUpdate}
        onClearFollow={() => setFollowedAgentId(null)}
      />

      {/* Minimal Top HUD */}
      <TopBar
        activeAgentsCount={agents.length}
        pendingApprovalsCount={pendingApprovalsCount}
        meetingActive={meeting.active}
        onOpenAgentsDirectory={() => setDirectoryOpen(true)}
        onOpenApprovals={() =>
          setApprovalsModalState({ open: true, tab: 'approvals' })
        }
        onOpenReports={() =>
          setApprovalsModalState({ open: true, tab: 'reports' })
        }
        onOpenMeeting={() => setMeetingModalOpen(true)}
      />

      {/* Unified Collapsible Bottom Camera & Simulation Dock */}
      <BottomDock
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        simulationRunning={simulationRunning}
        onToggleSimulation={() => setSimulationRunning((r) => !r)}
        simulationSpeed={simulationSpeed}
        onToggleSpeed={() => setSimulationSpeed((s) => (s === 1 ? 2 : 1))}
        followedAgentName={followedAgent ? followedAgent.name : null}
        onClearFollow={() => setFollowedAgentId(null)}
      />

      {/* Left Drawer: Department Inspection */}
      <DepartmentDrawer
        departmentId={selectedDepartmentId}
        agents={agents}
        reports={reports}
        onClose={() => setSelectedDepartmentId(null)}
        onSelectAgent={handleSelectAgent}
        onFocusCamera={flyToDepartment}
        onOpenMeetingModal={() => setMeetingModalOpen(true)}
      />

      {/* Right Drawer: 3D Agent Dossier */}
      <AgentDrawer
        agent={selectedAgent}
        reports={reports}
        isFollowing={followedAgentId === selectedAgent?.id}
        onClose={() => {
          setSelectedAgentId(null);
          setFollowedAgentId(null);
        }}
        onToggleFollow={handleToggleFollow}
        onMoveAgent={handleMoveAgent}
        onCompleteTask={handleCompleteTask}
        onAssignTask={handleAssignTask}
      />

      {/* Modals */}
      <AgentsDirectoryModal
        open={directoryOpen}
        agents={agents}
        onClose={() => setDirectoryOpen(false)}
        onSelectAgent={handleSelectAgent}
      />

      <MeetingModal
        open={meetingModalOpen}
        agents={agents}
        meeting={meeting}
        onClose={() => setMeetingModalOpen(false)}
        onStartMeeting={handleStartMeeting}
        onEndMeeting={handleEndMeeting}
        onAddMeetingNote={handleAddMeetingNote}
      />

      <ApprovalsModal
        open={approvalsModalState.open}
        initialTab={approvalsModalState.tab}
        approvals={approvals}
        reports={reports}
        onClose={() =>
          setApprovalsModalState((prev) => ({ ...prev, open: false }))
        }
        onDecision={handleApprovalDecision}
      />
    </main>
  );
}
