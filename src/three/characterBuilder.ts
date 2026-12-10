import * as THREE from 'three';
import { AgentData } from '../types/hq';

export interface AgentRig {
  agentId: string;
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftHip: THREE.Group;
  rightHip: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  selectionRing: THREE.Mesh;
  headAnchor: THREE.Object3D;
  hitProxy: THREE.Mesh;
  dispose: () => void;
}

export function createAgentRig(agent: AgentData, contactShadowMat: THREE.MeshBasicMaterial): AgentRig {
  const { appearance } = agent;
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const suitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.suitColor,
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const trousersMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(appearance.suitColor).multiplyScalar(0.75),
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.55,
      metalness: 0.02,
    })
  );
  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.accentColor,
      roughness: 0.28,
      metalness: 0.78,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.skinColor,
      roughness: 0.58,
      metalness: 0.02,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: appearance.hairColor,
      roughness: 0.68,
      metalness: 0.05,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x171412,
      roughness: 0.35,
      metalness: 0.25,
    })
  );
  const eyeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x141414,
    })
  );

  const root = new THREE.Group();
  root.name = `Agent_${agent.id}`;

  // Ground contact shadow
  const contact = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.85, 0.85)), contactShadowMat);
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.018;
  root.add(contact);

  // Selection halo ring (visible when selected or hovered)
  const ringMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const selectionRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.36, 0.45, 28)),
    ringMat
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.y = 0.025;
  root.add(selectionRing);

  // Hips center (standing y = 0.86, seated y = 0.52)
  const hips = new THREE.Group();
  hips.position.y = 0.86;
  root.add(hips);

  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.34, 0.14, 0.22)),
    trousersMat
  );
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Torso group pivoted at waist
  const torso = new THREE.Group();
  torso.position.y = 0.07;
  hips.add(torso);

  // Suit jacket body
  const jacket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 0.48, 0.23)),
    suitMat
  );
  jacket.position.y = 0.24;
  jacket.castShadow = true;
  jacket.receiveShadow = true;
  torso.add(jacket);

  // Crisp inner shirt V-panel
  const shirt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.36, 0.24)),
    shirtMat
  );
  shirt.position.set(0, 0.29, 0.005);
  torso.add(shirt);

  // Gold tie / scarf accent + badge
  const tie = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.055, 0.27, 0.248)),
    accentMat
  );
  tie.position.set(0, 0.28, 0.006);
  torso.add(tie);

  const lapelBadge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.045, 0.03, 0.02)),
    accentMat
  );
  lapelBadge.position.set(-0.11, 0.37, 0.12);
  torso.add(lapelBadge);

  // Neck + Head group
  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 12)),
    skinMat
  );
  neck.position.y = 0.51;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.64;
  torso.add(head);

  const cranium = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.145, 18, 16)),
    skinMat
  );
  cranium.scale.set(0.95, 1.08, 1.0);
  cranium.castShadow = true;
  head.add(cranium);

  // Eyes facing +Z
  [-0.048, 0.048].forEach((ex) => {
    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 8, 8)), eyeMat);
    eye.position.set(ex, 0.015, 0.13);
    head.add(eye);
  });

  // Optional executive glasses
  if (appearance.hasGlasses) {
    const frameGeo = trackGeo(new THREE.BoxGeometry(0.052, 0.032, 0.012));
    [-0.048, 0.048].forEach((gx) => {
      const lens = new THREE.Mesh(frameGeo, accentMat);
      lens.position.set(gx, 0.018, 0.142);
      head.add(lens);
    });
    const bridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 0.008, 0.01)),
      accentMat
    );
    bridge.position.set(0, 0.022, 0.142);
    head.add(bridge);
  }

  // Distinct hairstyles
  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.152, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hairCap.position.y = 0.02;
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  head.add(hairCap);

  if (appearance.hairStyle === 'bun') {
    const bun = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 12, 10)), hairMat);
    bun.position.set(0, 0.09, -0.14);
    head.add(bun);
  } else if (appearance.hairStyle === 'bob') {
    const backHair = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.2, 0.14)),
      hairMat
    );
    backHair.position.set(0, -0.04, -0.06);
    head.add(backHair);
  } else if (appearance.hairStyle === 'parted') {
    const crest = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 0.06, 0.18)),
      hairMat
    );
    crest.position.set(0.02, 0.135, 0.02);
    head.add(crest);
  }

  // Anchor right above head for crisp 2D projected label
  const headAnchor = new THREE.Object3D();
  headAnchor.position.set(0, 0.34, 0);
  head.add(headAnchor);

  // Arms (left & right with elbow pivot so typing & walking look natural)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.24, 0.44, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.095, 0.26, 0.095)),
      suitMat
    );
    upper.position.y = -0.11;
    upper.castShadow = true;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.24;
    shoulder.add(forearm);

    const lower = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.085, 0.22, 0.085)),
      suitMat
    );
    lower.position.y = -0.1;
    lower.castShadow = true;
    forearm.add(lower);

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.042, 10, 8)),
      skinMat
    );
    hand.position.y = -0.23;
    forearm.add(hand);

    return { shoulder, forearm };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);

  // Legs (left & right with hip + knee pivots for realistic sitting & walking!)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.12, 0.4, 0.13)),
      trousersMat
    );
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.4;
    hip.add(knee);

    const shin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.105, 0.38, 0.11)),
      trousersMat
    );
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.11, 0.075, 0.19)),
      shoeMat
    );
    shoe.position.set(0, -0.39, 0.035);
    shoe.castShadow = true;
    knee.add(shoe);

    return { hip, knee };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);

  // Invisible hit-testing proxy mesh for reliable touch/click raycasting
  const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitProxy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 1.85, 0.75)), hitMat);
  hitProxy.position.y = 0.92;
  hitProxy.userData = { kind: 'agent', agentId: agent.id };
  hitProxy.layers.enable(1);
  root.add(hitProxy);

  return {
    agentId: agent.id,
    root,
    hips,
    torso,
    head,
    leftArm: leftA.shoulder,
    rightArm: rightA.shoulder,
    leftForearm: leftA.forearm,
    rightForearm: rightA.forearm,
    leftHip: leftL.hip,
    rightHip: rightL.hip,
    leftKnee: leftL.knee,
    rightKnee: rightL.knee,
    selectionRing,
    headAnchor,
    hitProxy,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
