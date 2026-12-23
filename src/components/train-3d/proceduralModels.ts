import * as THREE from 'three';

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function addBogie(
  parent: THREE.Group,
  zOffset: number,
  wheelMat: THREE.Material,
  frameMat: THREE.Material,
  axleOffsets = [-0.95, 0.95]
) {
  const bogie = new THREE.Group();
  bogie.position.set(0, 0.34, zOffset);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 2.7), frameMat);
  frame.position.y = 0.08;
  frame.castShadow = true;
  bogie.add(frame);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 18);
  wheelGeo.rotateZ(Math.PI / 2);

  const axleGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.56, 10);
  axleGeo.rotateZ(Math.PI / 2);

  for (const az of axleOffsets) {
    const axle = new THREE.Mesh(axleGeo, frameMat);
    axle.position.set(0, 0, az);
    bogie.add(axle);

    const wLeft = new THREE.Mesh(wheelGeo, wheelMat);
    wLeft.position.set(-0.76, 0, az);
    wLeft.castShadow = true;
    bogie.add(wLeft);

    const wRight = new THREE.Mesh(wheelGeo, wheelMat);
    wRight.position.set(0.76, 0, az);
    wRight.castShadow = true;
    bogie.add(wRight);
  }

  parent.add(bogie);
}

function addPantograph(parent: THREE.Group, zOffset: number, metalMat: THREE.Material) {
  const panto = new THREE.Group();
  panto.position.set(0, 2.98, zOffset);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 1.1), metalMat);
  panto.add(base);

  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), metalMat);
  arm1.position.set(0, 0.42, -0.25);
  arm1.rotation.x = 0.48;
  panto.add(arm1);

  const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), metalMat);
  arm2.position.set(0, 0.88, 0.02);
  arm2.rotation.x = -0.52;
  panto.add(arm2);

  const panHead = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 0.22), metalMat);
  panHead.position.set(0, 1.26, 0.2);
  panto.add(panHead);

  parent.add(panto);
}

/**
 * Procedural Indian Express Train (Electric Locomotive + 3 LHB-inspired passenger coaches).
 * Grounded at y = 0 (wheel treads rest directly on rail top).
 */
export function buildProceduralExpressTrain(maxAnisotropy = 4): THREE.Group {
  const train = new THREE.Group();
  train.name = 'procedural-indian-express';

  const bodyWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f1ec,
    roughness: 0.36,
    metalness: 0.18,
  });
  const indianOrange = new THREE.MeshStandardMaterial({
    color: 0xf07818,
    roughness: 0.32,
    metalness: 0.22,
  });
  const coachRed = new THREE.MeshStandardMaterial({
    color: 0x9b2d20,
    roughness: 0.38,
    metalness: 0.2,
  });
  const coachSilver = new THREE.MeshStandardMaterial({
    color: 0xcbd0d6,
    roughness: 0.3,
    metalness: 0.65,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x26292e,
    roughness: 0.62,
    metalness: 0.68,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x454a52,
    roughness: 0.42,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x16212b,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffd27d,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xd9261c,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  const windowStripTex = createCanvasTexture(512, 128, (ctx) => {
    ctx.fillStyle = '#9b2d20';
    ctx.fillRect(0, 0, 512, 128);
    // Silver waist band
    ctx.fillStyle = '#dce0e5';
    ctx.fillRect(0, 82, 512, 16);
    // Orange accent stripe
    ctx.fillStyle = '#f07818';
    ctx.fillRect(0, 98, 512, 7);
    // Windows
    for (let i = 0; i < 8; i++) {
      const x = 18 + i * 60;
      ctx.fillStyle = '#1b2631';
      ctx.fillRect(x, 22, 42, 46);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x + 4, 26, 12, 38);
      ctx.strokeStyle = '#6c1f16';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 22, 42, 46);
    }
  });
  windowStripTex.anisotropy = maxAnisotropy;

  const coachSideMat = new THREE.MeshStandardMaterial({
    map: windowStripTex,
    roughness: 0.34,
    metalness: 0.2,
  });

  // ── Locomotive (Front, pointing toward +Z) ──
  const loco = new THREE.Group();
  loco.position.set(0, 0, 9.8);

  const locoChassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 9.4), darkSteel);
  locoChassis.position.y = 0.72;
  locoChassis.castShadow = true;
  locoChassis.receiveShadow = true;
  loco.add(locoChassis);

  const locoBody = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.85, 8.8), bodyWhite);
  locoBody.position.y = 1.85;
  locoBody.castShadow = true;
  locoBody.receiveShadow = true;
  loco.add(locoBody);

  // Orange livery stripes
  const frontBand = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.56, 8.86), indianOrange);
  frontBand.position.y = 1.38;
  loco.add(frontBand);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.24, 8.5), darkSteel);
  roof.position.y = 2.86;
  roof.castShadow = true;
  loco.add(roof);

  // Sloped nose hood front & cab windows
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.72, 0.55), indianOrange);
  frontNose.position.set(0, 1.24, 4.55);
  frontNose.rotation.x = 0.14;
  frontNose.castShadow = true;
  loco.add(frontNose);

  const cowCatcher = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.36, 0.45), darkSteel);
  cowCatcher.position.set(0, 0.54, 4.65);
  cowCatcher.rotation.x = 0.35;
  loco.add(cowCatcher);

  const windshieldL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.08), glassMat);
  windshieldL.position.set(-0.46, 2.26, 4.42);
  loco.add(windshieldL);
  const windshieldR = windshieldL.clone();
  windshieldR.position.x = 0.46;
  loco.add(windshieldR);

  // Cab side windows
  for (const sx of [-1.03, 1.03]) {
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.52, 0.9), glassMat);
    cabWin.position.set(sx, 2.24, 3.3);
    loco.add(cabWin);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 2.6), darkSteel);
    grille.position.set(sx, 2.1, -0.4);
    loco.add(grille);
  }

  // Twin headlights & marker lamps
  const mainLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), headlightMat);
  mainLamp.rotation.x = Math.PI / 2;
  mainLamp.position.set(0, 2.62, 4.44);
  loco.add(mainLamp);

  for (const lx of [-0.62, 0.62]) {
    const lowLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 14), headlightMat);
    lowLamp.rotation.x = Math.PI / 2;
    lowLamp.position.set(lx, 1.25, 4.82);
    loco.add(lowLamp);
  }

  addBogie(loco, 2.5, wheelMat, darkSteel, [-1.1, 0, 1.1]);
  addBogie(loco, -2.5, wheelMat, darkSteel, [-1.1, 0, 1.1]);
  addPantograph(loco, 1.8, wheelMat);
  addPantograph(loco, -1.8, wheelMat);

  train.add(loco);

  // ── 3 LHB Passenger Coaches ──
  const coachPositions = [0.2, -9.2, -18.6];
  coachPositions.forEach((zPos, idx) => {
    const coach = new THREE.Group();
    coach.position.set(0, 0, zPos);

    const underframe = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36, 8.85), darkSteel);
    underframe.position.y = 0.72;
    underframe.castShadow = true;
    coach.add(underframe);

    const materials = [
      coachSideMat, // +X
      coachSideMat, // -X
      coachSilver,  // +Y
      darkSteel,    // -Y
      coachRed,     // +Z
      coachRed,     // -Z
    ];
    const shell = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.88, 8.8), materials);
    shell.position.y = 1.82;
    shell.castShadow = true;
    shell.receiveShadow = true;
    coach.add(shell);

    const roundedRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 8.8, 16, 1, false, 0, Math.PI),
      coachSilver
    );
    roundedRoof.rotation.z = Math.PI / 2;
    roundedRoof.rotation.y = Math.PI / 2;
    roundedRoof.scale.set(0.32, 1, 1);
    roundedRoof.position.y = 2.74;
    roundedRoof.castShadow = true;
    coach.add(roundedRoof);

    // Roof AC pods
    for (const az of [-2.4, 2.4]) {
      const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 1.5), darkSteel);
      acPod.position.set(0, 3.04, az);
      coach.add(acPod);
    }

    // Coupler vestibule to next unit
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.62), darkSteel);
    coupler.position.set(0, 1.75, 4.72);
    coach.add(coupler);

    if (idx === coachPositions.length - 1) {
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.08), tailMat);
      tailLight.position.set(0, 1.28, -4.42);
      coach.add(tailLight);
    }

    addBogie(coach, 2.6, wheelMat, darkSteel);
    addBogie(coach, -2.6, wheelMat, darkSteel);

    train.add(coach);
  });

  return train;
}

/**
 * Procedural Vande Bharat Express (Aerodynamic white, blue & orange semi-high-speed trainset).
 * Grounded at y = 0.
 */
export function buildProceduralVandeBharatTrain(maxAnisotropy = 4): THREE.Group {
  const train = new THREE.Group();
  train.name = 'procedural-vande-bharat';

  const whiteHull = new THREE.MeshStandardMaterial({
    color: 0xf8f9fb,
    roughness: 0.22,
    metalness: 0.15,
  });
  const aeroBlue = new THREE.MeshStandardMaterial({
    color: 0x164a8a,
    roughness: 0.26,
    metalness: 0.35,
  });
  const saffronAccent = new THREE.MeshStandardMaterial({
    color: 0xf07818,
    roughness: 0.28,
    metalness: 0.2,
  });
  const darkTrim = new THREE.MeshStandardMaterial({
    color: 0x1c2128,
    roughness: 0.45,
    metalness: 0.55,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d1724,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x3b424b,
    roughness: 0.4,
    metalness: 0.85,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff0c2,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  const vbSideTex = createCanvasTexture(512, 128, (ctx) => {
    ctx.fillStyle = '#f8f9fb';
    ctx.fillRect(0, 0, 512, 128);
    // Dark continuous glass window ribbon
    ctx.fillStyle = '#132030';
    ctx.fillRect(0, 24, 512, 46);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(14 + i * 56, 28, 18, 38);
      ctx.fillStyle = '#203247';
      ctx.fillRect(54 + i * 56, 24, 3, 46);
    }
    // Signature orange & royal blue livery stripes
    ctx.fillStyle = '#164a8a';
    ctx.fillRect(0, 82, 512, 16);
    ctx.fillStyle = '#f07818';
    ctx.fillRect(0, 98, 512, 12);
    ctx.fillStyle = '#e6e8ec';
    ctx.fillRect(0, 110, 512, 18);
  });
  vbSideTex.anisotropy = maxAnisotropy;

  const sideMat = new THREE.MeshStandardMaterial({
    map: vbSideTex,
    roughness: 0.24,
    metalness: 0.18,
  });

  // ── 4 Articulated Coaches with Aerodynamic Nose Cone on Lead Car ──
  const carPositions = [9.5, 0.2, -9.1, -18.4];

  carPositions.forEach((zPos, idx) => {
    const car = new THREE.Group();
    car.position.set(0, 0, zPos);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.44, 8.9), darkTrim);
    skirt.position.y = 0.66;
    skirt.castShadow = true;
    car.add(skirt);

    const materials = [
      sideMat,
      sideMat,
      whiteHull,
      darkTrim,
      whiteHull,
      whiteHull,
    ];
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.88, 8.8), materials);
    body.position.y = 1.8;
    body.castShadow = true;
    body.receiveShadow = true;
    car.add(body);

    const aeroRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.02, 8.8, 18, 1, false, 0, Math.PI),
      whiteHull
    );
    aeroRoof.rotation.z = Math.PI / 2;
    aeroRoof.rotation.y = Math.PI / 2;
    aeroRoof.scale.set(0.28, 1, 1);
    aeroRoof.position.y = 2.74;
    aeroRoof.castShadow = true;
    car.add(aeroRoof);

    // Aerodynamic nose cone on front driving trailer car
    if (idx === 0) {
      const noseShape = new THREE.Shape();
      noseShape.moveTo(0, 0);
      noseShape.lineTo(2.9, 0.18);
      noseShape.quadraticCurveTo(3.45, 0.55, 3.05, 1.15);
      noseShape.quadraticCurveTo(1.75, 2.25, 0, 2.28);
      noseShape.closePath();

      const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
        depth: 1.98,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.06,
        bevelSegments: 4,
      });
      noseGeo.translate(0, 0, -0.99);
      noseGeo.rotateY(-Math.PI / 2);

      const noseMesh = new THREE.Mesh(noseGeo, whiteHull);
      noseMesh.position.set(0, 0.62, 4.35);
      noseMesh.castShadow = true;
      car.add(noseMesh);

      // Orange aerodynamic nose stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 2.5), saffronAccent);
      stripe.position.set(0, 1.16, 5.75);
      stripe.rotation.x = 0.08;
      car.add(stripe);

      // Blue nose base skirt
      const noseSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.34, 1.95), aeroBlue);
      noseSkirt.position.set(0, 0.82, 5.95);
      noseSkirt.rotation.x = -0.05;
      car.add(noseSkirt);

      // Raked panoramic windshield
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.82, 0.12), glassMat);
      windshield.position.set(0, 2.12, 5.6);
      windshield.rotation.x = -0.72;
      car.add(windshield);

      // LED headlights
      for (const hx of [-0.66, 0.66]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.12), headlightMat);
        lamp.position.set(hx, 1.32, 7.12);
        car.add(lamp);
      }
    }

    // Flexible black inter-coach gangway
    if (idx > 0) {
      const gangway = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.88, 0.56), darkTrim);
      gangway.position.set(0, 1.8, 4.65);
      car.add(gangway);
    }

    if (idx === 1 || idx === 2) {
      addPantograph(car, 0, wheelMat);
    }

    addBogie(car, 2.65, wheelMat, darkTrim);
    addBogie(car, -2.65, wheelMat, darkTrim);

    train.add(car);
  });

  return train;
}
