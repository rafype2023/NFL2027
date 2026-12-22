import * as THREE from "three";
import { NFL_TEAMS, NFLTeam } from "@/lib/nflTeams";
import { MatchId } from "@/lib/nflEngine";

export interface HelmetSlotDescriptor {
  slotKey: string;
  matchId: MatchId;
  positionType: "top" | "bottom";
  x: number;
  z: number;
  facing: "left" | "right";
  conference: "AFC" | "NFC" | "NFL";
}

// Cached team logo textures so each NFL team logo loads once and maps onto both sides of its 3D helmet!
const logoTextureCache = new Map<string, THREE.Texture>();

function getTeamDecalTexture(team: NFLTeam): THREE.Texture {
  const existing = logoTextureCache.get(team.id);
  if (existing) return existing;

  // Create fallback canvas immediately with team colors + abbr, then paint real logo image when loaded!
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const drawFallback = () => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.fillStyle = team.primary;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 78px 'Arial Black', Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(team.abbr, 128, 134);
  };
  drawFallback();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  logoTextureCache.set(team.id, tex);

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(img, 16, 16, 224, 224);
    tex.needsUpdate = true;
  };
  img.src = team.logo;

  return tex;
}

/**
 * Builds a complete 3D PBR Metallic NFL Helmet sitting on a beveled 3D Pedestal!
 * Native orientation faces +X (RIGHT); rotate Y by Math.PI to face -X (LEFT, NFC side).
 */
export function createHelmetPedestalMesh(
  slotKey: string,
  facing: "left" | "right"
): {
  root: THREE.Group;
  helmetRig: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  pillarMat: THREE.MeshStandardMaterial;
  shellMat: THREE.MeshPhysicalMaterial;
  stripeMat: THREE.MeshStandardMaterial;
  maskMat: THREE.MeshStandardMaterial;
  decalLeftMat: THREE.MeshBasicMaterial;
  decalRightMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
} {
  const root = new THREE.Group();
  root.name = `slot-${slotKey}`;

  // 1. 3D Beveled Dark-Gold / Obsidian Pedestal Base on the Turf
  const baseOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.85, 0.55, 28),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.25,
    })
  );
  baseOuter.position.y = 0.28;
  baseOuter.castShadow = true;
  baseOuter.receiveShadow = true;
  root.add(baseOuter);

  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x000000,
    emissiveIntensity: 0,
    metalness: 0.88,
    roughness: 0.2,
  });
  const baseInner = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 3.2, 0.48, 28),
    pillarMat
  );
  baseInner.position.y = 0.65;
  baseInner.castShadow = true;
  root.add(baseInner);

  // Glowing LED Selection Ring around pedestal
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.05, 3.55, 32),
    ringMat
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.58;
  root.add(ring);

  // 2. Sculpted 3D Football Helmet Group
  const helmetRig = new THREE.Group();
  helmetRig.position.y = 2.85;
  if (facing === "left") {
    helmetRig.rotation.y = Math.PI;
  }
  root.add(helmetRig);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.58,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  // Main Helmet Dome (sculpted football shell)
  const domeGeo = new THREE.SphereGeometry(
    2.1,
    32,
    24,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.77
  );
  domeGeo.scale(1.14, 1.04, 0.96);
  const dome = new THREE.Mesh(domeGeo, shellMat);
  dome.castShadow = true;
  helmetRig.add(dome);

  // Jaw Cheek Guards (left & right lower side flaps)
  const cheekGeo = new THREE.BoxGeometry(1.45, 1.25, 0.42);
  for (const zSide of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, shellMat);
    cheek.position.set(0.55, -0.75, zSide * 1.72);
    cheek.rotation.z = -0.18;
    cheek.rotation.y = zSide * -0.22;
    cheek.castShadow = true;
    helmetRig.add(cheek);

    // Dark Earhole Accent
    const ear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.48, 14),
      new THREE.MeshBasicMaterial({ color: 0x050811 })
    );
    ear.rotation.x = Math.PI / 2;
    ear.position.set(0.18, -0.62, zSide * 1.76);
    helmetRig.add(ear);
  }

  // Dark Interior Helmet Padding Core
  const innerDark = new THREE.Mesh(
    new THREE.SphereGeometry(1.82, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.9 })
  );
  innerDark.position.set(-0.08, -0.15, 0);
  helmetRig.add(innerDark);

  // Center Crown Racing Stripe over Top of Helmet
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.45,
    roughness: 0.25,
  });
  const stripeArc = new THREE.Mesh(
    new THREE.TorusGeometry(2.04, 0.24, 10, 28, Math.PI * 1.08),
    stripeMat
  );
  stripeArc.scale.set(1.14, 1.03, 1);
  stripeArc.rotation.z = -0.12;
  helmetRig.add(stripeArc);

  // Curved Skin-Tight 3D Spherical Team Logo Decals (both +Z and -Z sides for 360° viewing!)
  const decalLeftMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const decalRightMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  // +Z side curved decal patch (visible from front isometric view on AFC helmets)
  const decalPosZGeo = new THREE.SphereGeometry(
    2.118,
    18,
    18,
    Math.PI * 0.24,
    Math.PI * 0.5,
    Math.PI * 0.17,
    Math.PI * 0.44
  );
  decalPosZGeo.scale(1.14, 1.04, 0.96);
  const decalPosZ = new THREE.Mesh(decalPosZGeo, decalRightMat);
  helmetRig.add(decalPosZ);

  // -Z side curved decal patch (visible from front isometric view on NFC helmets & 360° back view!)
  const decalNegZGeo = new THREE.SphereGeometry(
    2.118,
    18,
    18,
    Math.PI * 1.26,
    Math.PI * 0.5,
    Math.PI * 0.17,
    Math.PI * 0.44
  );
  decalNegZGeo.scale(1.14, 1.04, 0.96);
  const decalNegZ = new THREE.Mesh(decalNegZGeo, decalLeftMat);
  helmetRig.add(decalNegZ);

  // Smoked 3D Polycarbonate Visor
  const visorGeo = new THREE.CylinderGeometry(
    1.95,
    1.95,
    0.85,
    20,
    1,
    true,
    -Math.PI * 0.28,
    Math.PI * 0.56
  );
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.3,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.rotation.y = Math.PI / 2;
  visor.position.set(0.55, 0.05, 0);
  helmetRig.add(visor);

  // 3D Tubular Facemask Cage (+X front)
  const maskMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.82,
    roughness: 0.2,
  });
  const maskGroup = new THREE.Group();
  const barHeights = [-0.22, -0.58, -0.95, -1.28];
  barHeights.forEach((by, idx) => {
    const r = 1.88 - idx * 0.1;
    const bar = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.085, 8, 20, Math.PI * 0.66),
      maskMat
    );
    bar.rotation.x = Math.PI / 2;
    bar.rotation.z = -Math.PI * 0.33;
    bar.position.set(0.68, by, 0);
    bar.castShadow = true;
    maskGroup.add(bar);
  });

  // Vertical facemask center & side guards
  for (const ang of [-0.42, 0, 0.42]) {
    const vx = 0.68 + Math.cos(ang) * 1.76;
    const vz = Math.sin(ang) * 1.76;
    const vBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.18, 8),
      maskMat
    );
    vBar.position.set(vx, -0.75, vz);
    vBar.rotation.z = 0.16;
    maskGroup.add(vBar);
  }
  helmetRig.add(maskGroup);

  // Invisible generous Raycast Hit Cylinder so clicking anywhere on helmet or pedestal is effortless!
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(4.1, 4.1, 6.4, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 3.1;
  hitProxy.userData = { slotKey };
  root.add(hitProxy);

  return {
    root,
    helmetRig,
    ringMat,
    pillarMat,
    shellMat,
    stripeMat,
    maskMat,
    decalLeftMat,
    decalRightMat,
    hitProxy,
  };
}

/**
 * Applies a specific NFL team's metallic paint, decals, and selection state to a 3D helmet rig
 * (or renders the Mirror-Silver Mystery Chrome Helmet when teamId is null/TBD!)
 */
export function updateHelmetVisualState(
  item: ReturnType<typeof createHelmetPedestalMesh>,
  teamId: string | null | undefined,
  state: {
    isSelected: boolean;
    isDefeated: boolean;
    isHover: boolean;
    isInteractive: boolean;
  }
) {
  const team = teamId ? NFL_TEAMS[teamId] : null;

  if (team) {
    item.shellMat.color.set(team.helmetShell);
    item.shellMat.metalness = 0.52;
    item.shellMat.roughness = 0.16;
    item.stripeMat.color.set(team.stripeColor);
    item.maskMat.color.set(team.facemask);

    const logoTex = getTeamDecalTexture(team);
    item.decalLeftMat.map = logoTex;
    item.decalLeftMat.opacity = state.isDefeated ? 0.45 : 1;
    item.decalLeftMat.needsUpdate = true;

    item.decalRightMat.map = logoTex;
    item.decalRightMat.opacity = state.isDefeated ? 0.45 : 1;
    item.decalRightMat.needsUpdate = true;
  } else {
    // Mirror-Silver Mystery Chrome Helmet (just like Isometric 3d.png!)
    item.shellMat.color.set(0xd8e0ea);
    item.shellMat.metalness = 0.92;
    item.shellMat.roughness = 0.12;
    item.stripeMat.color.set(0x94a3b8);
    item.maskMat.color.set(0xcbd5e1);
    item.decalLeftMat.opacity = 0;
    item.decalRightMat.opacity = 0;
  }

  if (state.isSelected) {
    item.ringMat.color.set(0xfbbf24);
    item.ringMat.opacity = 1.0;
    item.pillarMat.color.set(team ? team.primary : 0xf59e0b);
    item.pillarMat.emissive.set(0xf59e0b);
    item.pillarMat.emissiveIntensity = 0.55;
  } else if (state.isHover && state.isInteractive) {
    item.ringMat.color.set(0x38bdf8);
    item.ringMat.opacity = 0.95;
    item.pillarMat.color.set(0x334155);
    item.pillarMat.emissive.set(0x38bdf8);
    item.pillarMat.emissiveIntensity = 0.35;
  } else if (state.isDefeated) {
    item.ringMat.color.set(0x475569);
    item.ringMat.opacity = 0.2;
    item.pillarMat.color.set(0x0f172a);
    item.pillarMat.emissiveIntensity = 0;
  } else {
    item.ringMat.color.set(state.isInteractive ? 0xf59e0b : 0x64748b);
    item.ringMat.opacity = state.isInteractive ? 0.55 : 0.25;
    item.pillarMat.color.set(0x1e293b);
    item.pillarMat.emissiveIntensity = 0;
  }
}

/**
 * Builds the centerpiece 3D Sterling-Silver Chrome Vince Lombardi Trophy at the 50-Yard Line!
 */
export function createLombardiTrophyMesh(): {
  trophyGroup: THREE.Group;
  footballGroup: THREE.Group;
  auraRingMat: THREE.MeshBasicMaterial;
  baseGlowMat: THREE.MeshStandardMaterial;
} {
  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(0, 0, -1.5);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 1.0,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const baseGlowMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    metalness: 0.9,
    roughness: 0.18,
  });

  // Ground Glowing Golden Aura Disk at Midfield 50-yd line
  const auraRingMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(6.6, 8.8, 48),
    auraRingMat
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.08;
  trophyGroup.add(auraRing);

  // Lower & Upper Chrome/Gold Double Tier Pedestal (matches Isometric 3d.png!)
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(6.4, 6.8, 1.5, 40),
    chromeMat
  );
  tier1.position.y = 0.75;
  tier1.castShadow = true;
  tier1.receiveShadow = true;
  trophyGroup.add(tier1);

  const goldBand = new THREE.Mesh(
    new THREE.CylinderGeometry(6.55, 6.55, 0.35, 40),
    baseGlowMat
  );
  goldBand.position.y = 1.45;
  trophyGroup.add(goldBand);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.8, 5.4, 1.3, 40),
    chromeMat
  );
  tier2.position.y = 2.15;
  tier2.castShadow = true;
  trophyGroup.add(tier2);

  // Sculpted 3-Sided Concave Silver Lombardi Column
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 3.25, 13.5, 3),
    chromeMat
  );
  column.rotation.y = Math.PI / 6;
  column.position.y = 9.2;
  column.castShadow = true;
  trophyGroup.add(column);

  // NFL Shield Plaque on front of Trophy Column (+Z face)
  const shieldCanvas = document.createElement("canvas");
  shieldCanvas.width = 256;
  shieldCanvas.height = 256;
  const sctx = shieldCanvas.getContext("2d")!;
  sctx.fillStyle = "#0f172a";
  sctx.strokeStyle = "#f8fafc";
  sctx.lineWidth = 14;
  sctx.beginPath();
  sctx.moveTo(128, 18);
  sctx.lineTo(222, 54);
  sctx.lineTo(222, 158);
  sctx.quadraticCurveTo(222, 218, 128, 242);
  sctx.quadraticCurveTo(34, 218, 34, 158);
  sctx.lineTo(34, 54);
  sctx.closePath();
  sctx.fill();
  sctx.stroke();
  sctx.fillStyle = "#1e3a8a";
  sctx.fillRect(46, 56, 164, 52);
  sctx.fillStyle = "#ffffff";
  sctx.font = "900 72px Impact, 'Arial Black', sans-serif";
  sctx.textAlign = "center";
  sctx.textBaseline = "middle";
  sctx.fillText("NFL", 128, 166);
  const shieldTex = new THREE.CanvasTexture(shieldCanvas);
  shieldTex.colorSpace = THREE.SRGBColorSpace;

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.9),
    new THREE.MeshBasicMaterial({ map: shieldTex, transparent: true })
  );
  plaque.position.set(0, 8.8, 1.52);
  plaque.rotation.x = -0.14;
  trophyGroup.add(plaque);

  // Tilted 3D Sterling Silver Football at the Top!
  const footballGroup = new THREE.Group();
  footballGroup.position.set(0, 17.2, 0.2);
  footballGroup.rotation.z = 0.52;
  footballGroup.rotation.x = 0.16;

  // Prolate spheroid football shape using LatheGeometry!
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const t = (i / 28) * Math.PI;
    const r = Math.pow(Math.sin(t), 0.78) * 2.55;
    const y = -Math.cos(t) * 4.45;
    pts.push(new THREE.Vector2(r, y));
  }
  const ballGeo = new THREE.LatheGeometry(pts, 36);
  ballGeo.rotateZ(Math.PI / 2);
  const ballMesh = new THREE.Mesh(ballGeo, chromeMat);
  ballMesh.castShadow = true;
  footballGroup.add(ballMesh);

  // Raised 3D Silver Laces along top seam of the football
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.14, 0.16),
    chromeMat
  );
  spine.position.set(0, 2.52, 0);
  footballGroup.add(spine);

  for (let lx = -1.2; lx <= 1.2; lx += 0.48) {
    const crossLace = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.75),
      chromeMat
    );
    crossLace.position.set(lx, 2.5, 0);
    footballGroup.add(crossLace);
  }

  trophyGroup.add(footballGroup);

  return { trophyGroup, footballGroup, auraRingMat, baseGlowMat };
}

/**
 * Defines all 26 3D Helmet Coordinates on the 100-yard field matching "Isometric 3d.png"
 * with extra breathing room for effortless clicking!
 */
export const FIELD_HELMET_SLOTS: HelmetSlotDescriptor[] = [
  // ================= AFC (LEFT HALF OF FIELD, FACING RIGHT +X) =================
  // AFC Wild Card (3 horizontal matchups between 6-yd and 18-yd lines)
  { slotKey: "AFC_WC_27:top",    matchId: "AFC_WC_27", positionType: "top",    x: -57.5, z: -22, facing: "right", conference: "AFC" },
  { slotKey: "AFC_WC_27:bottom", matchId: "AFC_WC_27", positionType: "bottom", x: -43.5, z: -22, facing: "right", conference: "AFC" },

  { slotKey: "AFC_WC_36:top",    matchId: "AFC_WC_36", positionType: "top",    x: -57.5, z: 0,   facing: "right", conference: "AFC" },
  { slotKey: "AFC_WC_36:bottom", matchId: "AFC_WC_36", positionType: "bottom", x: -43.5, z: 0,   facing: "right", conference: "AFC" },

  { slotKey: "AFC_WC_45:top",    matchId: "AFC_WC_45", positionType: "top",    x: -57.5, z: 22,  facing: "right", conference: "AFC" },
  { slotKey: "AFC_WC_45:bottom", matchId: "AFC_WC_45", positionType: "bottom", x: -43.5, z: 22,  facing: "right", conference: "AFC" },

  // AFC Divisional (2 stacked pairs around the 28-yd line)
  { slotKey: "AFC_DIV_1:top",    matchId: "AFC_DIV_1", positionType: "top",    x: -29.0, z: -21, facing: "right", conference: "AFC" },
  { slotKey: "AFC_DIV_1:bottom", matchId: "AFC_DIV_1", positionType: "bottom", x: -29.0, z: -9,  facing: "right", conference: "AFC" },

  { slotKey: "AFC_DIV_2:top",    matchId: "AFC_DIV_2", positionType: "top",    x: -29.0, z: 9,   facing: "right", conference: "AFC" },
  { slotKey: "AFC_DIV_2:bottom", matchId: "AFC_DIV_2", positionType: "bottom", x: -29.0, z: 21,  facing: "right", conference: "AFC" },

  // Final AFC (around the 38-yd line)
  { slotKey: "AFC_CONF:top",     matchId: "AFC_CONF",  positionType: "top",    x: -16.5, z: -8.5, facing: "right", conference: "AFC" },
  { slotKey: "AFC_CONF:bottom",  matchId: "AFC_CONF",  positionType: "bottom", x: -16.5, z: 8.5,  facing: "right", conference: "AFC" },

  // ================= SUPER BOWL LXI (FLANKING LOMBARDI TROPHY AT 50-YD LINE) =================
  { slotKey: "SUPER_BOWL:top",    matchId: "SUPER_BOWL", positionType: "top",    x: -7.8, z: 8.5, facing: "right", conference: "NFL" },
  { slotKey: "SUPER_BOWL:bottom", matchId: "SUPER_BOWL", positionType: "bottom", x: 7.8,  z: 8.5, facing: "left",  conference: "NFL" },

  // ================= NFC (RIGHT HALF OF FIELD, FACING LEFT -X) =================
  // Final NFC (around the 38-yd line)
  { slotKey: "NFC_CONF:top",     matchId: "NFC_CONF",  positionType: "top",    x: 16.5, z: -8.5, facing: "left", conference: "NFC" },
  { slotKey: "NFC_CONF:bottom",  matchId: "NFC_CONF",  positionType: "bottom", x: 16.5, z: 8.5,  facing: "left", conference: "NFC" },

  // NFC Divisional (2 stacked pairs around the 28-yd line)
  { slotKey: "NFC_DIV_1:top",    matchId: "NFC_DIV_1", positionType: "top",    x: 29.0, z: -21, facing: "left", conference: "NFC" },
  { slotKey: "NFC_DIV_1:bottom", matchId: "NFC_DIV_1", positionType: "bottom", x: 29.0, z: -9,  facing: "left", conference: "NFC" },

  { slotKey: "NFC_DIV_2:top",    matchId: "NFC_DIV_2", positionType: "top",    x: 29.0, z: 9,   facing: "left", conference: "NFC" },
  { slotKey: "NFC_DIV_2:bottom", matchId: "NFC_DIV_2", positionType: "bottom", x: 29.0, z: 21,  facing: "left", conference: "NFC" },

  // NFC Wild Card (3 horizontal matchups between 18-yd and 6-yd lines, matching Isometric 3d.png!)
  { slotKey: "NFC_WC_27:top",    matchId: "NFC_WC_27", positionType: "top",    x: 43.5, z: -22, facing: "left", conference: "NFC" },
  { slotKey: "NFC_WC_27:bottom", matchId: "NFC_WC_27", positionType: "bottom", x: 57.5, z: -22, facing: "left", conference: "NFC" },

  { slotKey: "NFC_WC_36:top",    matchId: "NFC_WC_36", positionType: "top",    x: 43.5, z: 0,   facing: "left", conference: "NFC" },
  { slotKey: "NFC_WC_36:bottom", matchId: "NFC_WC_36", positionType: "bottom", x: 57.5, z: 0,   facing: "left", conference: "NFC" },

  { slotKey: "NFC_WC_45:top",    matchId: "NFC_WC_45", positionType: "top",    x: 43.5, z: 22,  facing: "left", conference: "NFC" },
  { slotKey: "NFC_WC_45:bottom", matchId: "NFC_WC_45", positionType: "bottom", x: 57.5, z: 22,  facing: "left", conference: "NFC" },
];

export interface BracketPipeSegment {
  id: string;
  activeWhenAnyPicked: MatchId[];
  mesh: THREE.Mesh;
  glowMesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshBasicMaterial;
}

/**
 * Builds 3D Glowing Golden Bracket Pipes elevated right above the turf grass
 * connecting Wild Card -> Divisional -> Conference Finals -> Super Bowl LXI -> Lombardi Trophy!
 */
export function buildBracketPipesOnTurf(scene: THREE.Scene): BracketPipeSegment[] {
  const segments: BracketPipeSegment[] = [];

  const addSegment = (
    id: string,
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    activeWhenAnyPicked: MatchId[]
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) + 0.35;
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    const angle = Math.atan2(dz, dx);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.2,
    });

    const bar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.26, 0.38), mat);
    bar.position.set(cx, 0.26, cz);
    bar.rotation.y = -angle;
    scene.add(bar);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.8, 1.5), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.rotation.z = -angle;
    glow.position.set(cx, 0.06, cz);
    scene.add(glow);

    segments.push({
      id,
      activeWhenAnyPicked,
      mesh: bar,
      glowMesh: glow,
      mat,
      glowMat,
    });
  };

  // Build symmetrical golden bracket pipes for AFC (sign = -1) and NFC (sign = +1)
  for (const side of ["AFC", "NFC"] as const) {
    const s = side === "AFC" ? -1 : 1;
    const wc27 = `${side}_WC_27` as MatchId;
    const wc36 = `${side}_WC_36` as MatchId;
    const wc45 = `${side}_WC_45` as MatchId;
    const div1 = `${side}_DIV_1` as MatchId;
    const div2 = `${side}_DIV_2` as MatchId;
    const conf = `${side}_CONF` as MatchId;

    // 1. Short VS bridges between each Wild Card opponent pair
    addSegment(`${side}-wc1-vs`, s * 53.8, -22, s * 47.2, -22, [wc27]);
    addSegment(`${side}-wc2-vs`, s * 53.8, 0,   s * 47.2, 0,   [wc36]);
    addSegment(`${side}-wc3-vs`, s * 53.8, 22,  s * 47.2, 22,  [wc45]);

    // 2. Wild Card exits into Re-seed Spine at X = s * 37.5
    addSegment(`${side}-wc1-out`, s * 39.8, -22, s * 37.2, -22, [wc27]);
    addSegment(`${side}-wc2-out`, s * 39.8, 0,   s * 37.2, 0,   [wc36]);
    addSegment(`${side}-wc3-out`, s * 39.8, 22,  s * 37.2, 22,  [wc45]);
    addSegment(`${side}-wc-spine`, s * 37.2, -22, s * 37.2, 22, [wc27, wc36, wc45]);

    // Feeders from Re-seed Spine into Divisional 1 & Divisional 2 boxes
    addSegment(`${side}-reseed-d1`, s * 37.2, -15, s * 33.2, -15, [wc27, wc36, wc45]);
    addSegment(`${side}-reseed-d2`, s * 37.2, 15,  s * 33.2, 15,  [wc27, wc36, wc45]);

    // 3. Divisional Bracket Forks exiting to X = s * 22.8
    addSegment(`${side}-d1-top`, s * 25.2, -21, s * 22.8, -21, [div1]);
    addSegment(`${side}-d1-bot`, s * 25.2, -9,  s * 22.8, -9,  [div1]);
    addSegment(`${side}-d1-bar`, s * 22.8, -21, s * 22.8, -9,  [div1]);
    addSegment(`${side}-d1-to-cf`, s * 22.8, -15, s * 20.5, -8.5, [div1]);

    addSegment(`${side}-d2-top`, s * 25.2, 9,   s * 22.8, 9,   [div2]);
    addSegment(`${side}-d2-bot`, s * 25.2, 21,  s * 22.8, 21,  [div2]);
    addSegment(`${side}-d2-bar`, s * 22.8, 9,   s * 22.8, 21,  [div2]);
    addSegment(`${side}-d2-to-cf`, s * 22.8, 15,  s * 20.5, 8.5, [div2]);

    // 4. Conference Final Fork exiting to Super Bowl Finalist at X = s * 7.8
    addSegment(`${side}-cf-top`, s * 12.8, -8.5, s * 11.2, -8.5, [conf]);
    addSegment(`${side}-cf-bot`, s * 12.8, 8.5,  s * 11.2, 8.5,  [conf]);
    addSegment(`${side}-cf-bar`, s * 11.2, -8.5, s * 11.2, 8.5,  [conf]);
    addSegment(`${side}-cf-out`, s * 11.2, 8.5,  s * 7.8,  8.5,  [conf]);

    // 5. Super Bowl Finalist beam straight into Lombardi Trophy Pedestal!
    addSegment(`${side}-sb-beam`, s * 4.5, 8.5, 0, -1.0, ["SUPER_BOWL"]);
  }

  return segments;
}
