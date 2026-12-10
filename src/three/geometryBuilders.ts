import * as THREE from 'three';
import { HQMaterialsLibrary } from './materials';

/**
 * Shared geometry helpers so repeated furniture shares GPU buffers across the HQ
 * (keeping Android draw calls and memory low).
 */
export interface SharedFurnitureGeos {
  box1: THREE.BoxGeometry;
  cyl1: THREE.CylinderGeometry;
  dispose: () => void;
}

export function createSharedFurnitureGeos(): SharedFurnitureGeos {
  const box1 = new THREE.BoxGeometry(1, 1, 1);
  const cyl1 = new THREE.CylinderGeometry(1, 1, 1, 16);
  return {
    box1,
    cyl1,
    dispose: () => {
      box1.dispose();
      cyl1.dispose();
    },
  };
}

/**
 * Ergonomic executive office chair grounded at y = 0, facing +Z by default.
 */
export function createErgonomicChair(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos,
  isExecutive = false
): THREE.Group {
  const g = new THREE.Group();
  const upholstery = isExecutive ? mats.creamLeather : mats.emeraldVelvet;

  // 5-star metal base + casters
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(geos.box1, mats.brushedGold);
    arm.scale.set(0.045, 0.03, 0.28);
    arm.position.set(Math.sin(angle) * 0.14, 0.05, Math.cos(angle) * 0.14);
    arm.rotation.y = angle;
    g.add(arm);
  }

  // Pneumatic stem
  const stem = new THREE.Mesh(geos.cyl1, mats.matteBlackMetal);
  stem.scale.set(0.035, 0.38, 0.035);
  stem.position.y = 0.24;
  g.add(stem);

  // Seat cushion
  const seat = new THREE.Mesh(geos.box1, upholstery);
  seat.scale.set(0.54, 0.09, 0.52);
  seat.position.set(0, 0.46, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  // Backrest
  const back = new THREE.Mesh(geos.box1, upholstery);
  back.scale.set(0.5, isExecutive ? 0.68 : 0.54, 0.08);
  back.position.set(0, isExecutive ? 0.82 : 0.75, -0.22);
  back.rotation.x = -0.08;
  back.castShadow = true;
  g.add(back);

  // Gold trim spine on backrest
  const spine = new THREE.Mesh(geos.box1, mats.brushedGold);
  spine.scale.set(0.08, isExecutive ? 0.56 : 0.42, 0.025);
  spine.position.set(0, isExecutive ? 0.8 : 0.73, -0.265);
  spine.rotation.x = -0.08;
  g.add(spine);

  // Armrests
  [-0.28, 0.28].forEach((x) => {
    const arm = new THREE.Mesh(geos.box1, mats.darkBronze);
    arm.scale.set(0.05, 0.04, 0.34);
    arm.position.set(x, 0.62, -0.02);
    g.add(arm);
  });

  return g;
}

/**
 * Individual AI Agent workstation: walnut desk, gold frame legs, dual monitors,
 * keyboard, desk lamp, mug, and ergonomic chair facing the desk.
 * Local orientation: desk sits along X, chair sits at z = -0.82 facing +Z toward desk at z = 0.
 */
export function createAgentWorkstation(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos,
  screenMat: THREE.MeshStandardMaterial
): THREE.Group {
  const g = new THREE.Group();

  // Contact shadow grounding
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.9), mats.contactShadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.015, -0.2);
  g.add(shadow);

  // Tabletop (walnut)
  const top = new THREE.Mesh(geos.box1, mats.walnutWood);
  top.scale.set(1.9, 0.07, 0.95);
  top.position.set(0, 0.76, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Brushed gold front edge inlay
  const inlay = new THREE.Mesh(geos.box1, mats.brushedGold);
  inlay.scale.set(1.91, 0.025, 0.96);
  inlay.position.set(0, 0.73, 0);
  g.add(inlay);

  // 4 sleek metal legs
  [
    [-0.86, -0.4],
    [0.86, -0.4],
    [-0.86, 0.4],
    [0.86, 0.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(geos.box1, mats.darkBronze);
    leg.scale.set(0.055, 0.72, 0.055);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = true;
    g.add(leg);
  });

  // Side drawer pedestal
  const ped = new THREE.Mesh(geos.box1, mats.wallInterior);
  ped.scale.set(0.42, 0.64, 0.76);
  ped.position.set(0.64, 0.32, 0);
  ped.castShadow = true;
  g.add(ped);

  // Dual curved-feel monitors
  [-0.36, 0.36].forEach((mx, idx) => {
    const stand = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
    stand.scale.set(0.05, 0.22, 0.05);
    stand.position.set(mx, 0.89, 0.24);
    g.add(stand);

    const bezel = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
    bezel.scale.set(0.66, 0.38, 0.03);
    bezel.position.set(mx, 1.04, 0.22);
    bezel.rotation.y = idx === 0 ? 0.16 : -0.16;
    bezel.castShadow = true;
    g.add(bezel);

    const screen = new THREE.Mesh(geos.box1, screenMat);
    screen.scale.set(0.62, 0.34, 0.01);
    screen.position.set(mx, 1.04, 0.203);
    screen.rotation.y = idx === 0 ? 0.16 : -0.16;
    g.add(screen);
  });

  // Keyboard & mouse pad
  const pad = new THREE.Mesh(geos.box1, mats.charcoalFabric);
  pad.scale.set(0.68, 0.01, 0.28);
  pad.position.set(-0.08, 0.8, -0.16);
  g.add(pad);

  const kb = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
  kb.scale.set(0.42, 0.018, 0.14);
  kb.position.set(-0.12, 0.81, -0.16);
  g.add(kb);

  // Brass architectural desk lamp
  const lampBase = new THREE.Mesh(geos.cyl1, mats.brushedGold);
  lampBase.scale.set(0.08, 0.03, 0.08);
  lampBase.position.set(-0.74, 0.81, 0.24);
  g.add(lampBase);

  const lampStem = new THREE.Mesh(geos.cyl1, mats.brushedGold);
  lampStem.scale.set(0.016, 0.36, 0.016);
  lampStem.position.set(-0.74, 0.99, 0.24);
  g.add(lampStem);

  const lampShade = new THREE.Mesh(geos.box1, mats.brushedGold);
  lampShade.scale.set(0.2, 0.04, 0.08);
  lampShade.position.set(-0.68, 1.17, 0.2);
  g.add(lampShade);

  // Chair positioned at z = -0.78 facing +Z
  const chair = createErgonomicChair(mats, geos, false);
  chair.position.set(0, 0, -0.78);
  g.add(chair);

  return g;
}

/**
 * Grand CEO Executive Desk + credenza + visitor chairs.
 */
export function createExecutiveSuiteDesk(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  // Luxury emerald rug underneath
  const rug = new THREE.Mesh(geos.box1, mats.emeraldVelvet);
  rug.scale.set(4.8, 0.025, 3.8);
  rug.position.set(0, 0.012, 0.2);
  rug.receiveShadow = true;
  g.add(rug);

  const rugBorder = new THREE.Mesh(geos.box1, mats.brushedGold);
  rugBorder.scale.set(4.86, 0.018, 3.86);
  rugBorder.position.set(0, 0.008, 0.2);
  g.add(rugBorder);

  // Main executive desk
  const top = new THREE.Mesh(geos.box1, mats.walnutWood);
  top.scale.set(3.2, 0.09, 1.35);
  top.position.set(0, 0.78, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const base = new THREE.Mesh(geos.box1, mats.wallEmeraldAccent);
  base.scale.set(2.7, 0.73, 1.05);
  base.position.set(0, 0.365, 0.05);
  base.castShadow = true;
  g.add(base);

  const goldTrim = new THREE.Mesh(geos.box1, mats.brushedGold);
  goldTrim.scale.set(2.74, 0.06, 1.08);
  goldTrim.position.set(0, 0.05, 0.05);
  g.add(goldTrim);

  // Wide curved-style executive command monitor
  const mon = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
  mon.scale.set(1.25, 0.48, 0.04);
  mon.position.set(0, 1.08, 0.28);
  g.add(mon);

  const scr = new THREE.Mesh(geos.box1, mats.screenMeeting);
  scr.scale.set(1.18, 0.42, 0.01);
  scr.position.set(0, 1.08, 0.255);
  g.add(scr);

  // Executive leather chair behind desk
  const ceoChair = createErgonomicChair(mats, geos, true);
  ceoChair.position.set(0, 0, -1.0);
  g.add(ceoChair);

  // Two visitor armchairs in front of desk
  [-0.85, 0.85].forEach((vx) => {
    const vChair = createErgonomicChair(mats, geos, false);
    vChair.position.set(vx, 0, 1.45);
    vChair.rotation.y = Math.PI;
    g.add(vChair);
  });

  return g;
}

/**
 * Reception Counter in curved-chamfered emerald marble & brushed gold.
 */
export function createReceptionCounter(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(geos.box1, mats.emeraldMarbleFloor);
  body.scale.set(4.4, 1.06, 0.95);
  body.position.set(0, 0.53, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Gold horizontal inlay strips
  [0.14, 0.96].forEach((y) => {
    const strip = new THREE.Mesh(geos.box1, mats.brushedGold);
    strip.scale.set(4.46, 0.04, 0.99);
    strip.position.set(0, y, 0);
    g.add(strip);
  });

  // Top marble counter overhang
  const counterTop = new THREE.Mesh(geos.box1, mats.creamLeather);
  counterTop.scale.set(4.6, 0.07, 1.15);
  counterTop.position.set(0, 1.09, 0);
  counterTop.castShadow = true;
  g.add(counterTop);

  // Concierge terminal monitor
  const mon = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
  mon.scale.set(0.62, 0.36, 0.03);
  mon.position.set(0.9, 1.32, 0.05);
  g.add(mon);

  const scr = new THREE.Mesh(geos.box1, mats.screenOperations);
  scr.scale.set(0.58, 0.32, 0.01);
  scr.position.set(0.9, 1.32, 0.03);
  g.add(scr);

  // Brass desk sculpture
  const globe = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 1),
    mats.brushedGold
  );
  globe.position.set(-1.3, 1.32, 0.05);
  g.add(globe);

  return g;
}

/**
 * Grand 10-seat Conference Table for the Meeting Room.
 */
export function createConferenceTable(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  // Emerald rug under conference table
  const rug = new THREE.Mesh(geos.box1, mats.emeraldVelvet);
  rug.scale.set(4.8, 0.025, 7.6);
  rug.position.set(0, 0.012, 0);
  rug.receiveShadow = true;
  g.add(rug);

  // Pedestals
  [-1.8, 1.8].forEach((pz) => {
    const ped = new THREE.Mesh(geos.cyl1, mats.brushedGold);
    ped.scale.set(0.45, 0.72, 0.45);
    ped.position.set(0, 0.36, pz);
    ped.castShadow = true;
    g.add(ped);
  });

  // Tabletop
  const top = new THREE.Mesh(geos.box1, mats.walnutWood);
  top.scale.set(2.2, 0.08, 5.8);
  top.position.set(0, 0.76, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Center brushed gold runner strip
  const runner = new THREE.Mesh(geos.box1, mats.brushedGold);
  runner.scale.set(0.32, 0.015, 5.1);
  runner.position.set(0, 0.805, 0);
  g.add(runner);

  // 10 chairs: 1 head (North -Z), 4 West, 4 East, 1 foot (South +Z)
  const headChair = createErgonomicChair(mats, geos, true);
  headChair.position.set(0, 0, -3.25);
  headChair.rotation.y = 0;
  g.add(headChair);

  const footChair = createErgonomicChair(mats, geos, false);
  footChair.position.set(0, 0, 3.15);
  footChair.rotation.y = Math.PI;
  g.add(footChair);

  [-1.8, -0.5, 0.8, 2.1].forEach((cz) => {
    const leftC = createErgonomicChair(mats, geos, false);
    leftC.position.set(-1.55, 0, cz);
    leftC.rotation.y = Math.PI / 2;
    g.add(leftC);

    const rightC = createErgonomicChair(mats, geos, false);
    rightC.position.set(1.55, 0, cz);
    rightC.rotation.y = -Math.PI / 2;
    g.add(rightC);
  });

  return g;
}

/**
 * Luxury indoor plant in emerald & gold planter (5-8 composite parts).
 */
export function createIndoorPlant(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();

  const pot = new THREE.Mesh(geos.cyl1, mats.plantPot);
  pot.scale.set(0.32, 0.48, 0.32);
  pot.position.y = 0.24;
  pot.castShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(geos.cyl1, mats.brushedGold);
  rim.scale.set(0.335, 0.05, 0.335);
  rim.position.y = 0.46;
  g.add(rim);

  const soil = new THREE.Mesh(geos.cyl1, mats.soil);
  soil.scale.set(0.28, 0.04, 0.28);
  soil.position.y = 0.45;
  g.add(soil);

  const trunk = new THREE.Mesh(geos.cyl1, mats.walnutWood);
  trunk.scale.set(0.05, 0.85, 0.05);
  trunk.position.y = 0.85;
  g.add(trunk);

  // Leaf canopy clusters
  const leafGeo = new THREE.DodecahedronGeometry(0.26, 0);
  const offsets = [
    [0, 1.38, 0, 1.15],
    [-0.22, 1.18, 0.14, 0.85],
    [0.24, 1.22, -0.1, 0.9],
    [0.05, 1.15, 0.25, 0.78],
    [-0.14, 1.28, -0.22, 0.82],
  ];
  offsets.forEach(([ox, oy, oz, s]) => {
    const frond = new THREE.Mesh(leafGeo, mats.plantLeaf);
    frond.position.set(ox, oy, oz);
    frond.scale.set(s, s * 0.85, s);
    frond.castShadow = true;
    g.add(frond);
  });

  g.scale.setScalar(scale);
  return g;
}

/**
 * Luxury lounge sofa + gold-trimmed marble coffee table.
 */
export function createLoungeSet(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  // Sofa base
  const base = new THREE.Mesh(geos.box1, mats.brushedGold);
  base.scale.set(2.2, 0.12, 0.9);
  base.position.set(0, 0.08, 0);
  g.add(base);

  const cushion = new THREE.Mesh(geos.box1, mats.emeraldVelvet);
  cushion.scale.set(2.14, 0.28, 0.84);
  cushion.position.set(0, 0.28, 0);
  cushion.castShadow = true;
  g.add(cushion);

  const backrest = new THREE.Mesh(geos.box1, mats.emeraldVelvet);
  backrest.scale.set(2.14, 0.44, 0.22);
  backrest.position.set(0, 0.56, -0.32);
  backrest.castShadow = true;
  g.add(backrest);

  [-0.98, 0.98].forEach((ax) => {
    const arm = new THREE.Mesh(geos.box1, mats.emeraldVelvet);
    arm.scale.set(0.18, 0.34, 0.84);
    arm.position.set(ax, 0.45, 0);
    g.add(arm);
  });

  // Coffee table in front
  const tBase = new THREE.Mesh(geos.cyl1, mats.brushedGold);
  tBase.scale.set(0.32, 0.34, 0.32);
  tBase.position.set(0, 0.17, 1.15);
  g.add(tBase);

  const tTop = new THREE.Mesh(geos.cyl1, mats.creamLeather);
  tTop.scale.set(0.62, 0.05, 0.62);
  tTop.position.set(0, 0.36, 1.15);
  tTop.castShadow = true;
  g.add(tTop);

  return g;
}

/**
 * High-tech wall command screen / BI telemetry board.
 */
export function createWallDisplay(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos,
  screenMat: THREE.MeshStandardMaterial,
  width = 3.2,
  height = 1.6
): THREE.Group {
  const g = new THREE.Group();

  const frame = new THREE.Mesh(geos.box1, mats.brushedGold);
  frame.scale.set(width + 0.14, height + 0.14, 0.08);
  g.add(frame);

  const panel = new THREE.Mesh(geos.box1, screenMat);
  panel.scale.set(width, height, 0.095);
  g.add(panel);

  return g;
}

/**
 * Operations server/telemetry rack with subtle emerald/gold status strips.
 */
export function createServerRack(
  mats: HQMaterialsLibrary,
  geos: SharedFurnitureGeos
): THREE.Group {
  const g = new THREE.Group();

  const cabinet = new THREE.Mesh(geos.box1, mats.matteBlackMetal);
  cabinet.scale.set(0.85, 2.1, 0.75);
  cabinet.position.y = 1.05;
  cabinet.castShadow = true;
  g.add(cabinet);

  for (let i = 0; i < 4; i++) {
    const strip = new THREE.Mesh(geos.box1, mats.screenOperations);
    strip.scale.set(0.68, 0.06, 0.02);
    strip.position.set(0, 0.55 + i * 0.4, 0.38);
    g.add(strip);
  }

  const topTrim = new THREE.Mesh(geos.box1, mats.brushedGold);
  topTrim.scale.set(0.88, 0.04, 0.78);
  topTrim.position.y = 2.11;
  g.add(topTrim);

  return g;
}
