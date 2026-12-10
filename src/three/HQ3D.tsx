import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeCorridorPath,
  DEPARTMENTS,
  INITIAL_AGENTS,
  MEETING_SEATS,
} from '../data/hqData';
import {
  AgentBehaviorState,
  AgentData,
  DepartmentId,
  Vec3Tuple,
} from '../types/hq';
import { AgentRig, createAgentRig } from './characterBuilder';
import {
  createAgentWorkstation,
  createConferenceTable,
  createExecutiveSuiteDesk,
  createIndoorPlant,
  createLoungeSet,
  createReceptionCounter,
  createServerRack,
  createSharedFurnitureGeos,
  createWallDisplay,
} from './geometryBuilders';
import { createHQMaterials, HQMaterialsLibrary } from './materials';

export interface CameraRequest {
  position: Vec3Tuple;
  target: Vec3Tuple;
  nonce: number;
}

export interface AgentMoveCommand {
  agentId: string;
  targetDepartment: DepartmentId;
  nonce: number;
}

interface HQ3DProps {
  agents: AgentData[];
  selectedAgentId: string | null;
  selectedDepartmentId: DepartmentId | null;
  followedAgentId: string | null;
  cameraRequest: CameraRequest | null;
  moveCommand: AgentMoveCommand | null;
  meetingActive: boolean;
  meetingParticipantIds: string[];
  simulationRunning: boolean;
  simulationSpeed: 1 | 2;
  onSelectAgent: (agentId: string) => void;
  onSelectDepartment: (deptId: DepartmentId) => void;
  onAgentStatusUpdate: (
    agentId: string,
    behavior: AgentBehaviorState,
    currentDepartment: DepartmentId,
    activityText?: string
  ) => void;
  onClearFollow: () => void;
}

interface AgentRuntime {
  id: string;
  rig: AgentRig;
  pos: THREE.Vector3;
  yaw: number;
  sitBlend: number; // 1 = seated, 0 = standing
  walkPhase: number;
  typePhase: number;
  waypoints: Vec3Tuple[];
  currentDept: DepartmentId;
  targetDept: DepartmentId;
  targetMode: 'desk' | 'meeting' | 'visit';
  targetSeatYaw: number;
  behavior: AgentBehaviorState;
  visitReturnTimer: number;
  autoIdleTimer: number;
}

// Pre-allocated math helpers outside the render loop (Zero GC)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _proj = new THREE.Vector3();

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export const HQ3D: React.FC<HQ3DProps> = ({
  agents,
  selectedAgentId,
  selectedDepartmentId,
  followedAgentId,
  cameraRequest,
  moveCommand,
  meetingActive,
  meetingParticipantIds,
  simulationRunning,
  simulationSpeed,
  onSelectAgent,
  onSelectDepartment,
  onAgentStatusUpdate,
  onClearFollow,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [contextLost, setContextLost] = useState(false);

  // Refs for React props so WebGL loop reads fresh values without re-mounting
  const propsRef = useRef({
    agents,
    selectedAgentId,
    selectedDepartmentId,
    followedAgentId,
    meetingActive,
    meetingParticipantIds,
    simulationRunning,
    simulationSpeed,
    onSelectAgent,
    onSelectDepartment,
    onAgentStatusUpdate,
    onClearFollow,
  });
  propsRef.current = {
    agents,
    selectedAgentId,
    selectedDepartmentId,
    followedAgentId,
    meetingActive,
    meetingParticipantIds,
    simulationRunning,
    simulationSpeed,
    onSelectAgent,
    onSelectDepartment,
    onAgentStatusUpdate,
    onClearFollow,
  };

  // Camera transition target ref
  const camTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(22, 21, 25),
    target: new THREE.Vector3(0, 0.5, 0),
  });

  // Trigger camera transitions when cameraRequest changes
  useEffect(() => {
    if (!cameraRequest) return;
    camTransitionRef.current.pos.set(
      cameraRequest.position.x,
      cameraRequest.position.y,
      cameraRequest.position.z
    );
    camTransitionRef.current.target.set(
      cameraRequest.target.x,
      cameraRequest.target.y,
      cameraRequest.target.z
    );
    camTransitionRef.current.active = true;
  }, [cameraRequest]);

  // Ref to trigger imperative agent routing from React props
  const runtimeMapRef = useRef<Map<string, AgentRuntime>>(new Map());
  const routeAgentRef = useRef<
    ((agentId: string, mode: 'desk' | 'meeting' | 'visit', targetDept: DepartmentId) => void) | null
  >(null);

  // Handle manual agent move commands
  useEffect(() => {
    if (!moveCommand || !routeAgentRef.current) return;
    const agent = propsRef.current.agents.find((a) => a.id === moveCommand.agentId);
    if (!agent) return;
    if (moveCommand.targetDepartment === agent.homeDepartment) {
      routeAgentRef.current(moveCommand.agentId, 'desk', agent.homeDepartment);
    } else if (moveCommand.targetDepartment === 'meeting') {
      routeAgentRef.current(moveCommand.agentId, 'meeting', 'meeting');
    } else {
      routeAgentRef.current(moveCommand.agentId, 'visit', moveCommand.targetDepartment);
    }
  }, [moveCommand]);

  // Handle meeting start / end transitions
  const prevMeetingRef = useRef(false);
  useEffect(() => {
    const route = routeAgentRef.current;
    if (!route) return;
    if (meetingActive && !prevMeetingRef.current) {
      propsRef.current.agents.forEach((ag) => {
        if (meetingParticipantIds.includes(ag.id)) {
          route(ag.id, 'meeting', 'meeting');
        }
      });
    } else if (!meetingActive && prevMeetingRef.current) {
      propsRef.current.agents.forEach((ag) => {
        route(ag.id, 'desk', ag.homeDepartment);
      });
    }
    prevMeetingRef.current = meetingActive;
  }, [meetingActive, meetingParticipantIds]);

  // Main Three.js lifecycle — runs once on mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Detect Software WebGL (SwiftShader / llvmpipe / WARP)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || '');
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x051410);
    scene.fog = new THREE.FogExp2(0x051410, 0.0115);

    // Studio Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 160);
    camera.position.set(22, 21, 25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 8;
    controls.maxDistance = 48;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    // Cancel camera preset transition immediately if user drags/zooms
    const onControlsStart = () => {
      camTransitionRef.current.active = false;
      if (propsRef.current.followedAgentId) {
        propsRef.current.onClearFollow();
      }
    };
    controls.addEventListener('start', onControlsStart);

    // 3-Point Architectural Lighting Rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0xa7f3d0, 0x0a1c17, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(18, 28, 20);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1536, 1536);
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 75;
    const d = 22;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ee7b7, 0.65);
    rimLight.position.set(-20, 14, -18);
    scene.add(rimLight);

    // Warm golden architectural interior accent lights (no shadow casting for mobile speed)
    const receptionLight = new THREE.PointLight(0xfde68a, 4.5, 14, 1.5);
    receptionLight.position.set(0, 3.2, 8.5);
    scene.add(receptionLight);

    const ceoLight = new THREE.PointLight(0xfde68a, 4.0, 12, 1.5);
    ceoLight.position.set(-2.2, 3.2, -9.0);
    scene.add(ceoLight);

    const meetingLight = new THREE.PointLight(0xfef3c7, 4.5, 13, 1.5);
    meetingLight.position.set(12.2, 3.2, -7.2);
    scene.add(meetingLight);

    // Shared procedural materials and geometries
    const mats: HQMaterialsLibrary = createHQMaterials(renderer, isSoftwareGl);
    const geos = createSharedFurnitureGeos();
    const extraDisposables: (THREE.BufferGeometry | THREE.Material)[] = [];

    const buildingGroup = new THREE.Group();
    scene.add(buildingGroup);

    const clickableMeshes: THREE.Object3D[] = [];
    const deptHighlightMeshes = new Map<DepartmentId, THREE.Mesh>();

    const registerDeptHitZone = (
      deptId: DepartmentId,
      cx: number,
      cz: number,
      w: number,
      depth: number
    ) => {
      // Subtle floor highlight frame
      const borderMat = new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringGeo = new THREE.PlaneGeometry(w - 0.35, depth - 0.35);
      extraDisposables.push(borderMat, ringGeo);

      const zoneMesh = new THREE.Mesh(ringGeo, borderMat);
      zoneMesh.rotation.x = -Math.PI / 2;
      zoneMesh.position.set(cx, 0.022, cz);
      zoneMesh.userData = { kind: 'department', departmentId: deptId };
      zoneMesh.layers.enable(1);
      buildingGroup.add(zoneMesh);
      clickableMeshes.push(zoneMesh);
      deptHighlightMeshes.set(deptId, zoneMesh);
    };

    // --- 1. ARCHITECTURAL BASE & FLOORS ---
    const terrace = new THREE.Mesh(geos.box1, mats.terraceBase);
    terrace.scale.set(36, 0.28, 30);
    terrace.position.set(0, -0.32, 0);
    terrace.receiveShadow = true;
    buildingGroup.add(terrace);

    const terraceGoldTrim = new THREE.Mesh(geos.box1, mats.brushedGold);
    terraceGoldTrim.scale.set(36.12, 0.05, 30.12);
    terraceGoldTrim.position.set(0, -0.19, 0);
    buildingGroup.add(terraceGoldTrim);

    // Main floor slab
    const mainSlab = new THREE.Mesh(geos.box1, mats.travertineFloor);
    mainSlab.scale.set(31.2, 0.18, 25.2);
    mainSlab.position.set(0, -0.09, 0);
    mainSlab.receiveShadow = true;
    buildingGroup.add(mainSlab);

    // Emerald Marble Luxury Floors (Reception, CEO Suite, Meeting Room)
    const addFloorZone = (
      x: number,
      z: number,
      w: number,
      dLen: number,
      mat: THREE.Material,
      y = 0.008
    ) => {
      const m = new THREE.Mesh(geos.box1, mat);
      m.scale.set(w, 0.016, dLen);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      buildingGroup.add(m);
    };

    addFloorZone(0, 7.0, 11.0, 11.0, mats.emeraldMarbleFloor, 0.006); // Reception
    addFloorZone(-2.25, -8.5, 8.5, 8.0, mats.emeraldMarbleFloor, 0.006); // CEO Suite
    addFloorZone(12.15, -7.0, 6.7, 11.0, mats.emeraldMarbleFloor, 0.006); // Meeting Room

    // Central Corridors (East-West & North-South Spine)
    addFloorZone(0, 0, 31.0, 3.0, mats.corridorFloor, 0.01);
    addFloorZone(0, -3.0, 4.0, 3.0, mats.corridorFloor, 0.01);
    // Gold corridor runner edge strips
    [-1.44, 1.44].forEach((cz) => {
      const strip = new THREE.Mesh(geos.box1, mats.brushedGold);
      strip.scale.set(30.6, 0.008, 0.06);
      strip.position.set(0, 0.018, cz);
      buildingGroup.add(strip);
    });

    // --- 2. WALLS, WINDOWS & GLASS PARTITIONS ---
    const WALL_H = 3.0;
    const WALL_T = 0.2;

    const addWall = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      type: 'solid' | 'emerald' | 'glass' | 'window' | 'lowGlass',
      height = WALL_H
    ) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.05) return;
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const angle = Math.atan2(dx, dz); // aligns local Z with segment

      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      g.rotation.y = angle;

      if (type === 'window' || type === 'glass') {
        // Base curb
        const curb = new THREE.Mesh(geos.box1, mats.wallInterior);
        curb.scale.set(WALL_T, 0.45, len);
        curb.position.y = 0.225;
        curb.castShadow = true;
        curb.receiveShadow = true;
        g.add(curb);

        // Glass pane
        const pane = new THREE.Mesh(
          geos.box1,
          type === 'window' ? mats.windowGlass : mats.glassPartition
        );
        pane.scale.set(0.06, height - 0.55, len - 0.1);
        pane.position.y = 0.45 + (height - 0.55) / 2;
        g.add(pane);

        // Top bronze header bar
        const header = new THREE.Mesh(geos.box1, mats.darkBronze);
        header.scale.set(WALL_T + 0.02, 0.12, len);
        header.position.y = height - 0.06;
        g.add(header);

        // Vertical bronze mullions every ~2.5m
        const segs = Math.max(1, Math.round(len / 2.5));
        for (let i = 0; i <= segs; i++) {
          const mz = -len / 2 + (i / segs) * len;
          const mullion = new THREE.Mesh(geos.box1, mats.darkBronze);
          mullion.scale.set(WALL_T + 0.01, height, 0.08);
          mullion.position.set(0, height / 2, mz);
          g.add(mullion);
        }
      } else if (type === 'lowGlass') {
        const curb = new THREE.Mesh(geos.box1, mats.walnutWood);
        curb.scale.set(0.1, 0.85, len);
        curb.position.y = 0.425;
        g.add(curb);

        const pane = new THREE.Mesh(geos.box1, mats.glassPartition);
        pane.scale.set(0.04, 0.65, len);
        pane.position.y = 1.175;
        g.add(pane);

        const topCap = new THREE.Mesh(geos.box1, mats.brushedGold);
        topCap.scale.set(0.11, 0.03, len);
        topCap.position.y = 1.51;
        g.add(topCap);
      } else {
        const wallMat = type === 'emerald' ? mats.wallEmeraldAccent : mats.wallInterior;
        const wall = new THREE.Mesh(geos.box1, wallMat);
        wall.scale.set(WALL_T, height, len);
        wall.position.y = height / 2;
        wall.castShadow = true;
        wall.receiveShadow = true;
        g.add(wall);

        // Gold architectural crown trim
        const trim = new THREE.Mesh(geos.box1, mats.brushedGold);
        trim.scale.set(WALL_T + 0.02, 0.06, len);
        trim.position.y = height - 0.03;
        g.add(trim);
      }

      buildingGroup.add(g);
    };

    const addDoorFrame = (cx: number, cz: number, axis: 'x' | 'z', width = 2.0) => {
      const g = new THREE.Group();
      g.position.set(cx, 0, cz);
      if (axis === 'x') g.rotation.y = Math.PI / 2;

      [-width / 2, width / 2].forEach((offset) => {
        const post = new THREE.Mesh(geos.box1, mats.brushedGold);
        post.scale.set(0.12, WALL_H, 0.12);
        post.position.set(0, WALL_H / 2, offset);
        g.add(post);
      });
      const lintel = new THREE.Mesh(geos.box1, mats.brushedGold);
      lintel.scale.set(0.14, 0.16, width + 0.24);
      lintel.position.set(0, WALL_H - 0.08, 0);
      g.add(lintel);

      buildingGroup.add(g);
    };

    // Exterior Perimeter Walls (Cutaway architectural glass & emerald columns)
    // North exterior (Z = -12.5)
    addWall(-15.5, -12.5, -6.5, -12.5, 'window');
    addWall(-6.5, -12.5, 2.0, -12.5, 'window');
    addWall(2.0, -12.5, 8.8, -12.5, 'window');
    addWall(8.8, -12.5, 15.5, -12.5, 'window');

    // West exterior (X = -15.5)
    addWall(-15.5, -12.5, -15.5, -1.5, 'window');
    addWall(-15.5, -1.5, -15.5, 1.5, 'emerald');
    addWall(-15.5, 1.5, -15.5, 12.5, 'window');

    // East exterior (X = +15.5)
    addWall(15.5, -12.5, 15.5, -1.5, 'window');
    addWall(15.5, -1.5, 15.5, 1.5, 'emerald');
    addWall(15.5, 1.5, 15.5, 12.5, 'window');

    // South exterior (Z = +12.5) with grand Reception Entrance Portal [-2.2 .. +2.2]
    addWall(-15.5, 12.5, -5.5, 12.5, 'window');
    addWall(-5.5, 12.5, -2.2, 12.5, 'window');
    addDoorFrame(0, 12.5, 'x', 4.4);
    addWall(2.2, 12.5, 5.5, 12.5, 'window');
    addWall(5.5, 12.5, 15.5, 12.5, 'window');

    // Entrance Canopy & Illuminated Sign at South Entrance
    const canopy = new THREE.Mesh(geos.box1, mats.darkBronze);
    canopy.scale.set(5.2, 0.14, 1.8);
    canopy.position.set(0, 3.05, 13.3);
    canopy.castShadow = true;
    buildingGroup.add(canopy);

    const canopyGold = new THREE.Mesh(geos.box1, mats.brushedGold);
    canopyGold.scale.set(5.26, 0.06, 1.86);
    canopyGold.position.set(0, 3.13, 13.3);
    buildingGroup.add(canopyGold);

    // Interior Partitions & Corridor Doorways
    // Reception <-> Marketing & Support
    addWall(-5.5, 1.5, -5.5, 12.5, 'emerald');
    addWall(5.5, 1.5, 5.5, 12.5, 'emerald');

    // Marketing <-> Cross Corridor (door at X = -10.5)
    addWall(-15.5, 1.5, -11.5, 1.5, 'glass');
    addDoorFrame(-10.5, 1.5, 'x', 2.0);
    addWall(-9.5, 1.5, -5.5, 1.5, 'glass');

    // Support <-> Cross Corridor (door at X = +10.5)
    addWall(5.5, 1.5, 9.5, 1.5, 'glass');
    addDoorFrame(10.5, 1.5, 'x', 2.0);
    addWall(11.5, 1.5, 15.5, 1.5, 'glass');

    // Analytics <-> Cross Corridor (door at X = -10.5)
    addWall(-15.5, -1.5, -11.5, -1.5, 'glass');
    addDoorFrame(-10.5, -1.5, 'x', 2.0);
    addWall(-9.5, -1.5, -6.5, -1.5, 'glass');

    // Analytics <-> CEO Suite
    addWall(-6.5, -12.5, -6.5, -1.5, 'solid');

    // CEO Suite <-> North Spine Gallery (door at X = 0, Z = -4.5)
    addWall(-6.5, -4.5, -1.0, -4.5, 'glass');
    addDoorFrame(0, -4.5, 'x', 2.0);
    addWall(1.0, -4.5, 2.0, -4.5, 'glass');

    // CEO Suite <-> Operations
    addWall(2.0, -12.5, 2.0, -1.5, 'solid');

    // Operations <-> Cross Corridor (door at X = +5.2)
    addWall(2.0, -1.5, 4.2, -1.5, 'glass');
    addDoorFrame(5.2, -1.5, 'x', 2.0);
    addWall(6.2, -1.5, 8.8, -1.5, 'glass');

    // Operations <-> Meeting Room (full glass wall)
    addWall(8.8, -12.5, 8.8, -1.5, 'glass');

    // Meeting Room <-> Cross Corridor (double door at X = +12.2)
    addWall(8.8, -1.5, 11.0, -1.5, 'glass');
    addDoorFrame(12.2, -1.5, 'x', 2.4);
    addWall(13.4, -1.5, 15.5, -1.5, 'glass');

    // Low glass dividers separating individual agent offices inside departments
    addWall(-15.3, 7.35, -11.5, 7.35, 'lowGlass', 1.5); // Marketing Desk 1 & 2
    addWall(-15.3, -7.35, -11.5, -7.35, 'lowGlass', 1.5); // Analytics Desk 1 & 2
    addWall(11.5, 7.35, 15.3, 7.35, 'lowGlass', 1.5); // Support Desk 1 & 2
    addWall(2.2, -7.75, 5.2, -7.75, 'lowGlass', 1.5); // Operations Desk 1 & 2

    // --- 3. FURNITURE, EQUIPMENT & SIGNAGE BY ROOM ---
    const addSign = (
      title: string,
      subtitle: string,
      x: number,
      y: number,
      z: number,
      rotY: number,
      w = 2.6,
      h = 0.65
    ) => {
      const signMat = mats.createSignMaterial(title, subtitle);
      const board = new THREE.Mesh(geos.box1, signMat);
      board.scale.set(w, h, 0.08);
      board.position.set(x, y, z);
      board.rotation.y = rotY;
      buildingGroup.add(board);
    };

    // RECEPTION
    registerDeptHitZone('reception', 0, 7.0, 10.6, 10.6);
    const receptionDesk = createReceptionCounter(mats, geos);
    receptionDesk.position.set(2.5, 0, 8.8);
    receptionDesk.rotation.y = -Math.PI / 2;
    receptionDesk.userData = { kind: 'department', departmentId: 'reception' };
    buildingGroup.add(receptionDesk);

    // Grand DARNA MALL HQ Emblem Wall in Reception (on East Reception wall facing -X)
    const logoBoard = new THREE.Mesh(geos.box1, mats.receptionLogoMat);
    logoBoard.scale.set(4.6, 1.35, 0.1);
    logoBoard.position.set(5.32, 1.95, 8.8);
    logoBoard.rotation.y = -Math.PI / 2;
    buildingGroup.add(logoBoard);

    const receptionLounge = createLoungeSet(mats, geos);
    receptionLounge.position.set(-3.2, 0, 8.4);
    receptionLounge.rotation.y = Math.PI / 2;
    buildingGroup.add(receptionLounge);

    addSign('RÉCEPTION', 'Accueil DARNA MALL HQ', 0, 3.35, 12.5, 0, 3.2, 0.68);

    // CEO EXECUTIVE SUITE
    registerDeptHitZone('ceo', -2.25, -8.5, 8.1, 7.6);
    const ceoDesk = createExecutiveSuiteDesk(mats, geos);
    ceoDesk.position.set(-2.2, 0, -9.8);
    buildingGroup.add(ceoDesk);

    const ceoLounge = createLoungeSet(mats, geos);
    ceoLounge.position.set(-4.6, 0, -6.2);
    ceoLounge.rotation.y = Math.PI / 2;
    buildingGroup.add(ceoLounge);

    // Executive credenza behind CEO
    const credenza = new THREE.Mesh(geos.box1, mats.walnutWood);
    credenza.scale.set(3.8, 0.85, 0.55);
    credenza.position.set(-2.2, 0.425, -11.95);
    credenza.castShadow = true;
    buildingGroup.add(credenza);

    addSign('DIRECTION GÉNÉRALE', 'Bureau du PDG', 0, 2.5, -4.45, 0, 2.5, 0.56);

    // MARKETING DEPARTMENT
    registerDeptHitZone('marketing', -10.5, 7.0, 9.6, 10.6);
    const mktLounge = createLoungeSet(mats, geos);
    mktLounge.position.set(-7.8, 0, 7.2);
    mktLounge.rotation.y = -Math.PI / 2;
    buildingGroup.add(mktLounge);

    const mktDisplay = createWallDisplay(mats, geos, mats.screenMarketing, 3.4, 1.55);
    mktDisplay.position.set(-5.7, 1.8, 7.2);
    mktDisplay.rotation.y = -Math.PI / 2;
    buildingGroup.add(mktDisplay);

    addSign('MARKETING', 'Campagnes & Contenu', -10.5, 2.5, 1.55, 0, 2.4, 0.55);

    // ANALYTICS DEPARTMENT
    registerDeptHitZone('analytics', -11.0, -7.0, 8.6, 10.6);
    const anaDisplay = createWallDisplay(mats, geos, mats.screenAnalytics, 3.6, 1.65);
    anaDisplay.position.set(-6.7, 1.85, -7.2);
    anaDisplay.rotation.y = -Math.PI / 2;
    buildingGroup.add(anaDisplay);

    addSign('ANALYTICS', 'Data · Prix · Conversion', -10.5, 2.5, -1.55, Math.PI, 2.4, 0.55);

    // SUPPORT DEPARTMENT
    registerDeptHitZone('support', 10.5, 7.0, 9.6, 10.6);
    const supLounge = createLoungeSet(mats, geos);
    supLounge.position.set(7.8, 0, 7.2);
    supLounge.rotation.y = Math.PI / 2;
    buildingGroup.add(supLounge);

    const supDisplay = createWallDisplay(mats, geos, mats.screenSupport, 3.4, 1.55);
    supDisplay.position.set(5.7, 1.8, 7.2);
    supDisplay.rotation.y = Math.PI / 2;
    buildingGroup.add(supDisplay);

    addSign('SUPPORT', 'Clients & Marchands', 10.5, 2.5, 1.55, 0, 2.4, 0.55);

    // OPERATIONS ROOM
    registerDeptHitZone('operations', 5.4, -7.0, 6.4, 10.6);
    const opsDisplay = createWallDisplay(mats, geos, mats.screenOperations, 2.8, 1.45);
    opsDisplay.position.set(2.2, 1.85, -7.6);
    opsDisplay.rotation.y = Math.PI / 2;
    buildingGroup.add(opsDisplay);

    const rack1 = createServerRack(mats, geos);
    rack1.position.set(7.8, 0, -11.6);
    buildingGroup.add(rack1);
    const rack2 = createServerRack(mats, geos);
    rack2.position.set(6.7, 0, -11.6);
    buildingGroup.add(rack2);

    addSign('OPÉRATIONS', 'Logistique & Qualité', 5.2, 2.5, -1.55, Math.PI, 2.4, 0.55);

    // GRAND MEETING ROOM
    registerDeptHitZone('meeting', 12.15, -7.0, 6.3, 10.6);
    const confTable = createConferenceTable(mats, geos);
    confTable.position.set(12.2, 0, -7.2);
    buildingGroup.add(confTable);

    const mtgDisplay = createWallDisplay(mats, geos, mats.screenMeeting, 4.2, 1.9);
    mtgDisplay.position.set(12.2, 1.85, -12.2);
    buildingGroup.add(mtgDisplay);

    addSign('SALLE DE RÉUNION', 'Conseil Stratégique', 12.2, 2.5, -1.55, Math.PI, 2.7, 0.56);

    // INDOOR LUXURY PLANTS (Strategic corners & entrance)
    const plantLocations: [number, number, number][] = [
      [-4.6, 11.4, 1.15],
      [4.6, 11.4, 1.15],
      [-5.9, -11.6, 1.05],
      [1.2, -11.6, 1.05],
      [-14.6, 11.6, 0.95],
      [-14.6, -11.6, 0.95],
      [14.6, 11.6, 0.95],
      [14.6, -11.6, 0.95],
      [9.6, -2.4, 0.9],
      [-6.2, 2.4, 0.9],
    ];
    plantLocations.forEach(([px, pz, sc]) => {
      const plant = createIndoorPlant(mats, geos, sc);
      plant.position.set(px, 0, pz);
      buildingGroup.add(plant);
    });

    // --- 4. 9 INDIVIDUAL AGENT WORKSTATIONS & 9 ARTICULATED 3D AGENTS ---
    const deptScreenMat = (dept: DepartmentId) => {
      switch (dept) {
        case 'marketing':
          return mats.screenMarketing;
        case 'analytics':
          return mats.screenAnalytics;
        case 'support':
          return mats.screenSupport;
        default:
          return mats.screenOperations;
      }
    };

    const agentRigs: AgentRig[] = [];
    const runtimeMap = new Map<string, AgentRuntime>();

    INITIAL_AGENTS.forEach((ag, idx) => {
      // Compute desk world position from seatPos & seatYaw (chair is at local z = -0.78)
      const deskX = ag.seatPos.x + Math.sin(ag.seatYaw) * 0.78;
      const deskZ = ag.seatPos.z + Math.cos(ag.seatYaw) * 0.78;
      const workstation = createAgentWorkstation(mats, geos, deptScreenMat(ag.homeDepartment));
      workstation.position.set(deskX, 0, deskZ);
      workstation.rotation.y = ag.seatYaw;
      buildingGroup.add(workstation);

      // Desk hit proxy so clicking a desk accesses its department
      const deskProxyMat = new THREE.MeshBasicMaterial({ visible: false });
      const deskProxyGeo = new THREE.BoxGeometry(2.1, 1.25, 1.7);
      extraDisposables.push(deskProxyMat, deskProxyGeo);
      const deskProxy = new THREE.Mesh(deskProxyGeo, deskProxyMat);
      deskProxy.position.set(deskX, 0.65, deskZ);
      deskProxy.userData = {
        kind: 'department',
        departmentId: ag.homeDepartment,
      };
      deskProxy.layers.enable(1);
      buildingGroup.add(deskProxy);
      clickableMeshes.push(deskProxy);

      // Create articulated 3D character
      const rig = createAgentRig(ag, mats.contactShadowMat);
      rig.root.position.set(ag.seatPos.x, 0, ag.seatPos.z);
      rig.root.rotation.y = ag.seatYaw;
      scene.add(rig.root);
      agentRigs.push(rig);
      clickableMeshes.push(rig.hitProxy);

      runtimeMap.set(ag.id, {
        id: ag.id,
        rig,
        pos: new THREE.Vector3(ag.seatPos.x, 0, ag.seatPos.z),
        yaw: ag.seatYaw,
        sitBlend: 1,
        walkPhase: idx * 0.9,
        typePhase: idx * 1.3,
        waypoints: [],
        currentDept: ag.homeDepartment,
        targetDept: ag.homeDepartment,
        targetMode: 'desk',
        targetSeatYaw: ag.seatYaw,
        behavior: 'working',
        visitReturnTimer: 0,
        autoIdleTimer: 10 + idx * 3.7,
      });
    });

    runtimeMapRef.current = runtimeMap;

    // Imperative routing function used by both autonomous AI simulation & UI actions
    const routeAgent = (
      agentId: string,
      mode: 'desk' | 'meeting' | 'visit',
      targetDept: DepartmentId
    ) => {
      const rt = runtimeMap.get(agentId);
      const agentDef = propsRef.current.agents.find((a) => a.id === agentId);
      if (!rt || !agentDef) return;

      const destPos: Vec3Tuple =
        mode === 'desk'
          ? agentDef.seatPos
          : mode === 'meeting'
          ? MEETING_SEATS[agentDef.meetingChairIndex].pos
          : {
              x:
                DEPARTMENTS[targetDept].visitSpot.x +
                ((agentDef.meetingChairIndex % 3) - 1) * 0.85,
              y: 0,
              z:
                DEPARTMENTS[targetDept].visitSpot.z +
                (Math.floor(agentDef.meetingChairIndex / 3) - 1) * 0.65,
            };

      const destYaw =
        mode === 'desk'
          ? agentDef.seatYaw
          : mode === 'meeting'
          ? MEETING_SEATS[agentDef.meetingChairIndex].yaw
          : 0;

      const waypoints: Vec3Tuple[] = [];
      // If currently seated at desk, step clear of chair first
      if (rt.sitBlend > 0.4 && rt.currentDept === agentDef.homeDepartment && mode !== 'desk') {
        waypoints.push({ ...agentDef.standPos });
      }

      const path = computeCorridorPath(
        { x: rt.pos.x, y: 0, z: rt.pos.z },
        rt.currentDept,
        destPos,
        targetDept
      );
      waypoints.push(...path);

      rt.waypoints = waypoints;
      rt.targetDept = targetDept;
      rt.targetMode = mode;
      rt.targetSeatYaw = destYaw;
      rt.behavior = 'walking';
      rt.visitReturnTimer = mode === 'visit' ? 8 + Math.random() * 5 : 0;

      const activityMsg =
        mode === 'meeting'
          ? 'Se rend en salle de réunion'
          : mode === 'visit'
          ? `En déplacement vers ${DEPARTMENTS[targetDept].name}`
          : 'Retourne à son poste de travail';

      propsRef.current.onAgentStatusUpdate(agentId, 'walking', rt.currentDept, activityMsg);
    };

    routeAgentRef.current = routeAgent;

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // --- 5. RAYCASTING (CLICK/TAP & HOVER) ---
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let hoveredAgentId: string | null = null;
    let lastHoverTime = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 8) return; // Was a camera orbit/pan gesture, not a tap/click

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;

      // Prioritize agent hits over floor/department hits
      const agentHit = hits.find((h) => h.object.userData?.kind === 'agent');
      if (agentHit) {
        propsRef.current.onSelectAgent(agentHit.object.userData.agentId);
        return;
      }

      const deptHit = hits.find((h) => h.object.userData?.kind === 'department');
      if (deptHit) {
        propsRef.current.onSelectDepartment(deptHit.object.userData.departmentId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;

      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const agentHit = hits.find((h) => h.object.userData?.kind === 'agent');
      hoveredAgentId = agentHit ? agentHit.object.userData.agentId : null;
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // --- 6. RESIZE OBSERVER ---
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // --- 7. ANIMATION LOOP (Zero GC + Software WebGL Pacing) ---
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const applyPose = (rt: AgentRuntime, dt: number, elapsed: number) => {
      const { rig } = rt;
      const targetSit =
        rt.behavior === 'working' || rt.behavior === 'in_meeting' ? 1 : 0;
      rt.sitBlend = THREE.MathUtils.damp(rt.sitBlend, targetSit, 8.5, dt);

      const s = rt.sitBlend;
      const walkWeight = rt.behavior === 'walking' ? 1 - s : 0;

      // Hips height (0.86 standing vs 0.51 seated on chair)
      const strideBob =
        walkWeight * Math.abs(Math.sin(rt.walkPhase * 2)) * 0.035;
      rig.hips.position.y = THREE.MathUtils.lerp(0.86, 0.51, s) + strideBob;

      // Legs: bend 90 deg at hip & knee when seated; swing smoothly when walking
      const legSwing = Math.sin(rt.walkPhase) * 0.52 * walkWeight;
      rig.leftHip.rotation.x = THREE.MathUtils.lerp(legSwing, -Math.PI / 2, s);
      rig.rightHip.rotation.x = THREE.MathUtils.lerp(-legSwing, -Math.PI / 2, s);

      const leftKneeBend =
        walkWeight * Math.max(0, -Math.sin(rt.walkPhase)) * 0.45;
      const rightKneeBend =
        walkWeight * Math.max(0, Math.sin(rt.walkPhase)) * 0.45;
      rig.leftKnee.rotation.x = THREE.MathUtils.lerp(
        leftKneeBend,
        Math.PI / 2,
        s
      );
      rig.rightKnee.rotation.x = THREE.MathUtils.lerp(
        rightKneeBend,
        Math.PI / 2,
        s
      );

      // Arms: typing at desk, natural swing when walking, expressive gesture in meeting
      if (rt.behavior === 'working' && s > 0.6) {
        rt.typePhase += dt * 7.5;
        rig.leftArm.rotation.x = -0.68 + Math.sin(rt.typePhase) * 0.06;
        rig.rightArm.rotation.x = -0.68 + Math.cos(rt.typePhase * 1.15) * 0.06;
        rig.leftForearm.rotation.x = -0.82 + Math.sin(rt.typePhase * 1.7) * 0.08;
        rig.rightForearm.rotation.x = -0.82 + Math.cos(rt.typePhase * 1.5) * 0.08;
        rig.torso.rotation.x = 0.07;
        rig.head.rotation.y = Math.sin(elapsed * 0.6 + rt.typePhase * 0.02) * 0.14;
        rig.head.rotation.x = 0.08;
      } else if (rt.behavior === 'in_meeting' && s > 0.6) {
        const talkWave = Math.sin(elapsed * 1.8 + rt.typePhase);
        rig.leftArm.rotation.x = -0.42 + Math.max(0, talkWave) * 0.18;
        rig.rightArm.rotation.x = -0.42 + Math.max(0, -talkWave) * 0.18;
        rig.leftForearm.rotation.x = -0.75;
        rig.rightForearm.rotation.x = -0.75;
        rig.torso.rotation.x = 0.04;
        rig.head.rotation.y = Math.sin(elapsed * 0.9 + rt.typePhase) * 0.24;
        rig.head.rotation.x = Math.sin(elapsed * 2.1 + rt.typePhase) * 0.06;
      } else {
        // Walking or standing idle
        const armSwing = Math.sin(rt.walkPhase) * 0.45 * walkWeight;
        rig.leftArm.rotation.x = THREE.MathUtils.lerp(-armSwing, 0, s * 0.5);
        rig.rightArm.rotation.x = THREE.MathUtils.lerp(armSwing, 0, s * 0.5);
        rig.leftForearm.rotation.x = -0.18 * walkWeight;
        rig.rightForearm.rotation.x = -0.18 * walkWeight;
        rig.torso.rotation.x = 0.04 * walkWeight;
        rig.head.rotation.y = Math.sin(elapsed * 0.7 + rt.typePhase) * 0.08;
        rig.head.rotation.x = Math.sin(elapsed * 1.5) * 0.03;
      }

      // Selection / hover gold ring
      const isSel = propsRef.current.selectedAgentId === rt.id;
      const isHov = hoveredAgentId === rt.id;
      const ringMat = rig.selectionRing.material as THREE.MeshBasicMaterial;
      const targetOpacity = isSel ? 0.92 : isHov ? 0.52 : 0.0;
      ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, targetOpacity, 10, dt);
      if (isSel) {
        const pulse = 1 + Math.sin(elapsed * 3.5) * 0.06;
        rig.selectionRing.scale.setScalar(pulse);
      } else {
        rig.selectionRing.scale.setScalar(1);
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const rawDt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.elapsedTime;
      const {
        simulationRunning: simOn,
        simulationSpeed: simSpeed,
        meetingActive: inMtg,
        selectedDepartmentId: selDept,
        followedAgentId: followId,
      } = propsRef.current;

      const simDt = simOn ? rawDt * simSpeed : 0;

      // Update Department Floor Highlights
      deptHighlightMeshes.forEach((mesh, deptId) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        const targetOp = selDept === deptId ? 0.18 : 0.0;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 8, rawDt);
      });

      // Update all 9 AI Agents
      runtimeMap.forEach((rt) => {
        // Autonomous office life when simulation is running and no meeting is active
        if (simOn && !inMtg) {
          if (rt.behavior === 'working') {
            rt.autoIdleTimer -= simDt;
            if (rt.autoIdleTimer <= 0) {
              rt.autoIdleTimer = 18 + Math.random() * 18;
              // Limit simultaneous walkers to keep office orderly
              let walkingCount = 0;
              runtimeMap.forEach((other) => {
                if (other.behavior === 'walking' || other.behavior === 'visiting') {
                  walkingCount++;
                }
              });
              if (walkingCount < 2) {
                const candidateDepts: DepartmentId[] = [
                  'marketing',
                  'analytics',
                  'support',
                  'operations',
                  'ceo',
                  'reception',
                ];
                const pick =
                  candidateDepts[Math.floor(Math.random() * candidateDepts.length)];
                if (pick !== rt.currentDept) {
                  routeAgent(rt.id, 'visit', pick);
                }
              }
            }
          } else if (rt.behavior === 'visiting') {
            rt.visitReturnTimer -= simDt;
            if (rt.visitReturnTimer <= 0) {
              const def = propsRef.current.agents.find((a) => a.id === rt.id);
              if (def) {
                routeAgent(rt.id, 'desk', def.homeDepartment);
              }
            }
          }
        }

        // Waypoint Walking Locomotion
        if (rt.behavior === 'walking' && rt.waypoints.length > 0) {
          // Wait until mostly stood up before walking away from chair
          if (rt.sitBlend < 0.25) {
            const wp = rt.waypoints[0];
            _v1.set(wp.x - rt.pos.x, 0, wp.z - rt.pos.z);
            const dist = _v1.length();
            const speed = 2.65 * (simOn ? simSpeed : 1);
            const step = speed * rawDt;

            if (dist <= step + 0.04) {
              rt.pos.set(wp.x, 0, wp.z);
              rt.waypoints.shift();
              if (rt.waypoints.length === 0) {
                rt.currentDept = rt.targetDept;
                if (rt.targetMode === 'desk') {
                  rt.behavior = 'working';
                  const def = propsRef.current.agents.find((a) => a.id === rt.id);
                  propsRef.current.onAgentStatusUpdate(
                    rt.id,
                    'working',
                    rt.currentDept,
                    def ? def.currentActivityText : 'En poste à son bureau'
                  );
                } else if (rt.targetMode === 'meeting') {
                  rt.behavior = 'in_meeting';
                  propsRef.current.onAgentStatusUpdate(
                    rt.id,
                    'in_meeting',
                    'meeting',
                    'En réunion stratégique'
                  );
                } else {
                  rt.behavior = 'visiting';
                  propsRef.current.onAgentStatusUpdate(
                    rt.id,
                    'visiting',
                    rt.currentDept,
                    `Échange avec ${DEPARTMENTS[rt.currentDept].name}`
                  );
                }
              }
            } else {
              _v1.normalize();
              rt.pos.addScaledVector(_v1, step);
              const moveYaw = Math.atan2(_v1.x, _v1.z);
              rt.yaw += shortestAngleDiff(rt.yaw, moveYaw) * Math.min(1, rawDt * 11);
              rt.walkPhase += rawDt * 7.8 * (simOn ? simSpeed : 1);
            }
          }
        } else {
          // Smoothly rotate to desk or conference chair orientation
          rt.yaw +=
            shortestAngleDiff(rt.yaw, rt.targetSeatYaw) * Math.min(1, rawDt * 8);
        }

        rt.rig.root.position.copy(rt.pos);
        rt.rig.root.rotation.y = rt.yaw;
        applyPose(rt, rawDt, elapsed);
      });

      // Camera Follow Agent or Smooth Preset Transition
      if (followId) {
        const followed = runtimeMap.get(followId);
        if (followed) {
          _v2.set(followed.pos.x, 1.3, followed.pos.z);
          controls.target.lerp(_v2, 1 - Math.exp(-6 * rawDt));
          _v1.set(followed.pos.x + 5.5, 6.2, followed.pos.z + 6.5);
          camera.position.lerp(_v1, 1 - Math.exp(-3.5 * rawDt));
        }
      } else if (camTransitionRef.current.active) {
        const dampLambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          camTransitionRef.current.pos.x,
          dampLambda,
          rawDt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          camTransitionRef.current.pos.y,
          dampLambda,
          rawDt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          camTransitionRef.current.pos.z,
          dampLambda,
          rawDt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          camTransitionRef.current.target.x,
          dampLambda,
          rawDt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          camTransitionRef.current.target.y,
          dampLambda,
          rawDt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          camTransitionRef.current.target.z,
          dampLambda,
          rawDt
        );

        if (
          camera.position.distanceTo(camTransitionRef.current.pos) < 0.08 &&
          controls.target.distanceTo(camTransitionRef.current.target) < 0.05
        ) {
          camTransitionRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 3D-to-2D floating labels without React re-renders
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      runtimeMap.forEach((rt) => {
        const el = labelRefs.current[rt.id];
        if (!el) return;
        rt.rig.headAnchor.getWorldPosition(_proj);
        _proj.project(camera);

        if (_proj.z > 1 || _proj.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        const sx = ((_proj.x + 1) / 2) * cw;
        const sy = ((-_proj.y + 1) / 2) * ch;

        // Fade slightly when zoomed very far out
        const camDist = camera.position.distanceTo(rt.pos);
        const visible = camDist < 44 && sx > -40 && sx < cw + 40 && sy > 20 && sy < ch - 20;
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      });

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      agentRigs.forEach((r) => r.dispose());
      extraDisposables.forEach((d) => d.dispose());
      mats.dispose();
      geos.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#051410]">
      {/* Dedicated isolated WebGL Canvas Mount */}
      <div ref={containerRef} className="w-full h-full touch-none" />

      {/* Projected Overhead Name & Role Labels (Zero React re-render per frame) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {agents.map((ag) => {
          const isSelected = selectedAgentId === ag.id;
          return (
            <button
              key={ag.id}
              ref={(el) => {
                labelRefs.current[ag.id] = el;
              }}
              type="button"
              onClick={() => onSelectAgent(ag.id)}
              style={{
                opacity: 0,
                willChange: 'transform',
              }}
              className={`absolute top-0 left-0 px-2.5 py-1 rounded border text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF37] ${
                isSelected
                  ? 'bg-[#072B21] border-[#D4AF37] text-[#F5F2EB] shadow-lg'
                  : 'bg-[#041812]/90 border-[#D4AF37]/35 text-[#F5F2EB] hover:border-[#D4AF37]'
              }`}
            >
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-[11px] font-semibold leading-tight tracking-tight">
                  {ag.name.split(' ')[0]} {ag.name.split(' ')[1]?.[0]}.
                </span>
                <span className="text-[9px] font-medium text-[#D4AF37] leading-tight">
                  {ag.behavior === 'walking'
                    ? 'En trajet'
                    : ag.behavior === 'in_meeting'
                    ? 'Réunion'
                    : ag.behavior === 'visiting'
                    ? 'Visite'
                    : ag.shortRole}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#051410]/95 p-6 text-center">
          <div className="max-w-md rounded-lg border border-[#D4AF37]/40 bg-[#07231B] p-6">
            <h2 className="font-display text-2xl font-bold text-[#D4AF37]">
              DARNA MALL HQ · Scène 3D en pause
            </h2>
            <p className="mt-2 text-sm text-[#D1FAE5]/80">
              Le contexte graphique WebGL a été interrompu par le navigateur. Veuillez recharger la vue pour réactiver la simulation 3D.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
