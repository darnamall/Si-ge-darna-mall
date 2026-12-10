export type DepartmentId =
  | 'reception'
  | 'ceo'
  | 'marketing'
  | 'analytics'
  | 'support'
  | 'operations'
  | 'meeting';

export type AgentDepartmentId = 'marketing' | 'analytics' | 'support' | 'operations';

export type AgentBehaviorState =
  | 'working'
  | 'walking'
  | 'in_meeting'
  | 'visiting';

export type TaskPriority = 'haute' | 'moyenne' | 'basse';
export type TaskStatus = 'en_cours' | 'termine' | 'en_attente';

export interface AgentTask {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
  dueLabel: string;
}

export interface AgentActivity {
  id: string;
  time: string;
  action: string;
  department: DepartmentId;
}

export interface HQReport {
  id: string;
  title: string;
  department: AgentDepartmentId;
  authorId: string;
  authorName: string;
  createdAt: string;
  summary: string;
  metrics: { label: string; value: string }[];
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface HQApproval {
  id: string;
  title: string;
  description: string;
  department: AgentDepartmentId;
  requestedById: string;
  requestedByName: string;
  impact: string;
  budgetOrMetric: string;
  createdAt: string;
  status: ApprovalStatus;
}

export interface AgentAppearance {
  skinColor: number;
  hairColor: number;
  suitColor: number;
  accentColor: number;
  hairStyle: 'short' | 'bob' | 'bun' | 'parted';
  hasGlasses?: boolean;
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface AgentData {
  id: string;
  name: string;
  role: string;
  shortRole: string;
  homeDepartment: AgentDepartmentId;
  currentDepartment: DepartmentId;
  deskLabel: string;
  seatPos: Vec3Tuple;
  seatYaw: number;
  standPos: Vec3Tuple;
  meetingChairIndex: number;
  behavior: AgentBehaviorState;
  currentActivityText: string;
  efficiency: number;
  appearance: AgentAppearance;
  tasks: AgentTask[];
  activities: AgentActivity[];
}

export interface DepartmentInfo {
  id: DepartmentId;
  name: string;
  subtitle: string;
  description: string;
  accentHex: string;
  kpis: { label: string; value: string }[];
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  doorWaypoint: Vec3Tuple;
  corridorWaypoint: Vec3Tuple;
  visitSpot: Vec3Tuple;
}

export interface CameraPreset {
  id: string;
  label: string;
  departmentId?: DepartmentId;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface MeetingSession {
  active: boolean;
  title: string;
  topic: string;
  participantIds: string[];
  startedAt: string;
  agendaItems: string[];
  notes: string[];
}
