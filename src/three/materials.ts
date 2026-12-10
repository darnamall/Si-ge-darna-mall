import * as THREE from 'three';

export interface HQMaterialsLibrary {
  emeraldMarbleFloor: THREE.MeshStandardMaterial;
  travertineFloor: THREE.MeshStandardMaterial;
  corridorFloor: THREE.MeshStandardMaterial;
  terraceBase: THREE.MeshStandardMaterial;
  wallExterior: THREE.MeshStandardMaterial;
  wallInterior: THREE.MeshStandardMaterial;
  wallEmeraldAccent: THREE.MeshStandardMaterial;
  walnutWood: THREE.MeshStandardMaterial;
  brushedGold: THREE.MeshPhysicalMaterial;
  darkBronze: THREE.MeshStandardMaterial;
  glassPartition: THREE.MeshPhysicalMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  emeraldVelvet: THREE.MeshStandardMaterial;
  charcoalFabric: THREE.MeshStandardMaterial;
  creamLeather: THREE.MeshStandardMaterial;
  matteBlackMetal: THREE.MeshStandardMaterial;
  plantLeaf: THREE.MeshStandardMaterial;
  plantPot: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  warmLightGlow: THREE.MeshBasicMaterial;
  screenMarketing: THREE.MeshStandardMaterial;
  screenAnalytics: THREE.MeshStandardMaterial;
  screenSupport: THREE.MeshStandardMaterial;
  screenOperations: THREE.MeshStandardMaterial;
  screenMeeting: THREE.MeshStandardMaterial;
  receptionLogoMat: THREE.MeshStandardMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  createSignMaterial: (title: string, subtitle: string, accent?: string) => THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createEmeraldMarbleTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#072a20';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile grid
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Organic emerald & gold marble veins
  for (let v = 0; v < 22; v++) {
    ctx.beginPath();
    let x = (v * 73) % 512;
    let y = (v * 137) % 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += Math.sin(v + s * 0.9) * 48 + 26;
      y += Math.cos(v * 1.3 + s) * 42 + 18;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(212, 175, 55, 0.18)' : 'rgba(20, 120, 88, 0.24)';
    ctx.lineWidth = v % 3 === 0 ? 1.4 : 3.2;
    ctx.stroke();
  }
  return finalizeTexture(canvas, anisotropy, 3, 3);
}

function createTravertineTexture(anisotropy: number, baseHex: string, lineHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stone grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, y, 18, 2);
  }

  // Architectural tiles
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  return finalizeTexture(canvas, anisotropy, 5, 5);
}

function createWalnutTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const shade = 0.04 + (Math.sin(y * 0.14) + 1) * 0.03;
    ctx.fillStyle = y % 6 === 0 ? `rgba(20, 10, 5, ${shade + 0.08})` : `rgba(110, 68, 38, ${shade})`;
    ctx.fillRect(0, y, 256, 2);
  }
  return finalizeTexture(canvas, anisotropy, 1, 1);
}

function createScreenCanvasTexture(
  mode: 'marketing' | 'analytics' | 'support' | 'operations' | 'meeting',
  anisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 288);
  ctx.fillStyle = '#041612';
  ctx.fillRect(0, 0, 512, 288);

  // Subtle grid
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 288);
    ctx.stroke();
  }
  for (let y = 0; y < 288; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = '#0a3328';
  ctx.fillRect(0, 0, 512, 38);
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 16px sans-serif';
  const titles: Record<typeof mode, string> = {
    marketing: 'DARNA MALL · MARKETING STUDIO',
    analytics: 'DARNA MALL · BI & CONVERSION',
    support: 'DARNA MALL · SUPPORT & SLA',
    operations: 'DARNA MALL · CENTRE OPÉRATIONS',
    meeting: 'DARNA MALL HQ · CONSEIL EXÉCUTIF',
  };
  ctx.fillText(titles[mode], 18, 25);

  if (mode === 'analytics' || mode === 'marketing') {
    // Bar chart + trend line
    const bars = [95, 130, 110, 165, 190, 172, 215];
    bars.forEach((h, idx) => {
      const bx = 36 + idx * 62;
      const by = 245 - h;
      ctx.fillStyle = idx === bars.length - 1 ? '#d4af37' : '#10b981';
      ctx.fillRect(bx, by, 34, h);
    });
    ctx.strokeStyle = '#f3e5ab';
    ctx.lineWidth = 3;
    ctx.beginPath();
    bars.forEach((h, idx) => {
      const px = 53 + idx * 62;
      const py = 235 - h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  } else if (mode === 'operations') {
    // Hub nodes & logistics routes
    const nodes = [
      [110, 150],
      [256, 110],
      [395, 160],
      [190, 225],
      [340, 230],
    ];
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    nodes.forEach(([x1, y1], i) => {
      const [x2, y2] = nodes[(i + 1) % nodes.length];
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = i === 1 ? '#d4af37' : '#10b981';
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (mode === 'support') {
    // Ticket SLA gauges
    [130, 256, 382].forEach((cx, i) => {
      ctx.strokeStyle = '#0d4a3a';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, 160, 44, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = i === 1 ? '#d4af37' : '#10b981';
      ctx.beginPath();
      ctx.arc(cx, 160, 44, -Math.PI / 2, Math.PI * (0.9 + i * 0.25));
      ctx.stroke();
    });
  } else {
    // Executive meeting summary slide
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.fillRect(28, 60, 210, 190);
    ctx.fillRect(268, 60, 216, 190);
    ctx.fillStyle = '#f3e5ab';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('CROISSANCE +31%', 48, 106);
    ctx.fillText('CSAT 98.1%', 288, 106);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '15px sans-serif';
    ctx.fillText('9 Agents IA Synchronisés', 48, 146);
    ctx.fillText('SLA Logistique 97.4%', 288, 146);
    ctx.fillText('3 Décisions à valider', 48, 184);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createReceptionLogoTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.fillStyle = '#05271e';
  ctx.fillRect(0, 0, 1024, 256);

  // Gold border frame
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 988, 220);

  ctx.fillStyle = '#d4af37';
  ctx.textAlign = 'center';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('DARNA MALL HQ', 512, 132);

  ctx.fillStyle = '#a7f3d0';
  ctx.font = '600 24px sans-serif';
  ctx.fillText('SIÈGE SOCIAL VIRTUEL · DIRECTION & OPÉRATIONS IA', 512, 188);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.20)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHQMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): HQMaterialsLibrary {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const disposables: (THREE.Material | THREE.Texture)[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  const emeraldMarbleTex = trackTex(createEmeraldMarbleTexture(maxAniso));
  const travertineTex = trackTex(
    createTravertineTexture(maxAniso, '#1e2c27', 'rgba(212, 175, 55, 0.14)')
  );
  const corridorTex = trackTex(
    createTravertineTexture(maxAniso, '#132620', 'rgba(212, 175, 55, 0.25)')
  );
  const walnutTex = trackTex(createWalnutTexture(maxAniso));
  const receptionTex = trackTex(createReceptionLogoTexture(maxAniso));
  const contactShadowTex = trackTex(createContactShadowTexture());

  const scrMktTex = trackTex(createScreenCanvasTexture('marketing', maxAniso));
  const scrAnaTex = trackTex(createScreenCanvasTexture('analytics', maxAniso));
  const scrSupTex = trackTex(createScreenCanvasTexture('support', maxAniso));
  const scrOpsTex = trackTex(createScreenCanvasTexture('operations', maxAniso));
  const scrMtgTex = trackTex(createScreenCanvasTexture('meeting', maxAniso));

  const makeScreenMat = (tex: THREE.CanvasTexture) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.22,
        metalness: 0.1,
      })
    );

  const createSignMaterial = (title: string, subtitle: string, accent = '#d4af37') => {
    const [canvas, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = '#06261d';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(title, 256, 62);

    ctx.fillStyle = '#d1fae5';
    ctx.font = '500 20px sans-serif';
    ctx.fillText(subtitle, 256, 98);

    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;

    return trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.25,
      })
    );
  };

  const lib: HQMaterialsLibrary = {
    emeraldMarbleFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: emeraldMarbleTex,
        roughness: 0.24,
        metalness: 0.12,
      })
    ),
    travertineFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: travertineTex,
        roughness: 0.58,
        metalness: 0.05,
      })
    ),
    corridorFloor: trackMat(
      new THREE.MeshStandardMaterial({
        map: corridorTex,
        roughness: 0.34,
        metalness: 0.12,
      })
    ),
    terraceBase: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b1613,
        roughness: 0.78,
        metalness: 0.08,
      })
    ),
    wallExterior: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x162923,
        roughness: 0.55,
        metalness: 0.12,
      })
    ),
    wallInterior: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x20352e,
        roughness: 0.62,
        metalness: 0.06,
      })
    ),
    wallEmeraldAccent: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        roughness: 0.38,
        metalness: 0.15,
      })
    ),
    walnutWood: trackMat(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.42,
        metalness: 0.06,
      })
    ),
    brushedGold: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd4af37,
        metalness: 0.92,
        roughness: 0.22,
        anisotropy: 0.7,
        clearcoat: 0.25,
      })
    ),
    darkBronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2b2620,
        metalness: 0.78,
        roughness: 0.32,
      })
    ),
    glassPartition: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xa7f3d0,
        metalness: 0.05,
        roughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.28 : 0.92,
        ior: 1.5,
        thickness: 0.2,
        depthWrite: false,
      })
    ),
    windowGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        metalness: 0.1,
        roughness: 0.06,
        transmission: isSoftwareGl ? 0 : 0.65,
        transparent: true,
        opacity: isSoftwareGl ? 0.32 : 0.88,
        ior: 1.52,
        depthWrite: false,
      })
    ),
    emeraldVelvet: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x065f46,
        roughness: 0.82,
        metalness: 0.04,
      })
    ),
    charcoalFabric: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x222927,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    creamLeather: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe7dfd1,
        roughness: 0.45,
        metalness: 0.05,
      })
    ),
    matteBlackMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x151918,
        roughness: 0.42,
        metalness: 0.75,
      })
    ),
    plantLeaf: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 0.56,
        metalness: 0.02,
      })
    ),
    plantPot: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x122620,
        roughness: 0.38,
        metalness: 0.18,
      })
    ),
    soil: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2d1f16,
        roughness: 0.95,
        metalness: 0,
      })
    ),
    warmLightGlow: trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
      })
    ),
    screenMarketing: makeScreenMat(scrMktTex),
    screenAnalytics: makeScreenMat(scrAnaTex),
    screenSupport: makeScreenMat(scrSupTex),
    screenOperations: makeScreenMat(scrOpsTex),
    screenMeeting: makeScreenMat(scrMtgTex),
    receptionLogoMat: trackMat(
      new THREE.MeshStandardMaterial({
        map: receptionTex,
        emissiveMap: receptionTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.42,
        roughness: 0.3,
        metalness: 0.25,
      })
    ),
    contactShadowMat: trackMat(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      })
    ),
    createSignMaterial,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };

  return lib;
}
