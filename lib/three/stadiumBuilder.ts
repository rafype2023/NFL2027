import * as THREE from "three";

export const FIELD_PLAY_WIDTH = 130; // 100 yards => 1.3 units per yard (-65 to +65)
export const ENDZONE_WIDTH = 13;     // 10 yards each (-78..-65 and +65..+78)
export const TOTAL_FIELD_WIDTH = FIELD_PLAY_WIDTH + ENDZONE_WIDTH * 2; // 156
export const TOTAL_FIELD_DEPTH = 82; // -41 to +41 (sidelines at +-37.5)

/**
 * Generates a crisp 4096x2048 procedural NFL Stadium Turf texture matching "Isometric 3d.png":
 * - Crimson Red AFC Endzone on left with "AFC" & star shield
 * - Royal Blue NFC Endzone on right with "NFC" & star shield
 * - Alternating 5-yard lush mowed grass bands + subtle turf grain
 * - Yard lines, sidelines, inner/outer NFL hash marks, and 10-20-30-40-50-40-30-20-10 numbers
 */
function createNFLTurfTexture(isMobile = false): THREE.CanvasTexture {
  const scale = isMobile ? 0.5 : 1;
  const W = Math.round(4096 * scale);
  const H = Math.round(2048 * scale);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Apron margins (outer green border outside white sidelines)
  const padX = Math.round(W * 0.018);
  const padY = Math.round(H * 0.045);
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;

  // Total 120 yards inside white endlines (10 AFC EZ + 100 Field + 10 NFC EZ)
  const yardPx = innerW / 120;
  const ezPx = yardPx * 10;
  const playStartX = padX + ezPx;
  const playEndX = padX + ezPx + yardPx * 100;

  // 1. Outer grass apron
  ctx.fillStyle = "#183e16";
  ctx.fillRect(0, 0, W, H);

  // 2. Alternating 5-yard mowed grass bands across the 100-yard field
  for (let i = 0; i < 20; i++) {
    const x0 = playStartX + i * 5 * yardPx;
    const bandW = 5 * yardPx + 1;
    const grad = ctx.createLinearGradient(0, padY, 0, padY + innerH);
    if (i % 2 === 0) {
      grad.addColorStop(0, "#1f4d19");
      grad.addColorStop(0.5, "#286120");
      grad.addColorStop(1, "#1c4716");
    } else {
      grad.addColorStop(0, "#265a1e");
      grad.addColorStop(0.5, "#317227");
      grad.addColorStop(1, "#22521b");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x0, padY, bandW, innerH);
  }

  // 3. Left AFC Endzone (Crimson Red painted turf)
  const afcGrad = ctx.createLinearGradient(padX, padY, playStartX, padY + innerH);
  afcGrad.addColorStop(0, "#7f1118");
  afcGrad.addColorStop(0.5, "#a61722");
  afcGrad.addColorStop(1, "#6b0e14");
  ctx.fillStyle = afcGrad;
  ctx.fillRect(padX, padY, ezPx, innerH);

  // 4. Right NFC Endzone (Royal Blue painted turf)
  const nfcGrad = ctx.createLinearGradient(playEndX, padY, padX + innerW, padY + innerH);
  nfcGrad.addColorStop(0, "#0d2e6e");
  nfcGrad.addColorStop(0.5, "#15459e");
  nfcGrad.addColorStop(1, "#0a2254");
  ctx.fillStyle = nfcGrad;
  ctx.fillRect(playEndX, padY, ezPx, innerH);

  // 5. Subtle organic grass speckle/grain across entire field
  const speckleCount = isMobile ? 4500 : 16000;
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let i = 0; i < speckleCount; i++) {
    const gx = Math.random() * W;
    const gy = Math.random() * H;
    ctx.fillRect(gx, gy, 2 * scale, 2 * scale);
  }
  ctx.fillStyle = "rgba(0,0,0,0.045)";
  for (let i = 0; i < speckleCount; i++) {
    const gx = Math.random() * W;
    const gy = Math.random() * H;
    ctx.fillRect(gx, gy, 2 * scale, 3 * scale);
  }

  // 6. Endzone Typography ("A ★ AFC" on left rotated -90deg, "NFC ★ N" on right rotated +90deg)
  ctx.save();
  ctx.translate(padX + ezPx * 0.52, H * 0.5);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${Math.round(185 * scale)}px Impact, 'Arial Black', sans-serif`;
  ctx.lineWidth = 10 * scale;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.strokeText("A ★ AFC", 0, 0);
  ctx.fillText("A ★ AFC", 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(playEndX + ezPx * 0.48, H * 0.5);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${Math.round(185 * scale)}px Impact, 'Arial Black', sans-serif`;
  ctx.lineWidth = 10 * scale;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.strokeText("NFC ★ N", 0, 0);
  ctx.fillText("NFC ★ N", 0, 0);
  ctx.restore();

  // 7. Crisp White Outer Boundary Sidelines & Endlines
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 18 * scale;
  ctx.strokeRect(padX, padY, innerW, innerH);

  // Goal lines
  ctx.lineWidth = 12 * scale;
  ctx.beginPath();
  ctx.moveTo(playStartX, padY);
  ctx.lineTo(playStartX, padY + innerH);
  ctx.moveTo(playEndX, padY);
  ctx.lineTo(playEndX, padY + innerH);
  ctx.stroke();

  // 8. 5-Yard & 10-Yard Vertical Lines + 1-Yard Hash Marks
  for (let yd = 1; yd < 100; yd++) {
    const x = playStartX + yd * yardPx;
    if (yd % 5 === 0) {
      ctx.strokeStyle = yd === 50 ? "rgba(255, 245, 200, 0.96)" : "rgba(255,255,255,0.86)";
      ctx.lineWidth = (yd === 50 ? 12 : yd % 10 === 0 ? 8 : 4.5) * scale;
      ctx.beginPath();
      ctx.moveTo(x, padY);
      ctx.lineTo(x, padY + innerH);
      ctx.stroke();
    } else {
      // Sideline & inner NFL hash ticks
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 3.5 * scale;
      const tickLen = 24 * scale;
      const innerHashTop = H * 0.42;
      const innerHashBot = H * 0.58;
      const padTick = 14 * scale;
      ctx.beginPath();
      // Top sideline tick
      ctx.moveTo(x, padY + padTick);
      ctx.lineTo(x, padY + padTick + tickLen);
      // Bottom sideline tick
      ctx.moveTo(x, padY + innerH - padTick - tickLen);
      ctx.lineTo(x, padY + innerH - padTick);
      // Inner NFL hash ticks
      ctx.moveTo(x, innerHashTop - tickLen * 0.5);
      ctx.lineTo(x, innerHashTop + tickLen * 0.5);
      ctx.moveTo(x, innerHashBot - tickLen * 0.5);
      ctx.lineTo(x, innerHashBot + tickLen * 0.5);
      ctx.stroke();
    }
  }

  // 9. Bold Stadium Yard Numbers: 10 20 30 40 50 40 30 20 10 (both bottom & top sidelines!)
  const yardLabels = [10, 20, 30, 40, 50, 40, 30, 20, 10];
  ctx.font = `900 ${Math.round(132 * scale)}px 'Arial Black', Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const numOffset = 148 * scale;

  yardLabels.forEach((num, idx) => {
    const yd = (idx + 1) * 10;
    const x = playStartX + yd * yardPx;
    const str = `${num}`;

    // Front sideline numbers (upright for default isometric view!)
    ctx.save();
    ctx.translate(x, padY + innerH - numOffset);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillText(str, 4 * scale, 6 * scale);
    ctx.fillStyle = num === 50 ? "#FEF3C7" : "rgba(255,255,255,0.92)";
    ctx.fillText(str, 0, 0);
    ctx.restore();

    // Back sideline numbers (rotated 180deg for opposite stadium camera rotation!)
    ctx.save();
    ctx.translate(x, padY + numOffset);
    ctx.rotate(Math.PI);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillText(str, 4 * scale, 6 * scale);
    ctx.fillStyle = num === 50 ? "#FEF3C7" : "rgba(255,255,255,0.88)";
    ctx.fillText(str, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = isMobile ? 4 : 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an authentic 3D Golden NFL Gooseneck Goalpost
 */
function createGoalpost(side: "left" | "right"): THREE.Group {
  const group = new THREE.Group();
  const dir = side === "left" ? 1 : -1;

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x713f12,
    emissiveIntensity: 0.25,
    metalness: 0.72,
    roughness: 0.22,
  });

  const padMat = new THREE.MeshStandardMaterial({
    color: side === "left" ? 0x991b1b : 0x1e3a8a,
    roughness: 0.5,
    metalness: 0.1,
  });

  // Padded base cylinder
  const basePad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.62, 4.2, 16),
    padMat
  );
  basePad.position.set(0, 2.1, 0);
  basePad.castShadow = true;
  group.add(basePad);

  // Curved gooseneck support into crossbar
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 4.0, 0),
    new THREE.Vector3(dir * 0.6, 6.2, 0),
    new THREE.Vector3(dir * 2.1, 7.4, 0),
  ]);
  const neck = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, 0.34, 12, false),
    goldMat
  );
  neck.castShadow = true;
  group.add(neck);

  // Horizontal Crossbar (18.5 ft scaled proportionally => ~13 units wide)
  const crossbarLen = 13.2;
  const crossbar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, crossbarLen, 16),
    goldMat
  );
  crossbar.rotation.x = Math.PI / 2;
  crossbar.position.set(dir * 2.1, 7.4, 0);
  crossbar.castShadow = true;
  group.add(crossbar);

  // Two tall Vertical Uprights
  const uprightHeight = 16.5;
  for (const zSign of [-1, 1]) {
    const zPos = zSign * (crossbarLen / 2);
    const upright = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, uprightHeight, 14),
      goldMat
    );
    upright.position.set(dir * 2.1, 7.4 + uprightHeight / 2, zPos);
    upright.castShadow = true;
    group.add(upright);

    // Orange wind ribbon flag at top tip
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.28, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    flag.position.set(dir * 2.8, 7.4 + uprightHeight - 0.15, zPos);
    group.add(flag);
  }

  return group;
}

/**
 * Builds a Stadium Floodlight Tower with glowing LED bank & subtle light beam cone
 */
function createFloodlightTower(
  x: number,
  z: number,
  tintHex: number
): THREE.Group {
  const tower = new THREE.Group();
  tower.position.set(x, -3.6, z);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.8,
    roughness: 0.35,
  });

  // Tall angled pylon mast
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.8, 56, 12),
    steelMat
  );
  mast.position.y = 28;
  tower.add(mast);

  // Light bank housing aimed toward midfield (0, 0, 0)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 56, 0);
  headGroup.lookAt(new THREE.Vector3(0, 0, 0));

  const frame = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 1.6), steelMat);
  headGroup.add(frame);

  // 3x4 Glowing stadium lamp bulbs
  const bulbGeo = new THREE.SphereGeometry(0.75, 12, 12);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let r = -1; r <= 1; r++) {
    for (let c = -1.5; c <= 1.5; c += 1) {
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(c * 3.1, r * 2.1, 0.85);
      headGroup.add(bulb);
    }
  }

  // Colored halo glow sprite/plane behind light rack
  const haloMat = new THREE.MeshBasicMaterial({
    color: tintHex,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(28, 16), haloMat);
  halo.position.z = 1.1;
  headGroup.add(halo);

  // Subtle volumetric light cone towards field
  const coneGeo = new THREE.ConeGeometry(26, 85, 20, 1, true);
  coneGeo.translate(0, -42.5, 0);
  coneGeo.rotateX(-Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: tintHex,
    transparent: true,
    opacity: 0.045,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(coneGeo, coneMat);
  headGroup.add(beam);

  tower.add(headGroup);
  return tower;
}

/**
 * Builds the complete 3D Stadium Park ("el Parque"):
 * - Elevated beveled 3D NFL Field Slab matching Isometric 3d.png
 * - Red/Gold/Blue neon underglow on a dark reflective stadium plaza
 * - Surrounding 3D Stadium Bowl tiers & LED ribbon ring
 * - 4 Corner Floodlight Towers + Night Stadium Star/Dust atmosphere
 */
export function buildStadiumPark(
  scene: THREE.Scene,
  isMobile = false
): {
  fieldMesh: THREE.Mesh;
  dispose: () => void;
} {
  const disposables: { dispose: () => void }[] = [];

  // 1. Dark Reflective Plaza Floor underneath the elevated field slab
  const plazaGeo = new THREE.CylinderGeometry(240, 240, 1, 64);
  const plazaMat = new THREE.MeshStandardMaterial({
    color: 0x050811,
    roughness: 0.18,
    metalness: 0.75,
  });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.y = -4.2;
  plaza.receiveShadow = true;
  scene.add(plaza);
  disposables.push(plazaGeo, plazaMat);

  // 2. Elevated 3D Turf Slab Base (thick dark-green/stone architectural plinth!)
  const slabThickness = 3.5;
  const slabGeo = new THREE.BoxGeometry(
    TOTAL_FIELD_WIDTH + 3.2,
    slabThickness,
    TOTAL_FIELD_DEPTH + 3.2
  );
  const slabSideMat = new THREE.MeshStandardMaterial({
    color: 0x1a2e19,
    roughness: 0.75,
    metalness: 0.18,
  });
  const slab = new THREE.Mesh(slabGeo, slabSideMat);
  slab.position.y = -slabThickness / 2 - 0.05;
  slab.castShadow = true;
  slab.receiveShadow = true;
  scene.add(slab);
  disposables.push(slabGeo, slabSideMat);

  // Metallic dark trim frame around top edge of slab
  const trimGeo = new THREE.BoxGeometry(
    TOTAL_FIELD_WIDTH + 3.8,
    0.45,
    TOTAL_FIELD_DEPTH + 3.8
  );
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.25,
  });
  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.y = -0.25;
  scene.add(trim);
  disposables.push(trimGeo, trimMat);

  // 3. Red (AFC), Gold (Center), and Blue (NFC) Neon Underglow Strips under the slab!
  const glowConfigs = [
    { x: -52, w: 54, color: 0xef4444 },
    { x: 0, w: 46, color: 0xf59e0b },
    { x: 52, w: 54, color: 0x3b82f6 },
  ];
  glowConfigs.forEach((g) => {
    const stripGeo = new THREE.BoxGeometry(g.w, 0.32, TOTAL_FIELD_DEPTH + 3.5);
    const stripMat = new THREE.MeshBasicMaterial({ color: g.color });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(g.x, -3.55, 0);
    scene.add(strip);
    disposables.push(stripGeo, stripMat);

    // Floor glow spill plane
    const spillGeo = new THREE.PlaneGeometry(g.w + 18, TOTAL_FIELD_DEPTH + 26);
    const spillMat = new THREE.MeshBasicMaterial({
      color: g.color,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spill = new THREE.Mesh(spillGeo, spillMat);
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(g.x, -3.68, 0);
    scene.add(spill);
    disposables.push(spillGeo, spillMat);
  });

  // 4. Main 100-Yard + Endzones Turf Surface at Y = 0
  const turfTex = createNFLTurfTexture(isMobile);
  const fieldGeo = new THREE.PlaneGeometry(TOTAL_FIELD_WIDTH, TOTAL_FIELD_DEPTH);
  const fieldMat = new THREE.MeshStandardMaterial({
    map: turfTex,
    roughness: 0.68,
    metalness: 0.06,
  });
  const fieldMesh = new THREE.Mesh(fieldGeo, fieldMat);
  fieldMesh.rotation.x = -Math.PI / 2;
  fieldMesh.position.y = 0;
  fieldMesh.receiveShadow = true;
  scene.add(fieldMesh);
  disposables.push(turfTex, fieldGeo, fieldMat);

  // 5. Left & Right Golden NFL Goalposts
  const leftPost = createGoalpost("left");
  leftPost.position.set(-TOTAL_FIELD_WIDTH / 2 + 1.4, 0, 0);
  scene.add(leftPost);

  const rightPost = createGoalpost("right");
  rightPost.position.set(TOTAL_FIELD_WIDTH / 2 - 1.4, 0, 0);
  scene.add(rightPost);

  // 6. Surrounding Low-Profile 3D Park / Stadium Bowl Ring & LED Ribbon (at radius 125..155 so camera never clips!)
  const bowlMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    roughness: 0.7,
    metalness: 0.35,
    side: THREE.DoubleSide,
  });
  for (let tier = 0; tier < 3; tier++) {
    const rInner = 126 + tier * 10;
    const rOuter = rInner + 9;
    const tierGeo = new THREE.CylinderGeometry(
      rOuter,
      rInner,
      6 + tier * 4,
      64,
      1,
      true
    );
    const tierMesh = new THREE.Mesh(tierGeo, bowlMat);
    tierMesh.position.y = -1 + tier * 4.5;
    scene.add(tierMesh);
    disposables.push(tierGeo);
  }
  disposables.push(bowlMat);

  // Red & Blue LED Stadium Fascia Ribbons around the bowl
  const afcRibbonGeo = new THREE.CylinderGeometry(
    125.5,
    125.5,
    0.75,
    48,
    1,
    true,
    Math.PI * 1.05,
    Math.PI * 0.9
  );
  const afcRibbonMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    side: THREE.DoubleSide,
  });
  const afcRibbon = new THREE.Mesh(afcRibbonGeo, afcRibbonMat);
  afcRibbon.position.y = 3.2;
  scene.add(afcRibbon);

  const nfcRibbonGeo = new THREE.CylinderGeometry(
    125.5,
    125.5,
    0.75,
    48,
    1,
    true,
    Math.PI * 0.05,
    Math.PI * 0.9
  );
  const nfcRibbonMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    side: THREE.DoubleSide,
  });
  const nfcRibbon = new THREE.Mesh(nfcRibbonGeo, nfcRibbonMat);
  nfcRibbon.position.y = 3.2;
  scene.add(nfcRibbon);
  disposables.push(afcRibbonGeo, afcRibbonMat, nfcRibbonGeo, nfcRibbonMat);

  // 7. Four Corner Stadium Floodlight Towers (Red-warm on AFC left, Blue-cool on NFC right!)
  const towers = [
    createFloodlightTower(-96, -56, 0xff4d4d),
    createFloodlightTower(-96, 56, 0xff7849),
    createFloodlightTower(96, -56, 0x3b82f6),
    createFloodlightTower(96, 56, 0x60a5fa),
  ];
  towers.forEach((t) => scene.add(t));

  // 8. Floating Stadium Night Particles / Crowd Flashbulbs
  const starCount = 320;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 95 + Math.random() * 90;
    starPos[i * 3] = Math.cos(angle) * radius;
    starPos[i * 3 + 1] = 2 + Math.random() * 52;
    starPos[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfef3c7,
    size: 0.9,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);
  disposables.push(starGeo, starMat);

  return {
    fieldMesh,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
