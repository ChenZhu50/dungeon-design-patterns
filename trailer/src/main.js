import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import { VFXManager } from './vfx.js?v=6';
import { sfx } from './sfx.js?v=6';

const gsap = window.gsap;

// ============================================================================
// 1. DUNGEON MAP & GAME DOMAIN CONFIG
// ============================================================================
const GRID = 8;
const TILE = 2.0;
const LAYOUT = [
  ['.','.','.','H','.','.','.','.'],
  ['.','.','W','.','.','C','.','.'],
  ['.','.','.','.','W','.','.','.'],
  ['.','H','.','.','.','.','H','.'],
  ['.','.','W','.','.','W','.','.'],
  ['.','.','.','F','.','.','.','.'],
  ['.','.','.','.','H','.','W','.'],
  ['.','.','.','.','.','.','.','.']
];

const gridToWorld = (g) => (g - 3.5) * TILE;

// ============================================================================
// 2. THREE.JS PBR + SHADOWS + UNREAL BLOOM PIPELINE
// ============================================================================
const container = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060a12);
scene.fog = new THREE.FogExp2(0x060a12, 0.018);

// Neutral IBL from RoomEnvironment (no HDR file). Dispose the helper room + generator once baked.
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
roomEnv.dispose();
pmrem.dispose();
scene.environmentIntensity = 0.26; // low ambient IBL so torches and the key light carve the form

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.5, 120);
camera.position.set(13.5, 15.5, 15.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.target.set(0, 0.6, 0);
controls.minDistance = 9;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI * 0.44;
controls.minPolarAngle = 0.32;

// Post-processing Composer (HDR Selective UnrealBloom)
// The renderer's `antialias` flag does not reach EffectComposer's offscreen targets, so give the
// composer its own 4x MSAA HDR target — otherwise every wall and sword edge is jagged.
const composerTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
  type: THREE.HalfFloatType,
  samples: 4
});
const composer = new EffectComposer(renderer, composerTarget);
composer.setPixelRatio(renderer.getPixelRatio());
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.62, // strength
  0.45, // radius
  0.86  // high threshold so only HDR emissives > 0.86 glow!
);
composer.addPass(bloomPass);

// Soft cinematic vignette: pulls the eye to the lit diorama in the middle of the screen.
const vignettePass = new ShaderPass(VignetteShader);
vignettePass.uniforms.offset.value = 0.92;
vignettePass.uniforms.darkness.value = 1.18;
composer.addPass(vignettePass);
composer.addPass(new OutputPass()); // tone mapping + sRGB happen here, so it stays last

// Cinematic Lighting Setup — cool moonlight key from above, warm torch pools from the walls.
const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b2e, 0.38);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xdbeafe, 1.6);
dirLight.position.set(11, 20, 9);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 48;
const dCam = 12.5;
dirLight.shadow.camera.left = -dCam;
dirLight.shadow.camera.right = dCam;
dirLight.shadow.camera.top = dCam;
dirLight.shadow.camera.bottom = -dCam;
dirLight.shadow.bias = -0.0005;
dirLight.shadow.normalBias = 0.02; // kills acne on the curved KayKit armour without detaching shadows
scene.add(dirLight);

const vfx = new VFXManager(scene);

// ============================================================================
// 3. SKELETAL ANIMATION ACTOR CONTROLLER
// ============================================================================
class ActorRig {
  constructor(gltf, scale = 1.0) {
    this.root = new THREE.Group();
    this.model = gltf.scene;
    this.model.scale.setScalar(scale);
    this.root.add(this.model);

    this.mixer = new THREE.AnimationMixer(this.model);
    this.clips = {};
    gltf.animations.forEach((clip) => {
      this.clips[clip.name] = this.mixer.clipAction(clip);
    });

    this.currentAction = null;
    this.defaultIdle = 'Idle';

    this.model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.mixer.addEventListener('finished', () => {
      if (this._recoverIdle) {
        this.fadeTo(this.defaultIdle, 0.22, true);
      }
    });
  }

  fadeTo(name, duration = 0.18, loop = true) {
    const next = this.clips[name] || this.clips[this.defaultIdle];
    if (!next) return;
    // One-shot clips fall back to idle when they finish — except deaths, which must stay down.
    this._recoverIdle = !loop && !name.startsWith('Death');

    next.reset();
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.play();

    if (this.currentAction && this.currentAction !== next) {
      this.currentAction.crossFadeTo(next, duration, false);
    }
    this.currentAction = next;
  }

  update(dt) {
    this.mixer.update(dt);
  }
}

// ============================================================================
// 4. ASSET LOADING & DIORAMA SCENE CONSTRUCTION
// ============================================================================
const loader = new GLTFLoader();
const ASSET_LIST = {
  knight: './assets/Knight.glb',
  skelMage: './assets/Skeleton_Mage.glb',
  skelWarrior: './assets/Skeleton_Warrior.glb',
  skelMinion: './assets/Skeleton_Minion.glb',
  floor: './assets/floor_tile.glb',
  floorDeco: './assets/floor_decorated.glb',
  floorGrate: './assets/floor_grate.glb',
  wallArched: './assets/wall_arched.glb',
  wallWindow: './assets/wall_window.glb',
  pillar: './assets/pillar.glb',
  torch: './assets/torch_lit.glb',
  chest: './assets/chest_gold.glb',
  coins: './assets/coins.glb',
  potion: './assets/potion_green.glb',
  bannerYellow: './assets/banner_yellow.glb'
};

const assets = {};
const tileGroups = Array.from({ length: GRID }, () => Array(GRID).fill(null));
const hazardCores = [];
const torchLights = [];
const stepMarkers = [];
const fogPuffs = [];

let heroRig = null;
let minionRig = null;
let bossIceRig = null;
let bossLavaRig = null;
let activeBossRig = null;

let knightWeapons = {};
let knightSwordMats = [];
let heroSwordLight = null;
let heroVampRing = null;
let lightningLine = null;

let bossShieldGroup = new THREE.Group();
let chestLidNode = null;
let chestCoinsMesh = null;
let shrinePotionGroup = null;
let shrineRune = null;
let hoverRune = null;
let victoryFlagGroup = null;
let victoryFlagRune = null;

async function loadAllAssets() {
  const entries = Object.entries(ASSET_LIST);
  let loaded = 0;
  const bar = document.getElementById('load-bar');
  const pctText = document.getElementById('load-pct');

  await Promise.all(entries.map(async ([key, url]) => {
    const gltf = await loader.loadAsync(url);
    assets[key] = gltf;
    loaded++;
    const pct = Math.round((loaded / entries.length) * 100);
    if (bar) bar.style.width = `${pct}%`;
    if (pctText) pctText.textContent = `${pct}%`;
  }));
}

function enableShadowsRecursive(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

function buildTabletopDiorama() {
  // 1) Sculpted Floating Obsidian & Antique-Gold Tabletop Plinth
  const plinthGroup = new THREE.Group();
  const baseGeo = new RoundedBoxGeometry(17.2, 1.3, 17.2, 4, 0.22);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f141f, roughness: 0.75, metalness: 0.25 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.72;
  baseMesh.receiveShadow = true;
  plinthGroup.add(baseMesh);

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x8a6d2f, roughness: 0.35, metalness: 0.82 });
  const barThick = 0.24;
  const barLen = 16.48;
  [
    [0, -0.06, -8.12, barLen, 0.22, barThick],
    [0, -0.06,  8.12, barLen, 0.22, barThick],
    [-8.12, -0.06, 0, barThick, 0.22, barLen],
    [ 8.12, -0.06, 0, barThick, 0.22, barLen]
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const edgeBar = new THREE.Mesh(new RoundedBoxGeometry(sx, sy, sz, 2, 0.05), trimMat);
    edgeBar.position.set(x, y, z);
    plinthGroup.add(edgeBar);
  });

  // Under-island tapered rocky stalactite base
  const underGeo = new THREE.ConeGeometry(10.2, 5.2, 7);
  underGeo.rotateX(Math.PI);
  const underMat = new THREE.MeshStandardMaterial({ color: 0x090d15, roughness: 0.92, flatShading: true });
  const underMesh = new THREE.Mesh(underGeo, underMat);
  underMesh.position.y = -3.8;
  plinthGroup.add(underMesh);
  scene.add(plinthGroup);

  // 2) Cutaway Gothic Back Walls (North z = -8 and West x = -8) + Flickering Torches
  const backWallGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const offset = -6.0 + i * 4.0;
    // North Wall (-Z)
    const nw = enableShadowsRecursive((i % 2 === 1 ? assets.wallWindow : assets.wallArched).scene.clone());
    nw.position.set(offset, 0, -8.0);
    backWallGroup.add(nw);

    // West Wall (-X)
    const ww = enableShadowsRecursive((i % 2 === 0 ? assets.wallWindow : assets.wallArched).scene.clone());
    ww.position.set(-8.0, 0, offset);
    ww.rotation.y = Math.PI / 2;
    backWallGroup.add(ww);
  }
  // Corner Tower Pillar at (-8, -8)
  const cornerPillar = enableShadowsRecursive(assets.pillar.scene.clone());
  cornerPillar.position.set(-8.0, 0, -8.0);
  backWallGroup.add(cornerPillar);

  // Mounted Glowing Wall Torches with Real PointLights
  const torchSpots = [
    { x: -4.0, y: 2.2, z: -7.45, ry: 0 },
    { x: 4.0,  y: 2.2, z: -7.45, ry: 0 },
    { x: -7.45, y: 2.2, z: -4.0, ry: Math.PI / 2 },
    { x: -7.45, y: 2.2, z: 4.0,  ry: Math.PI / 2 }
  ];
  torchSpots.forEach((ts, idx) => {
    const tm = enableShadowsRecursive(assets.torch.scene.clone());
    tm.position.set(ts.x, ts.y, ts.z);
    tm.rotation.y = ts.ry;
    backWallGroup.add(tm);

    // HDR Glowing Flame Core for UnrealBloom
    const flame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff7b1a).multiplyScalar(2.8) })
    );
    flame.position.set(ts.x, ts.y + 0.58, ts.z);
    backWallGroup.add(flame);

    const pt = new THREE.PointLight(0xff8a3a, 9.0, 12.5, 1.6);
    pt.position.set(ts.x + (ts.ry ? 0.45 : 0), ts.y + 0.65, ts.z + (ts.ry ? 0 : 0.45));
    backWallGroup.add(pt);
    torchLights.push({ light: pt, flame, baseY: ts.y + 0.58, seed: idx * 2.1 });
  });
  scene.add(backWallGroup);

  // 3) Build 8x8 Dungeon Grid Cells
  for (let gz = 0; gz < GRID; gz++) {
    for (let gx = 0; gx < GRID; gx++) {
      const cellGroup = new THREE.Group();
      const wx = gridToWorld(gx);
      const wz = gridToWorld(gz);
      cellGroup.position.set(wx, 0, wz);

      const code = LAYOUT[gz][gx];
      const isOuter = (gx === 0 || gz === 0 || gx === GRID - 1 || gz === GRID - 1);

      // Base Stone Tile (avoid candle props on outer border or pillar tiles)
      const floorSrc = code === 'H'
        ? assets.floorGrate
        : (code !== 'W' && !isOuter && (gx + gz) % 3 === 0 ? assets.floorDeco : assets.floor);
      const floorMesh = enableShadowsRecursive(floorSrc.scene.clone());
      floorMesh.rotation.y = ((gx * 3 + gz) % 4) * (Math.PI / 2);
      cellGroup.add(floorMesh);

      // Fog-of-war shadowy veil shroud (hides unexplored props while keeping dark stone board intact)
      const fogTile = new THREE.Mesh(
        new RoundedBoxGeometry(1.94, 0.26, 1.94, 2, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.95, metalness: 0.05 })
      );
      fogTile.position.y = 0.02;
      fogTile.receiveShadow = true;
      fogTile.visible = false;

      const propsSubGroup = new THREE.Group();
      cellGroup.add(propsSubGroup);
      cellGroup.add(fogTile);

      // Low-lying drifting mist over unexplored cells (two counter-rotating layers)
      const fogPuff = vfx.createFogPuff((gx * 7 + gz * 13) % 17);
      fogPuff.visible = false;
      cellGroup.add(fogPuff);
      fogPuffs.push(fogPuff);
      cellGroup.userData = { propsSubGroup, fogTile, floorMesh, fogPuff };

      if (code === 'W') {
        // Every 'W' cell renders a visible 3D Carved Stone Pillar (zero invisible border walls!)
        const pil = enableShadowsRecursive(assets.pillar.scene.clone());
        pil.scale.set(0.68, 0.52, 0.68);
        propsSubGroup.add(pil);
      } else if (code === 'H') {
        // Sub-grate Glowing Elemental Core (shines up through the open iron grate!)
        // Radial glow map: bright in the middle, fading at the rim, so it reads as light rising
        // from a pit under the grate instead of a flat glowing slab.
        const coreMat = new THREE.MeshBasicMaterial({
          map: vfx.pitGlowTex,
          color: new THREE.Color(0x38bdf8).multiplyScalar(1.5)
        });
        const coreMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.65), coreMat);
        coreMesh.rotation.x = -Math.PI / 2;
        coreMesh.position.y = -0.04;
        propsSubGroup.add(coreMesh);
        hazardCores.push(coreMat);
      } else if (code === 'C') {
        // Animated Hinged Gold Treasure Chest + Coins inside
        const chestObj = enableShadowsRecursive(assets.chest.scene.clone());
        chestObj.scale.setScalar(0.95);
        chestObj.rotation.y = -Math.PI * 0.25;
        chestObj.traverse((n) => {
          if (n.name === 'chest_gold_lid') chestLidNode = n;
        });
        propsSubGroup.add(chestObj);

        chestCoinsMesh = enableShadowsRecursive(assets.coins.scene.clone());
        chestCoinsMesh.scale.setScalar(0.55);
        chestCoinsMesh.position.y = 0.12;
        chestCoinsMesh.visible = false;
        propsSubGroup.add(chestCoinsMesh);
      } else if (code === 'F') {
        // Emerald Healing Shrine Pedestal + Levitating Potion & Rune Ring
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.72, 0.32, 8),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.3 })
        );
        ped.position.y = 0.16;
        ped.castShadow = true;
        ped.receiveShadow = true;
        propsSubGroup.add(ped);

        shrinePotionGroup = new THREE.Group();
        const pot = enableShadowsRecursive(assets.potion.scene.clone());
        pot.scale.setScalar(1.05);
        pot.traverse((m) => {
          if (m.isMesh) {
            m.material = m.material.clone();
            m.material.emissive = new THREE.Color(0x10b981);
            m.material.emissiveIntensity = 0.85;
          }
        });
        shrinePotionGroup.add(pot);
        shrinePotionGroup.position.y = 0.55;
        propsSubGroup.add(shrinePotionGroup);

        shrineRune = vfx.createGroundRune(0x10b981, 0.88);
        shrineRune.position.y = 0.06;
        propsSubGroup.add(shrineRune);
      }

      scene.add(cellGroup);
      tileGroups[gz][gx] = cellGroup;
    }
  }

  // 4) Hover Selector Rune & Reachable Step Rings
  hoverRune = vfx.createGroundRune(0x38bdf8, 0.92);
  hoverRune.position.y = 0.07;
  hoverRune.visible = false;
  scene.add(hoverRune);

  for (let i = 0; i < 4; i++) {
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.38, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0x38bdf8).multiplyScalar(1.8),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    marker.rotation.x = -Math.PI / 2;
    marker.visible = false;
    scene.add(marker);
    stepMarkers.push(marker);
  }

  // 5) 3D Golden Royal Victory Banner Standard (spawns when Boss falls!)
  victoryFlagGroup = new THREE.Group();
  const flagPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.58, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.25 })
  );
  flagPedestal.position.y = 0.11;
  flagPedestal.castShadow = true;
  victoryFlagGroup.add(flagPedestal);

  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.065, 2.85, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
  );
  flagPole.position.y = 1.48;
  flagPole.castShadow = true;
  victoryFlagGroup.add(flagPole);

  const flagCrown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfacc15).multiplyScalar(2.8) })
  );
  flagCrown.position.y = 3.02;
  victoryFlagGroup.add(flagCrown);

  const bannerCloth = enableShadowsRecursive(assets.bannerYellow.scene.clone());
  bannerCloth.scale.setScalar(0.62);
  bannerCloth.position.set(0, 0.22, -0.26);
  bannerCloth.traverse((m) => {
    if (m.isMesh) {
      m.material = m.material.clone();
      m.material.emissive = new THREE.Color(0xf59e0b);
      m.material.emissiveIntensity = 0.45;
    }
  });
  victoryFlagGroup.add(bannerCloth);

  victoryFlagRune = vfx.createGroundRune(0xfacc15, 1.02);
  victoryFlagRune.position.y = 0.07;
  victoryFlagGroup.add(victoryFlagRune);

  const flagLight = new THREE.PointLight(0xfbbf24, 5.5, 8.0, 1.6);
  flagLight.position.set(0, 1.8, 0.4);
  victoryFlagGroup.add(flagLight);

  victoryFlagGroup.visible = false;
  scene.add(victoryFlagGroup);
}

function buildCharacters() {
  // 1) HERO PALADIN (Knight.glb)
  heroRig = new ActorRig(assets.knight, 1.12);
  const weaponNames = [
    '1H_Sword', '2H_Sword', '1H_Sword_Offhand',
    'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield'
  ];
  heroRig.model.traverse((n) => {
    if (weaponNames.includes(n.name)) {
      knightWeapons[n.name] = n;
    }
  });
  // Clone sword materials so HDR Enchantment glow affects ONLY the blades!
  ['1H_Sword', '2H_Sword', '1H_Sword_Offhand'].forEach((wn) => {
    const node = knightWeapons[wn];
    if (node) {
      node.traverse((m) => {
        if (m.isMesh) {
          m.material = m.material.clone();
          knightSwordMats.push(m.material);
        }
      });
    }
  });

  heroSwordLight = new THREE.PointLight(0xff6b1a, 4.0, 6.5, 1.6);
  heroSwordLight.position.set(0.5, 1.3, 0.5);
  heroRig.root.add(heroSwordLight);

  heroVampRing = vfx.createGroundRune(0xf43f5e, 0.95);
  heroVampRing.position.y = 0.06;
  heroRig.root.add(heroVampRing);

  // Dynamic 3D Lightning Bolt Line around Hero Sword (for Thunder Decorator)
  const lGeo = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 8 }, () => new THREE.Vector3())
  );
  lightningLine = new THREE.Line(
    lGeo,
    new THREE.LineBasicMaterial({ color: new THREE.Color(0x38bdf8).multiplyScalar(3.0) })
  );
  lightningLine.visible = false;
  heroRig.root.add(lightningLine);

  scene.add(heroRig.root);

  // 2) PATROL SKELETON MINION
  minionRig = new ActorRig(assets.skelMinion, 1.02);
  minionRig.defaultIdle = 'Idle_Combat';
  minionRig.model.traverse((m) => {
    if (m.isMesh && m.name.includes('Eyes')) {
      m.material = m.material.clone();
      m.material.emissive = new THREE.Color(0xfacc15);
      m.material.emissiveIntensity = 2.4;
    }
  });
  scene.add(minionRig.root);

  // 3) ICE BIOME BOSS: Frost Lich (Skeleton_Mage.glb + Glowing Frost Crystal Staff)
  bossIceRig = new ActorRig(assets.skelMage, 1.34);
  bossIceRig.defaultIdle = 'Idle_Combat';
  attachBossWeapon(bossIceRig, 0x38bdf8, 'staff');
  scene.add(bossIceRig.root);

  // 4) LAVA BIOME BOSS: Hellfire Warlord (Skeleton_Warrior.glb + Glowing Molten Greatsword)
  bossLavaRig = new ActorRig(assets.skelWarrior, 1.38);
  bossLavaRig.defaultIdle = 'Idle_Combat';
  attachBossWeapon(bossLavaRig, 0xff451a, 'blade');
  scene.add(bossLavaRig.root);

  // Orbiting 3D Arcane Shield Crystals around Active Boss
  for (let i = 0; i < 4; i++) {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0x38bdf8).multiplyScalar(2.2),
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending
      })
    );
    bossShieldGroup.add(crystal);
  }
  scene.add(bossShieldGroup);
}

function attachBossWeapon(rig, glowHex, kind) {
  let handSlot = null;
  rig.model.traverse((n) => {
    if (n.name === 'handslot.r') handSlot = n;
    if (n.isMesh && n.name.includes('Eyes')) {
      n.material = n.material.clone();
      n.material.emissive = new THREE.Color(glowHex);
      n.material.emissiveIntensity = 3.2;
    }
  });
  if (!handSlot) return;

  const wGroup = new THREE.Group();
  if (kind === 'staff') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 1.85, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })
    );
    shaft.position.y = 0.45;
    wGroup.add(shaft);

    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.20, 0),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(glowHex).multiplyScalar(2.8) })
    );
    orb.position.y = 1.48;
    wGroup.add(orb);
  } else {
    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8),
      new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.8, roughness: 0.3 })
    );
    wGroup.add(hilt);
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.08, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.25 })
    );
    guard.position.y = 0.24;
    wGroup.add(guard);
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 1.45, 4),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(glowHex).multiplyScalar(2.5) })
    );
    blade.scale.z = 0.35;
    blade.position.y = 0.98;
    wGroup.add(blade);
  }
  handSlot.add(wGroup);
}

// ============================================================================
// 5. GAME STATE & GOF DESIGN PATTERNS EXECUTION
// ============================================================================
let biome = 'ice';
// ---------------------------------------------------------------------------
// Weapons are Strategies: each one is a different ATTACK ALGORITHM (hit count, multiplier,
// crit profile, defence), not just a different number. Runes are Decorators layered onto
// every single hit, so a 2-hit weapon triggers every socketed rune twice.
// ---------------------------------------------------------------------------
const WEAPONS = {
  crit: {
    name: '骑士剑盾', short: '剑盾', icon: 'shield', tag: '攻守平衡',
    desc: '单段斩击，偶尔暴击。举盾格挡：受到的伤害 -30%。',
    hits: 1, mult: 1.0, critChance: 0.25, critMult: 1.6, block: 0.3, slots: 2,
    clip: '1H_Melee_Attack_Slice_Diagonal', critClip: '1H_Melee_Attack_Chop',
    stats: { atk: 3, speed: 2, def: 4 }, strategy: 'SwordAndShieldStrategy'
  },
  pierce: {
    name: '破军巨剑', short: '巨剑', icon: 'sword', tag: '一击重创',
    desc: '单段重劈，基础伤害 ×1.7。只有 1 个符文槽，也没有格挡。',
    hits: 1, mult: 1.7, critChance: 0.1, critMult: 1.5, block: 0, slots: 1,
    clip: '2H_Melee_Attack_Chop', critClip: '2H_Melee_Attack_Chop',
    stats: { atk: 5, speed: 1, def: 1 }, strategy: 'GreatswordStrategy'
  },
  arcane: {
    name: '疾风双刃', short: '双刃', icon: 'swords', tag: '连斩触发',
    desc: '一次攻击 2 段，每段 ×0.65 且 40% 暴击；每段都会触发全部符文。',
    hits: 2, mult: 0.65, critChance: 0.4, critMult: 1.5, block: 0, slots: 2,
    clip: 'Dualwield_Melee_Attack_Slice', clip2: 'Dualwield_Melee_Attack_Chop',
    stats: { atk: 2, speed: 5, def: 1 }, strategy: 'TwinBladesStrategy'
  }
};
const RUNES = {
  fire:    { name: '烈焰符文', short: '烈焰', icon: 'flame',    desc: '每段 +8 火焰伤害', bonus: 8,  decorator: 'FlameRune' },
  thunder: { name: '雷电符文', short: '雷电', icon: 'zap',      desc: '每段 +6 雷伤，并额外击碎 10 点护盾', bonus: 6, shieldBreak: 10, decorator: 'ThunderRune' },
  vamp:    { name: '鲜血符文', short: '鲜血', icon: 'droplets', desc: '每段按造成伤害的 28% 回复生命', leech: 0.28, decorator: 'LeechRune' }
};
const UNSOCKET_COST = 15;

// Derived view of world.loadout (the source of truth, so the Memento rewinds gear + gold together)
let stance = 'crit';
let enchants = { fire: false, thunder: false, vamp: false };
function refreshLoadoutView() {
  if (!world?.loadout) return;
  stance = world.loadout.equipped;
  const sockets = world.loadout.sockets[stance];
  enchants = { fire: sockets.includes('fire'), thunder: sockets.includes('thunder'), vamp: sockets.includes('vamp') };
}

// Seeded RNG kept inside the world state: rewinding a turn replays the exact same crits.
function rollChance(p) {
  let t = (world.rng = (world.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (((t ^ (t >>> 14)) >>> 0) / 4294967296) < p;
}
let codeLang = 'kotlin';
let lastPattern = 'decorator';
let bossAST = { hpLt: 45, action: 'CAST HEAL', elseAction: 'ATTACK', raw: 'IF HP < 45 THEN CAST HEAL ELSE ATTACK' };

let world = null;
let mementos = [];
let isBusy = false;
let pendingFlagClaim = false;

function createInitialWorld() {
  const exp = Array.from({ length: GRID }, () => Array(GRID).fill(false));
  const w = {
    turn: 0,
    hero: { gx: 1, gz: 6, hp: 120, maxHp: 120, atk: 22, alive: true, facing: 0 },
    minion: { gx: 3, gz: 3, hp: 56, maxHp: 56, atk: 12, armor: 2, shield: 0, alive: true, facing: 0 },
    boss: { gx: 6, gz: 1, hp: 165, maxHp: 165, atk: 24, armor: 6, shield: 25, mp: 30, berserk: false, alive: true, facing: -Math.PI * 0.75 },
    chestOpened: false,
    fountainUsed: false,
    flag: { spawned: false, gx: 6, gz: 1 },
    victory: false,
    explored: exp,
    gold: 20,
    rng: 20261209,
    loadout: {
      equipped: 'crit',
      sockets: { crit: [null, null], pierce: [null], arcane: [null, null] },
      bag: ['fire', 'thunder', 'vamp']   // runes not socketed anywhere — the player chooses where they go
    }
  };
  revealFog(w, 1, 6, false);
  return w;
}

function revealFog(w, cx, cz, animateRise = true) {
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        const nx = cx + dx, nz = cz + dz;
        if (nx >= 0 && nx < GRID && nz >= 0 && nz < GRID && !w.explored[nz][nx]) {
          w.explored[nz][nx] = true;
          const tg = tileGroups[nz]?.[nx];
          if (tg && animateRise) {
            tg.userData.fogTile.visible = false;
            vfx.dissolveFogPuff(tg.userData.fogPuff, gsap);
            tg.userData.floorMesh.visible = true;
            tg.userData.propsSubGroup.visible = true;
            gsap.fromTo(tg.position, { y: -0.9 }, { y: 0, duration: 0.48, ease: 'back.out(1.4)' });
          }
        }
      }
    }
  }
}

function syncSceneFromState(instant = false) {
  refreshLoadoutView();
  // Tile fog visibility (shrouded dark obsidian slabs vs illuminated KayKit dungeon tiles)
  for (let gz = 0; gz < GRID; gz++) {
    for (let gx = 0; gx < GRID; gx++) {
      const tg = tileGroups[gz][gx];
      const exp = world.explored[gz][gx];
      tg.visible = true;
      tg.userData.fogTile.visible = !exp;
      if (instant || !exp) vfx.setFogPuffVisible(tg.userData.fogPuff, !exp);
      tg.userData.floorMesh.visible = exp;
      tg.userData.propsSubGroup.visible = exp;
      if (instant) tg.position.y = exp ? 0 : -0.18;
    }
  }

  // Chest & Shrine props
  if (chestLidNode) {
    gsap.to(chestLidNode.rotation, {
      x: world.chestOpened ? -1.75 : 0,
      duration: instant ? 0.01 : 0.7,
      ease: 'back.out(1.6)'
    });
  }
  if (chestCoinsMesh) chestCoinsMesh.visible = world.chestOpened;
  if (shrinePotionGroup) shrinePotionGroup.visible = !world.fountainUsed;
  if (shrineRune) shrineRune.visible = !world.fountainUsed;

  // Biome Lighting & Boss Switch (Abstract Factory Chapter 15)
  const isIce = biome === 'ice';
  const bgHex = isIce ? 0x060a14 : 0x130709;
  scene.background.setHex(bgHex);
  scene.fog.color.setHex(bgHex);
  hemiLight.color.setHex(isIce ? 0x7dd3fc : 0xfda4af);
  dirLight.color.setHex(isIce ? 0xdbeafe : 0xffedd5);
  vfx.setBiomeAtmosphere(biome);
  hazardCores.forEach((mat) => {
    mat.userData.baseHex = isIce ? 0x38bdf8 : 0xff4d12; // pulsed in animate()
  });

  bossIceRig.root.visible = isIce && world.boss.alive && world.explored[world.boss.gz][world.boss.gx];
  bossLavaRig.root.visible = !isIce && world.boss.alive && world.explored[world.boss.gz][world.boss.gx];
  activeBossRig = isIce ? bossIceRig : bossLavaRig;

  // Apply Hero Stance Weapons & Enchantment Glow
  applyHeroVisualLoadout();

  if (instant) {
    heroRig.root.position.set(gridToWorld(world.hero.gx), 0, gridToWorld(world.hero.gz));
    heroRig.root.rotation.y = world.hero.facing;
    heroRig.fadeTo(world.hero.alive ? heroRig.defaultIdle : 'Death_A_Pose', 0.05, world.hero.alive);

    minionRig.root.position.set(gridToWorld(world.minion.gx), 0, gridToWorld(world.minion.gz));
    minionRig.fadeTo(world.minion.alive ? 'Idle_Combat' : 'Death_C_Pose', 0.05, world.minion.alive);

    [bossIceRig, bossLavaRig].forEach((br) => {
      br.root.position.set(gridToWorld(world.boss.gx), 0, gridToWorld(world.boss.gz));
      br.root.rotation.y = world.boss.facing;
      br.fadeTo(world.boss.alive ? 'Idle_Combat' : 'Death_C_Pose', 0.05, world.boss.alive);
    });
  }

  minionRig.root.visible = world.explored[world.minion.gz][world.minion.gx] && world.minion.alive;
  bossShieldGroup.visible = world.boss.alive && world.boss.shield > 0 && world.explored[world.boss.gz][world.boss.gx];

  if (victoryFlagGroup) {
    victoryFlagGroup.visible = Boolean(world.flag?.spawned);
    if (world.flag?.spawned) {
      victoryFlagGroup.position.x = gridToWorld(world.flag.gx);
      victoryFlagGroup.position.z = gridToWorld(world.flag.gz);
      if (instant) victoryFlagGroup.position.y = 0;
    }
  }
  const modal = document.getElementById('victory-modal');
  if (modal) {
    if (world.victory) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    } else {
      modal.classList.add('hidden');
      modal.style.display = '';
    }
  }

  updateReachableStepMarkers();
  syncHUD();
}

function applyHeroVisualLoadout() {
  Object.values(knightWeapons).forEach((w) => { w.visible = false; });
  if (stance === 'crit') {
    if (knightWeapons['1H_Sword']) knightWeapons['1H_Sword'].visible = true;
    if (knightWeapons['Badge_Shield']) knightWeapons['Badge_Shield'].visible = true;
    heroRig.defaultIdle = 'Idle';
  } else if (stance === 'pierce') {
    if (knightWeapons['2H_Sword']) knightWeapons['2H_Sword'].visible = true;
    heroRig.defaultIdle = '2H_Melee_Idle';
  } else {
    if (knightWeapons['1H_Sword']) knightWeapons['1H_Sword'].visible = true;
    if (knightWeapons['1H_Sword_Offhand']) knightWeapons['1H_Sword_Offhand'].visible = true;
    heroRig.defaultIdle = 'Idle';
  }

  // HDR Sword Blade Glow based on active Enchantment Decorators
  let glowHex = 0x334155;
  let intensity = 0.0;
  if (enchants.fire) { glowHex = 0xff5a14; intensity = 2.8; }
  else if (enchants.thunder) { glowHex = 0x38bdf8; intensity = 2.8; }
  else if (enchants.vamp) { glowHex = 0xf43f5e; intensity = 2.4; }
  else if (stance === 'arcane') { glowHex = 0xa855f7; intensity = 1.8; }

  knightSwordMats.forEach((mat) => {
    mat.emissive = new THREE.Color(glowHex);
    mat.emissiveIntensity = intensity;
  });

  heroSwordLight.color.setHex(glowHex);
  heroSwordLight.intensity = intensity > 0 ? 4.8 : 0.6;
  heroVampRing.visible = enchants.vamp && world.hero.alive;
  lightningLine.visible = enchants.thunder && world.hero.alive;
}

function updateReachableStepMarkers() {
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  dirs.forEach(([dx, dz], idx) => {
    const m = stepMarkers[idx];
    if (!world.hero.alive || world.victory || isBusy) { m.visible = false; return; }
    const nx = world.hero.gx + dx, nz = world.hero.gz + dz;
    if (nx >= 0 && nx < GRID && nz >= 0 && nz < GRID && LAYOUT[nz][nx] !== 'W') {
      const hasEnemy = (world.boss.alive && world.boss.gx === nx && world.boss.gz === nz)
                    || (world.minion.alive && world.minion.gx === nx && world.minion.gz === nz);
      const isFlag = world.flag?.spawned && world.flag.gx === nx && world.flag.gz === nz;
      m.position.set(gridToWorld(nx), 0.07, gridToWorld(nz));
      m.material.color.setHex(hasEnemy ? 0xf43f5e : (isFlag ? 0xfacc15 : 0x38bdf8)).multiplyScalar(1.8);
      m.visible = true;
    } else {
      m.visible = false;
    }
  });
}

// ============================================================================
// 6. CINEMATIC TURN SEQUENCER (Async Skeletal Animations + GSAP)
// ============================================================================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// Game feel ("juice"): trauma shake, hit-stop, hit flash, knockback, number pops.
// All of it is visual only — none of it touches `world` state or turn order.
// ---------------------------------------------------------------------------
const REDUCE_MOTION = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const SHAKE_STRENGTH = REDUCE_MOTION ? 0.3 : 1.0; // accessibility: calmer camera
const FLASH_ENABLED = !REDUCE_MOTION;

// Trauma-based shake: events ADD trauma, it decays in real time, shake = trauma².
// Light hits barely nudge the view, crits and boss blows punch, and it always settles.
const shake = { trauma: 0, t: 0, offset: new THREE.Vector3(), roll: 0 };
const SHAKE_DECAY = 1.4;       // trauma lost per real second
const SHAKE_MAX_OFFSET = 0.32; // world units
const SHAKE_MAX_ROLL = 0.018;  // radians

function addTrauma(amount) {
  shake.trauma = Math.min(1, shake.trauma + amount);
}

// Kept for the existing call sites: old 0.18–0.36 intensities map onto the trauma tiers.
function shakeCamera(intensity = 0.25) {
  addTrauma(intensity * 2);
}

const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
// Called after OrbitControls.update(); the loop has already removed last frame's offset, so the
// controls never see (or accumulate) the shake. Returns true when there is an offset to apply.
function updateCameraShake(realDt) {
  shake.roll = 0;
  if (shake.trauma <= 0) return false;

  shake.trauma = Math.max(0, shake.trauma - SHAKE_DECAY * realDt);
  shake.t += realDt * 30;
  const amt = shake.trauma * shake.trauma * SHAKE_STRENGTH;
  // Summed sines at unrelated rates: a smooth shudder, not per-frame random buzz.
  const ox = Math.sin(shake.t * 1.7) * 0.6 + Math.sin(shake.t * 3.1) * 0.4;
  const oy = Math.sin(shake.t * 2.3) * 0.6 + Math.sin(shake.t * 4.3) * 0.4;
  _camRight.setFromMatrixColumn(camera.matrixWorld, 0);
  _camUp.setFromMatrixColumn(camera.matrixWorld, 1);
  shake.offset
    .addScaledVector(_camRight, ox * SHAKE_MAX_OFFSET * amt)
    .addScaledVector(_camUp, oy * SHAKE_MAX_OFFSET * amt);
  shake.roll = Math.sin(shake.t * 1.1) * SHAKE_MAX_ROLL * amt;
  return true;
}

// Hit-stop: freeze skeletal animation + particles for a few frames on impact.
// Only the newest call restores time, so two hits 30 ms apart never cut each other short.
let gameTimeScale = 1;
let hitStopId = 0;
function hitStop(duration = 0.06, slow = 0.04) {
  const myId = ++hitStopId;
  gameTimeScale = slow;
  setTimeout(() => {               // real time: keeps running while the game is slowed
    if (myId === hitStopId) gameTimeScale = 1;
  }, duration * 1000);
}

// Brief emissive flash on every lit material of a rig (skips the enchanted blades and
// unlit glow meshes, which own their own emissive state).
function flashRig(rig, hex = 0xffffff, ms = 90) {
  if (!FLASH_ENABLED || !rig) return;
  if (!rig._flashMats) {
    rig._flashMats = new Set();
    rig.model.traverse((m) => {
      if (m.isMesh && m.material?.emissive && !knightSwordMats.includes(m.material)) {
        rig._flashMats.add(m.material);
      }
    });
  }
  if (!rig._flashTimer) {
    rig._flashOrig = new Map();
    rig._flashMats.forEach((mat) => {
      rig._flashOrig.set(mat, { color: mat.emissive.getHex(), intensity: mat.emissiveIntensity });
    });
  } else {
    clearTimeout(rig._flashTimer);
  }
  rig._flashMats.forEach((mat) => {
    mat.emissive.setHex(hex);
    mat.emissiveIntensity = 0.55; // enough to read through bloom without blowing the model out
  });
  rig._flashTimer = setTimeout(() => {
    rig._flashOrig.forEach((o, mat) => {
      mat.emissive.setHex(o.color);
      mat.emissiveIntensity = o.intensity;
    });
    rig._flashTimer = null;
  }, ms);
}

// Visual-only knockback: nudges the model inside its root, then springs back to rest.
const _kb = new THREE.Vector3();
function knockback(targetRig, fromPos, dist = 0.28) {
  if (!targetRig) return;
  _kb.copy(targetRig.root.position).sub(fromPos).setY(0);
  if (_kb.lengthSq() < 1e-6) return;
  _kb.normalize().multiplyScalar(dist);
  const local = targetRig.root.worldToLocal(targetRig.root.position.clone().add(_kb));
  gsap.fromTo(
    targetRig.model.position,
    { x: local.x, z: local.z },
    { x: 0, z: 0, duration: 0.32, ease: 'power3.out', overwrite: true }
  );
}

// Landing squash & stretch on the hero after each step (small tier: no shake on footsteps).
function landSquash(rig) {
  gsap.fromTo(
    rig.root.scale,
    { x: 1.07, y: 0.9, z: 1.07 },
    { x: 1, y: 1, z: 1, duration: 0.24, ease: 'back.out(2.6)', overwrite: true }
  );
}

// Damage numbers pop with overshoot, then rise, drift sideways and fade, so stacked hits fan out.
function spawn3DFloatingNumber(worldPos, text, colorHex, opts = {}) {
  const v = worldPos.clone();
  v.y += 2.2;
  v.project(camera);
  if (v.z > 1) return;
  const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
  const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
  const big = Boolean(opts.big);

  const el = document.createElement('div');
  el.className = 'absolute font-fantasy font-bold tracking-wide pointer-events-none select-none whitespace-nowrap';
  el.style.left = `${sx}px`;
  el.style.top = `${sy}px`;
  el.style.fontSize = big ? '1.45rem' : '0.95rem';
  el.style.color = colorHex;
  el.style.textShadow = `0 2px 0 rgba(0,0,0,0.9), 0 0 14px ${colorHex}66, 0 4px 14px rgba(0,0,0,0.95)`;
  el.textContent = text;
  document.getElementById('float-layer').appendChild(el);

  const drift = (Math.random() - 0.5) * 56;
  gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.35, opacity: 1 });
  gsap.timeline({ onComplete: () => el.remove() })
    .to(el, { scale: big ? 1.3 : 1.05, duration: 0.18, ease: 'back.out(3)' })
    .to(el, { scale: big ? 1.1 : 1, duration: 0.12, ease: 'power1.out' })
    .to(el, { y: big ? -70 : -52, x: drift, opacity: 0, duration: 0.75, ease: 'power2.out' }, '-=0.02');
}

async function triggerVictoryFinale() {
  world.victory = true;
  world.hero.facing = 0;
  gsap.to(heroRig.root.rotation, { y: 0, duration: 0.25 });
  heroRig.fadeTo('Cheer', 0.15, true);
  sfx.victory();
  vfx.spawnLightPillar(heroRig.root.position, 0xfacc15, gsap);
  vfx.burstSparks(heroRig.root.position.clone().setY(1.2), 0xfacc15, 48, 5.8);
  spawn3DFloatingNumber(heroRig.root.position, '🏆 凯旋通关!', '#fde047');
  setBanner('讨伐凯旋！已夺取黄金胜利战旗！');

  if (window.confetti) {
    window.confetti({ particleCount: 90, spread: 75, origin: { y: 0.62 } });
  }

  // Populate Victory Modal Summary
  const stanceNames = { crit: '骑士剑盾', pierce: '破军巨剑', arcane: '疾风双刃' };
  const activeEnc = [
    enchants.fire ? '烈焰' : null,
    enchants.thunder ? '雷电' : null,
    enchants.vamp ? '鲜血' : null
  ].filter(Boolean);
  const elTurns = document.getElementById('vic-turns');
  const elHp = document.getElementById('vic-hp');
  const elBuild = document.getElementById('vic-build');
  if (elTurns) elTurns.textContent = `${world.turn} 回合`;
  if (elHp) elHp.textContent = `${world.hero.hp} / ${world.hero.maxHp}`;
  if (elBuild) elBuild.textContent = `${stanceNames[stance]}${activeEnc.length ? ' · ' + activeEnc.join('+') : ''}`;

  await sleep(360);
  const modalEl = document.getElementById('victory-modal');
  if (modalEl) {
    modalEl.classList.remove('hidden');
    modalEl.style.display = 'flex';
  }
}

async function claimVictoryFlagDirectly() {
  if (isBusy || world.victory || !world.flag?.spawned || !world.hero.alive) return;
  isBusy = true;
  updateReachableStepMarkers();

  // Smoothly walk step-by-step along BFS path onto the flag tile
  let guard = 0;
  while ((world.hero.gx !== world.flag.gx || world.hero.gz !== world.flag.gz) && guard < 16) {
    guard++;
    const step = findNextStepToward(world.flag.gx, world.flag.gz);
    if (!step) break;
    const nx = world.hero.gx + step[0];
    const nz = world.hero.gz + step[1];
    world.hero.facing = Math.atan2(step[0], step[1]);
    gsap.to(heroRig.root.rotation, { y: world.hero.facing, duration: 0.12 });
    world.hero.gx = nx;
    world.hero.gz = nz;
    world.turn++;
    heroRig.fadeTo('Running_A', 0.08, true);
    sfx.step();
    await gsap.to(heroRig.root.position, {
      x: gridToWorld(nx),
      z: gridToWorld(nz),
      duration: 0.22,
      ease: 'none'
    });
    revealFog(world, nx, nz, true);
  }

  if (world.hero.gx === world.flag.gx && world.hero.gz === world.flag.gz) {
    await triggerVictoryFinale();
    mementos.push(JSON.parse(JSON.stringify(world)));
  } else {
    heroRig.fadeTo(heroRig.defaultIdle, 0.15, true);
  }
  isBusy = false;
  syncSceneFromState(false);
}

async function executePlayerStep(dx, dz) {
  if (isBusy || world.victory) return;
  if (!world.hero.alive) {
    setBanner('勇者已倒下 · 点击底部「时光回溯」逆转时空');
    return;
  }

  const nx = world.hero.gx + dx;
  const nz = world.hero.gz + dz;
  if (nx < 0 || nx >= GRID || nz < 0 || nz >= GRID) return;
  if (LAYOUT[nz][nx] === 'W') return;

  isBusy = true;
  updateReachableStepMarkers();

  world.turn++;
  world.hero.facing = Math.atan2(dx, dz);
  gsap.to(heroRig.root.rotation, { y: world.hero.facing, duration: 0.14 });

  // Combat vs Move
  if (world.boss.alive && world.boss.gx === nx && world.boss.gz === nz) {
    await animateHeroAttack(world.boss, activeBossRig, true);
  } else if (world.minion.alive && world.minion.gx === nx && world.minion.gz === nz) {
    await animateHeroAttack(world.minion, minionRig, false);
  } else {
    // Smooth Skeletal Run to Tile
    world.hero.gx = nx;
    world.hero.gz = nz;
    heroRig.fadeTo('Running_A', 0.1, true);
    sfx.step();
    await gsap.to(heroRig.root.position, {
      x: gridToWorld(nx),
      z: gridToWorld(nz),
      duration: 0.28,
      ease: 'power2.out'
    });
    landSquash(heroRig);
    heroRig.fadeTo(heroRig.defaultIdle, 0.16, true);
    revealFog(world, nx, nz, true);

    // Check if stepped onto Golden Victory Banner!
    if (world.flag?.spawned && nx === world.flag.gx && nz === world.flag.gz) {
      await triggerVictoryFinale();
      mementos.push(JSON.parse(JSON.stringify(world)));
      isBusy = false;
      syncSceneFromState(false);
      return;
    }

    // Tile Props Interaction
    const code = LAYOUT[nz][nx];
    if (code === 'C' && !world.chestOpened) {
      world.chestOpened = true;
      world.hero.atk += 6;
      world.gold += 40;
      lastPattern = 'composite';
      heroRig.fadeTo('Interact', 0.12, false);
      sfx.magicChime([587.33, 739.99, 880, 1174.66]);
      if (chestLidNode) gsap.to(chestLidNode.rotation, { x: -1.75, duration: 0.7, ease: 'back.out(1.7)' });
      if (chestCoinsMesh) chestCoinsMesh.visible = true;
      vfx.spawnLightPillar(heroRig.root.position, 0xfacc15, gsap);
      vfx.burstSparks(heroRig.root.position.clone().setY(0.7), 0xfacc15, 34, 4.8);
      spawn3DFloatingNumber(heroRig.root.position, '圣物箱 · 攻击 +6 · 金币 +40', '#fde047');
      setBanner('开启宝箱 · 基础攻击永久 +6，获得 40 金币');
      await sleep(360);
    } else if (code === 'F' && !world.fountainUsed) {
      world.fountainUsed = true;
      world.hero.hp = Math.min(world.hero.maxHp, world.hero.hp + 45);
      sfx.magicChime([523.25, 659.25, 783.99, 1046.5]);
      if (shrinePotionGroup) shrinePotionGroup.visible = false;
      if (shrineRune) shrineRune.visible = false;
      vfx.spawnLightPillar(heroRig.root.position, 0x10b981, gsap);
      spawn3DFloatingNumber(heroRig.root.position, '+45 圣泉治愈', '#34d399');
      setBanner('饮用翡翠圣泉 · 恢复 45 点生命');
      await sleep(260);
    } else if (code === 'H') {
      world.hero.hp = Math.max(1, world.hero.hp - 8);
      heroRig.fadeTo('Hit_A', 0.08, false);
      shakeCamera(0.22);
      flashRig(heroRig, biome === 'ice' ? 0x7dd3fc : 0xff7a2e);
      vfx.burstSparks(heroRig.root.position.clone().setY(0.3), biome === 'ice' ? 0x38bdf8 : 0xff5a14, 18, 3.4);
      spawn3DFloatingNumber(heroRig.root.position, '-8 地形陷阱', '#fb923c');
      await sleep(220);
    }
  }

  syncSceneFromState(false);

  // Enemy AI Turn (skip if Boss was just slain so nothing interrupts your victory!)
  if (world.boss.alive) {
    await runEnemyPhase();
  }

  // Save Memento Snapshot (Chapter 18)
  mementos.push(JSON.parse(JSON.stringify(world)));
  isBusy = false;
  syncSceneFromState(false);

  if (pendingFlagClaim && world.flag?.spawned && !world.victory) {
    pendingFlagClaim = false;
    claimVictoryFlagDirectly();
  }
}

async function animateHeroAttack(targetData, targetRig, isBoss) {
  lastPattern = 'decorator';
  const w = WEAPONS[stance];
  const tPos = targetRig.root.position.clone();
  const slashHex = enchants.fire ? 0xff5a14 : enchants.thunder ? 0x38bdf8 : enchants.vamp ? 0xf43f5e : 0xe2e8f0;
  let total = 0;

  for (let h = 0; h < w.hits; h++) {
    // Strategy: this weapon's own formula for one hit
    const isCrit = rollChance(w.critChance);
    let dmg = Math.round(world.hero.atk * w.mult * (isCrit ? w.critMult : 1));
    // Decorators: every socketed rune wraps THIS hit
    let shieldBonus = 0;
    if (enchants.fire) dmg += RUNES.fire.bonus;
    if (enchants.thunder) { dmg += RUNES.thunder.bonus; shieldBonus = RUNES.thunder.shieldBreak; }

    const clip = h === 0 ? (isCrit ? w.critClip ?? w.clip : w.clip) : (w.clip2 ?? w.clip);
    heroRig.fadeTo(clip, h === 0 ? 0.08 : 0.04, false);
    await sleep(h === 0 ? 170 : 110);
    vfx.spawnSlashArc(heroRig.root.position, world.hero.facing + (h % 2 ? 0.9 : 0), slashHex, gsap);
    sfx.slash(isCrit, stance === 'pierce');

    // Chain of Responsibility: Shield -> Armor -> HP
    let rem = dmg;
    if (targetData.shield > 0) {
      const eff = rem + shieldBonus;
      const absorbed = Math.min(targetData.shield, eff);
      targetData.shield -= absorbed;
      rem = Math.max(0, eff - absorbed);
      vfx.burstSparks(tPos.clone().setY(1.1), 0x38bdf8, 24, 4.6);
      spawn3DFloatingNumber(tPos.clone().setY(0.45), `碎盾 -${absorbed}`, '#38bdf8');
    }
    if (rem > 0 && targetData.armor > 0) rem = Math.max(1, rem - targetData.armor);
    targetData.hp = Math.max(0, targetData.hp - rem);
    total += rem;

    const heavy = isCrit || stance === 'pierce';
    shakeCamera(heavy ? 0.36 : 0.18);
    hitStop(heavy ? 0.12 : 0.05);
    flashRig(targetRig);
    knockback(targetRig, heroRig.root.position, heavy ? 0.42 : 0.22);
    vfx.burstSparks(tPos.clone().setY(1.0), slashHex, heavy ? 40 : 22, heavy ? 5.6 : 4.6);
    const label = `${w.hits > 1 ? `${h + 1}段 ` : ''}${isCrit ? '暴击 ' : ''}-${rem}`;
    spawn3DFloatingNumber(tPos, label, isCrit ? '#fde047' : '#fb7185', { big: heavy });

    if (enchants.vamp && rem > 0) {
      const heal = Math.max(2, Math.round(rem * RUNES.vamp.leech));
      world.hero.hp = Math.min(world.hero.maxHp, world.hero.hp + heal);
      vfx.spawnShockwaveRing(heroRig.root.position, 0xf43f5e, 1.3, gsap);
      spawn3DFloatingNumber(heroRig.root.position, `鲜血汲取 +${heal}`, '#4ade80');
    }
    if (targetData.hp <= 0) break;
    if (h < w.hits - 1) await sleep(190);
  }
  const rem = total;

  if (targetData.hp <= 0) {
    targetData.alive = false;
    addTrauma(isBoss ? 0.55 : 0.3);
    hitStop(isBoss ? 0.15 : 0.09);
    targetRig.fadeTo('Death_C_Skeletons', 0.12, false);
    vfx.spawnShockwaveRing(tPos, 0xfacc15, 2.2, gsap);
    vfx.burstSparks(tPos.clone().setY(0.9), 0xfacc15, 42, 5.5);
    const bounty = isBoss ? 60 : 15;
    world.gold += bounty;
    spawn3DFloatingNumber(tPos.clone().setY(0.2), `+${bounty} 金币`, '#facc15');
    setBanner(isBoss ? '讨伐成功！地下城领主已灰飞烟灭' : `击溃巡逻骷髅兵 · 获得 ${bounty} 金币`);
    await sleep(620);
    vfx.burstSparks(tPos.clone().setY(0.35), isBoss ? 0x38bdf8 : 0xfacc15, 22, 3.2);
    await gsap.to(targetRig.root.position, { y: -1.35, duration: 0.36, ease: 'power2.in' });
    targetRig.root.visible = false;
    targetRig.root.position.y = 0;

    if (isBoss) {
      // Spawn Golden Royal Victory Banner from the sky onto Boss's tile!
      world.flag = { spawned: true, gx: targetData.gx, gz: targetData.gz };
      victoryFlagGroup.position.set(gridToWorld(targetData.gx), 6.5, gridToWorld(targetData.gz));
      victoryFlagGroup.visible = true;
      sfx.magicChime([523.25, 659.25, 783.99, 1046.5]);
      await gsap.to(victoryFlagGroup.position, { y: 0, duration: 0.62, ease: 'bounce.out' });
      shakeCamera(0.24);
      vfx.spawnLightPillar(victoryFlagGroup.position, 0xfacc15, gsap);
      vfx.burstSparks(victoryFlagGroup.position.clone().setY(0.4), 0xfacc15, 32, 4.6);
      spawn3DFloatingNumber(victoryFlagGroup.position, '🚩 黄金战旗降临!', '#fde047');
      setBanner('领主已讨伐！点击或踏上「黄金胜利战旗」即可凯旋通关！');
    }
  } else {
    targetRig.fadeTo('Hit_A', 0.08, false);
    setBanner(w.hits > 1 ? `${WEAPONS[stance].short} ${w.hits} 段连斩 · 共造成 ${rem} 点伤害` : `命中目标 · 造成 ${rem} 点伤害`);
    await sleep(320);
  }
}

// Damage to the hero also runs a small chain: Sword&Shield block -> HP.
function damageHero(raw) {
  const block = WEAPONS[stance].block;
  const dealt = block ? Math.round(raw * (1 - block)) : raw;
  world.hero.hp = Math.max(0, world.hero.hp - dealt);
  if (block) {
    lastPattern = 'chain';
    const p = heroRig.root.position;
    vfx.burstSparks(p.clone().setY(1.0), 0x7dd3fc, 14, 3.4);
    spawn3DFloatingNumber(p.clone().setY(0.6), `格挡 ${raw - dealt}`, '#7dd3fc');
  }
  return dealt;
}

async function runEnemyPhase() {
  // 1) Skeleton Minion
  const m = world.minion;
  if (m.alive && world.explored[m.gz][m.gx]) {
    const dist = Math.abs(m.gx - world.hero.gx) + Math.abs(m.gz - world.hero.gz);
    const face = Math.atan2(world.hero.gx - m.gx, world.hero.gz - m.gz);
    gsap.to(minionRig.root.rotation, { y: face, duration: 0.15 });

    if (dist === 1) {
      minionRig.fadeTo('1H_Melee_Attack_Chop', 0.1, false);
      await sleep(200);
      sfx.slash(false, false);
      const mDealt = damageHero(m.atk);
      heroRig.fadeTo(WEAPONS[stance].block ? 'Block_Hit' : 'Hit_A', 0.08, false);
      shakeCamera(0.18);
      hitStop(0.05);
      flashRig(heroRig, 0xff3b3b);
      knockback(heroRig, minionRig.root.position, 0.2);
      vfx.burstSparks(heroRig.root.position.clone().setY(0.9), 0xf87171, 16, 3.6);
      spawn3DFloatingNumber(heroRig.root.position, `-${mDealt}`, '#f87171');
      await sleep(240);
    } else if (dist <= 3) {
      const moved = stepUnitGrid(m);
      if (moved) {
        minionRig.fadeTo('Walking_D_Skeletons', 0.1, true);
        await gsap.to(minionRig.root.position, {
          x: gridToWorld(m.gx),
          z: gridToWorld(m.gz),
          duration: 0.28,
          ease: 'power1.inOut'
        });
        minionRig.fadeTo('Idle_Combat', 0.15, true);
      }
    }
  }

  // 2) Boss AI DSL Interpreter Execution (Chapter 27)
  const b = world.boss;
  if (b.alive && world.explored[b.gz][b.gx]) {
    const hpPct = (b.hp / b.maxHp) * 100;
    const action = hpPct < bossAST.hpLt ? bossAST.action : bossAST.elseAction;
    const dist = Math.abs(b.gx - world.hero.gx) + Math.abs(b.gz - world.hero.gz);
    b.facing = Math.atan2(world.hero.gx - b.gx, world.hero.gz - b.gz);
    gsap.to(activeBossRig.root.rotation, { y: b.facing, duration: 0.16 });

    if (action === 'CAST HEAL' && b.mp >= 15) {
      b.mp -= 15;
      b.hp = Math.min(b.maxHp, b.hp + 32);
      lastPattern = 'interpreter';
      activeBossRig.fadeTo('Spellcast_Raise', 0.12, false);
      sfx.magicChime([440, 554.37, 659.25, 880]);
      vfx.spawnLightPillar(activeBossRig.root.position, 0x10b981, gsap);
      spawn3DFloatingNumber(activeBossRig.root.position, '巫术治愈 +32', '#34d399');
      setBanner('Boss AI 脚本触发：残血吟唱治疗术');
      await sleep(420);
    } else if (action === 'CAST BERSERK' && !b.berserk) {
      b.berserk = true;
      b.atk = 34;
      b.armor = 0;
      lastPattern = 'interpreter';
      activeBossRig.fadeTo('Taunt', 0.12, false);
      sfx.slash(true, true);
      vfx.spawnLightPillar(activeBossRig.root.position, 0xf43f5e, gsap);
      spawn3DFloatingNumber(activeBossRig.root.position, '狂暴觉醒 · 攻击暴涨!', '#fb7185');
      setBanner('Boss AI 脚本触发：进入狂暴状态');
      await sleep(420);
    } else if (action === 'CAST SHIELD' && b.mp >= 10) {
      b.mp -= 10;
      b.shield += 26;
      lastPattern = 'interpreter';
      activeBossRig.fadeTo('Spellcast_Raise', 0.12, false);
      sfx.magicChime([392, 523.25, 659.25, 783.99]);
      vfx.spawnLightPillar(activeBossRig.root.position, 0x38bdf8, gsap);
      spawn3DFloatingNumber(activeBossRig.root.position, '奥术晶盾 +26', '#38bdf8');
      setBanner('Boss AI 脚本触发：重塑奥术护盾');
      await sleep(420);
    } else {
      if (dist <= 1) {
        activeBossRig.fadeTo('1H_Melee_Attack_Jump_Chop', 0.1, false);
        await sleep(260);
        sfx.slash(true, true);
        const bDealt = damageHero(b.atk);
        heroRig.fadeTo(world.hero.hp <= 0 ? 'Death_A' : (WEAPONS[stance].block ? 'Block_Hit' : 'Hit_A'), 0.08, false);
        shakeCamera(0.34);
        hitStop(0.09);
        flashRig(heroRig, 0xff3b3b);
        knockback(heroRig, activeBossRig.root.position, 0.34);
        vfx.spawnSlashArc(activeBossRig.root.position, b.facing, biome === 'ice' ? 0x38bdf8 : 0xff451a, gsap);
        vfx.burstSparks(heroRig.root.position.clone().setY(1.0), 0xef4444, 26, 4.5);
        spawn3DFloatingNumber(heroRig.root.position, `-${bDealt}`, '#ef4444', { big: true });
        await sleep(340);
      } else if (dist <= 4) {
        const moved = stepUnitGrid(b);
        if (moved) {
          activeBossRig.fadeTo('Walking_A', 0.12, true);
          await gsap.to(activeBossRig.root.position, {
            x: gridToWorld(b.gx),
            z: gridToWorld(b.gz),
            duration: 0.3,
            ease: 'power1.inOut'
          });
          [bossIceRig, bossLavaRig].forEach((br) => {
            br.root.position.copy(activeBossRig.root.position);
          });
          activeBossRig.fadeTo('Idle_Combat', 0.15, true);
        }
      }
    }
  }

  if (world.hero.hp <= 0 && world.hero.alive) {
    world.hero.alive = false;
    heroRig.fadeTo('Death_A', 0.1, false);
    setBanner('勇者力竭倒下 · 点击底部「时光回溯」发动备忘录模式');
  }
}

function stepUnitGrid(u) {
  const dirs = [
    [Math.sign(world.hero.gx - u.gx), 0],
    [0, Math.sign(world.hero.gz - u.gz)]
  ];
  for (const [dx, dz] of dirs) {
    if (!dx && !dz) continue;
    const nx = u.gx + dx, nz = u.gz + dz;
    if (LAYOUT[nz][nx] === 'W') continue;
    if (nx === world.hero.gx && nz === world.hero.gz) continue;
    if (world.boss.alive && u !== world.boss && nx === world.boss.gx && nz === world.boss.gz) continue;
    if (world.minion.alive && u !== world.minion && nx === world.minion.gx && nz === world.minion.gz) continue;
    u.gx = nx;
    u.gz = nz;
    return true;
  }
  return false;
}

// ============================================================================
// 7. HUD BINDINGS, RAYCAST PICKING & RENDER LOOP
// ============================================================================
function setBanner(txt) {
  const el = document.getElementById('toast-banner');
  if (!el || el.textContent === txt) return;
  el.textContent = txt;
  gsap.fromTo(el, { scale: 0.94, opacity: 0.55 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(2.2)', overwrite: true });
}

function syncHUD() {
  const hPct = (world.hero.hp / world.hero.maxHp) * 100;
  document.getElementById('hud-hero-hp').textContent = `${world.hero.hp} / ${world.hero.maxHp}`;
  document.getElementById('bar-hero-hp').style.width = `${hPct}%`;
  setTimeout(() => {
    document.getElementById('bar-hero-trail').style.width = `${hPct}%`;
  }, 180);

  const bName = biome === 'ice' ? '霜语巫妖·领主' : '熔核战狂·领主';
  document.getElementById('hud-boss-name').textContent = !world.boss.alive
    ? `${bName} (已讨伐)`
    : (world.boss.berserk ? `${bName} [狂暴]` : bName);
  document.getElementById('hud-boss-hp').textContent = `${world.boss.hp}${world.boss.shield > 0 ? ` + ${world.boss.shield}盾` : ''}`;
  const tot = world.boss.maxHp + world.boss.shield;
  document.getElementById('bar-boss-hp').style.width = `${(world.boss.hp / tot) * 100}%`;
  document.getElementById('bar-boss-shield').style.width = `${(world.boss.shield / tot) * 100}%`;

  // Zone badge + biome picker cards
  const isIceZone = biome === 'ice';
  document.getElementById('btn-ice').dataset.active = String(isIceZone);
  document.getElementById('btn-lava').dataset.active = String(!isIceZone);
  const zoneName = document.getElementById('zone-name');
  const zoneIcon = document.getElementById('zone-icon');
  if (zoneName.dataset.biome !== biome) {
    zoneName.dataset.biome = biome;
    zoneName.textContent = isIceZone ? '极寒冰窟' : '熔岩地狱';
    zoneName.className = `font-fantasy hud-label font-bold ${isIceZone ? 'text-sky-200' : 'text-orange-200'}`;
    zoneIcon.className = `zone-icon${isIceZone ? '' : ' lava'}`;
    zoneIcon.innerHTML = `<i data-lucide="${isIceZone ? 'snowflake' : 'flame'}" class="w-4 h-4"></i>`;
    window.lucide?.createIcons();
  }

  renderLoadoutHUD();

  const rewindable = Math.max(0, mementos.length - 1);
  document.getElementById('btn-rewind').disabled = rewindable === 0 || isBusy;
  document.getElementById('turn-pill').textContent = `T${world.turn}`;
  document.getElementById('rewind-count').textContent = rewindable ? `可回溯 ${rewindable} 步` : '无可回溯';
  renderCodeDrawer();
}

function renderCodeDrawer() {
  const titleEl = document.getElementById('xray-title');
  const preEl = document.getElementById('xray-pre');
  if (!titleEl || !preEl) return;

  const stratCls = WEAPONS[stance].strategy;
  const runeChain = (world?.loadout?.sockets[stance] ?? []).filter(Boolean);
  if (lastPattern === 'composite') {
    const L = world.loadout;
    titleEl.textContent = '第19章 组合模式 · 背包是一棵树';
    preEl.textContent = codeLang === 'kotlin'
      ? `sealed interface Item { val name: String }\nclass Rune(override val name: String) : Item\nclass Weapon(override val name: String, val sockets: List<Rune>) : Item\nclass Bag(override val name: String, val items: List<Item>) : Item\n\n// 背包 → ${Object.keys(WEAPONS).length} 把武器 + 符文袋(${L.bag.length})\nbackpack.items.forEach { it.render() }`
      : `interface Item { String name(); }\nrecord Rune(String name) implements Item {}\nrecord Weapon(String name, List<Rune> sockets) implements Item {}\nrecord Bag(String name, List<Item> items) implements Item {}\n\n// 背包 → ${Object.keys(WEAPONS).length} 把武器 + 符文袋(${L.bag.length})\nfor (Item it : backpack.items()) it.render();`;
    return;
  }
  if (lastPattern === 'chain') {
    titleEl.textContent = '第24章 职责链模式 · 伤害结算链';
    preEl.textContent = codeLang === 'kotlin'
      ? `val chain = BlockHandler(0.30)   // 剑盾格挡\n  .then(ShieldHandler())          // 护盾\n  .then(ArmorHandler())           // 护甲\n  .then(HpHandler())              // 生命\nchain.handle(incomingHit)`
      : `DamageHandler chain = new BlockHandler(0.30);\nchain.setNext(new ShieldHandler())\n     .setNext(new ArmorHandler())\n     .setNext(new HpHandler());\nchain.handle(incomingHit);`;
    return;
  }
  if (lastPattern === 'memento') {
    titleEl.textContent = '第18章 备忘录模式 · 时光回溯快照栈';
    preEl.textContent = codeLang === 'kotlin'
      ? `class HistoryCaretaker {\n  private val snapshots = ArrayDeque<DungeonMemento>()\n  fun save(w: DungeonWorld) = snapshots.addLast(w.snapshot())\n  fun rewind(w: DungeonWorld) = w.restore(snapshots.removeLast())\n} // 已精确还原至 Turn ${world.turn}`
      : `public final class HistoryCaretaker {\n  private final Deque<DungeonMemento> stack = new ArrayDeque<>();\n  public void save(DungeonWorld w) { stack.push(w.snapshot()); }\n  public void rewind(DungeonWorld w) { w.restore(stack.pop()); }\n} // 已精确还原至 Turn ${world.turn}`;
  } else if (lastPattern === 'factory') {
    const fac = biome === 'ice' ? 'IceCitadelBiomeFactory' : 'InfernalForgeBiomeFactory';
    titleEl.textContent = '第15章 抽象工厂模式 · 3D 生态产品族';
    preEl.textContent = codeLang === 'kotlin'
      ? `val biomeFactory: DungeonBiomeFactory = ${fac}()\nstage.spawnOverlord(biomeFactory.createBoss())\nstage.applyAtmosphere(biomeFactory.createLighting())`
      : `DungeonBiomeFactory factory = new ${fac}();\nstage.spawnOverlord(factory.createBoss());\nstage.applyAtmosphere(factory.createLighting());`;
  } else if (lastPattern === 'interpreter') {
    titleEl.textContent = '第27章 解释器模式 · Boss AI 战术 AST';
    preEl.textContent = codeLang === 'kotlin'
      ? `val ast: AiNode = BossDslParser.parse(\n  "${bossAST.raw}"\n)\nval cmd = ast.interpret(boss.combatContext)`
      : `AiNode ast = BossDslParser.parse(\n  "${bossAST.raw}"\n);\nAiCommand cmd = ast.interpret(boss.combatContext());`;
  } else {
    titleEl.textContent = '第2/6章 策略 + 装饰模式 · 武器与符文';
    const hits = WEAPONS[stance].hits;
    if (codeLang === 'kotlin') {
      let s = `var strike: Strike = ${stratCls}()   // ${hits} 段`;
      runeChain.forEach((r) => { s += `\nstrike = ${RUNES[r].decorator}(strike)`; });
      preEl.textContent = s + `\nrepeat(${hits}) { strike.hit(target) }   // 每段都走一遍符文`;
    } else {
      let s = `Strike strike = new ${stratCls}();   // ${hits} 段`;
      runeChain.forEach((r) => { s += `\nstrike = new ${RUNES[r].decorator}(strike);`; });
      preEl.textContent = s + `\nfor (int i = 0; i < ${hits}; i++) strike.hit(target);`;
    }
  }
}

// ---------------------------------------------------------------------------
// Loadout HUD + backpack rendering (all state lives in world.loadout / world.gold)
// ---------------------------------------------------------------------------
let bpSelected = 'crit';
let bpHeld = null;      // rune picked up by click, waiting for a slot
let bpConfirm = null;   // { w, slot } — socketed rune the player clicked (offer to pay & remove)
let bpNotice = '';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// data-tip-rune / data-tip-ctx drive the hover tooltip: a rune's meaning shows only on hover / focus.
const gemHTML = (rune, cls, ctx = 'info') => rune
  ? `<span class="${cls} ${rune}" data-tip-rune="${rune}" data-tip-ctx="${ctx}"><i data-lucide="${RUNES[rune].icon}" class="w-1/2 h-1/2"></i></span>`
  : `<span class="${cls} empty"><i data-lucide="plus" class="w-1/3 h-1/3"></i></span>`;

function renderLoadoutHUD() {
  if (!world?.loadout) return;
  const w = WEAPONS[stance];
  const btn = document.getElementById('hud-weapon');
  if (btn.dataset.weapon !== stance) {
    btn.dataset.weapon = stance;
    btn.innerHTML = `<i data-lucide="${w.icon}" class="w-6 h-6"></i><span class="slot-name">${w.short}</span>`;
  }
  document.getElementById('hud-weapon-name').textContent = w.name;
  document.getElementById('hud-weapon-tag').textContent = w.tag;
  const sockets = world.loadout.sockets[stance];
  const key = sockets.join(',');
  const box = document.getElementById('hud-sockets');
  if (box.dataset.key !== key) {
    box.dataset.key = key;
    box.innerHTML = sockets.map((r) => gemHTML(r, 'mini-gem')).join('')
      + `<span class="hud-tiny text-slate-400 self-center ml-1">${sockets.filter(Boolean).length}/${w.slots} 符文</span>`;
  }
  document.getElementById('hud-gold').textContent = world.gold;
  window.lucide?.createIcons();
  if (uiStack.some((x) => x.id === 'backpack')) renderBackpack();
}

function statRow(label, n) {
  return `<div class="flex items-center gap-2"><span class="hud-small text-slate-400 w-10">${label}</span>
    <span class="flex gap-1">${[1, 2, 3, 4, 5].map((i) => `<span class="pip${i <= n ? ' on' : ''}"></span>`).join('')}</span></div>`;
}

function renderBackpack() {
  const body = document.getElementById('bp-body');
  if (!body || !world?.loadout) return;
  const focusKey = document.activeElement?.dataset?.fk;   // keep keyboard focus across re-renders
  const L = world.loadout;
  const sel = WEAPONS[bpSelected];
  const selSockets = L.sockets[bpSelected];
  document.getElementById('bp-gold').textContent = world.gold;

  const weaponList = Object.entries(WEAPONS).map(([id, w]) => `
    <button class="bp-weapon hud-btn" data-fk="w-${id}" data-selected="${id === bpSelected}" data-drop-w="${id}" onclick="uiActions.bpSelect('${id}')">
      <span class="wicon"><i data-lucide="${w.icon}" class="w-6 h-6"></i></span>
      <span class="flex-1 min-w-0">
        <span class="flex items-center gap-2"><span class="font-fantasy hud-label font-bold">${w.name}</span>${id === L.equipped ? '<span class="bp-equipped hud-tiny">装备中</span>' : ''}</span>
        <span class="block hud-small opacity-70">${w.tag} · ${w.hits} 段 · ${w.slots} 符文槽</span>
      </span>
      <span class="flex gap-1">${L.sockets[id].map((r) => gemHTML(r, 'mini-gem')).join('')}</span>
    </button>`).join('');

  const sockets = selSockets.map((r, i) => {
    const awaiting = !r && bpHeld;
    const open = bpConfirm?.w === bpSelected && bpConfirm?.slot === i;
    return `
    <button class="bp-gem ${r || 'empty'} hud-btn${awaiting ? ' awaiting' : ''}" data-fk="s-${bpSelected}-${i}" data-open="${open}"
            data-drop-w="${bpSelected}" data-drop-slot="${i}" ${r ? `data-tip-rune="${r}" data-tip-ctx="socket"` : ''}
            onclick="uiActions.bpSlot('${bpSelected}', ${i})"
            aria-label="${r ? `已镶嵌${RUNES[r].name}：${RUNES[r].desc}。点击拆下` : (bpHeld ? `空符文槽，点击镶嵌${RUNES[bpHeld].name}` : '空符文槽')}">
      <i data-lucide="${r ? RUNES[r].icon : 'plus'}" class="w-6 h-6"></i>
    </button>`;
  }).join('');

  let confirm = '';
  if (bpConfirm && bpConfirm.w === bpSelected && selSockets[bpConfirm.slot]) {
    const rich = world.gold >= UNSOCKET_COST;
    confirm = `<div class="mt-3 p-3 rounded-2xl bg-black/30 border border-white/10 flex items-center justify-between gap-3">
      <span class="hud-small text-slate-200">把这颗符文拆回符文袋？</span>
      <span class="flex gap-2">
        <button class="bp-action hud-btn hud-small text-slate-300" data-fk="cancel-unsocket" onclick="uiActions.bpSlot('${bpSelected}', ${bpConfirm.slot})">取消</button>
        <button class="bp-action ghost hud-btn hud-small whitespace-nowrap" data-fk="unsocket" ${rich ? '' : 'disabled'}
                onclick="uiActions.unsocket('${bpSelected}', ${bpConfirm.slot})">拆下 · ${UNSOCKET_COST} 金币</button>
      </span></div>`;
  }

  const bag = L.bag.length
    ? L.bag.map((r, i) => `
      <button class="bag-gem hud-btn" draggable="true" data-drag-rune="${r}" data-held="${bpHeld === r}" data-fk="bag-${r}-${i}"
              data-tip-rune="${r}" data-tip-ctx="bag" onclick="uiActions.bpHold('${r}')" aria-label="${RUNES[r].name}：${RUNES[r].desc}">
        ${gemHTML(r, 'bp-gem', 'bag')}
      </button>`).join('')
    : `<div class="hud-small text-slate-500 px-1 self-center">符文都镶在武器上了</div>`;

  body.innerHTML = `
    <div class="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-4">
      <div class="space-y-2">
        <div class="hud-tiny text-amber-200/70 tracking-widest">武器</div>
        ${weaponList}
      </div>
      <div class="rounded-2xl bg-black/25 border border-white/10 p-4">
        <div class="flex items-start gap-3">
          <span class="wicon" style="width:64px;height:64px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(160deg,rgba(180,128,38,.45),rgba(113,63,18,.55));border:2px solid rgba(250,204,21,.7);color:#fef3c7">
            <i data-lucide="${sel.icon}" class="w-8 h-8"></i></span>
          <div class="flex-1">
            <div class="font-fantasy text-xl font-bold text-amber-100">${sel.name}</div>
            <div class="hud-small text-slate-300 mt-1">${sel.desc}</div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 mt-4">${statRow('攻击', sel.stats.atk)}${statRow('速度', sel.stats.speed)}${statRow('防御', sel.stats.def)}</div>
        <div class="hud-tiny text-amber-200/70 tracking-widest mt-4 mb-2">符文槽 · ${selSockets.filter(Boolean).length}/${sel.slots}</div>
        <div class="flex gap-3">${sockets}</div>
        ${confirm}
        <div class="mt-4 flex items-center justify-between gap-3">
          <span class="hud-small text-amber-200/90">${esc(bpNotice)}</span>
          ${bpSelected === L.equipped
            ? '<span class="bp-equipped hud-small">装备中</span>'
            : `<button class="bp-action primary hud-btn hud-small" data-fk="equip" ${isBusy ? 'disabled' : ''} onclick="uiActions.equip('${bpSelected}')">装备 ${sel.short}</button>`}
        </div>
      </div>
    </div>
    <div class="mt-4 rounded-2xl bg-black/20 border border-white/10 p-3">
      <div class="flex items-center justify-between mb-2">
        <span class="hud-tiny text-amber-200/70 tracking-widest">符文袋 · ${L.bag.length}</span>
        <span class="hud-tiny text-slate-400">${bpHeld
          ? `已拿起${RUNES[bpHeld].short}符文 · 点一个空槽放进去，再点一下符文放下`
          : `拖到符文槽（或武器上）镶嵌 · 也可以先点符文再点空槽 · 拆下要 ${UNSOCKET_COST} 金币`}</span>
      </div>
      <div class="flex flex-wrap gap-3 min-h-[64px]">${bag}</div>
    </div>
    <div class="mt-4 flex flex-wrap gap-2 hud-tiny text-slate-400">
      <span class="pattern-chip">策略模式 · 每把武器是一种攻击算法</span>
      <span class="pattern-chip">装饰模式 · 符文一层层包裹每一段攻击</span>
      <span class="pattern-chip">组合模式 · 背包装着武器，武器装着符文</span>
    </div>`;
  hideRuneTip();
  window.lucide?.createIcons();
  if (focusKey) body.querySelector(`[data-fk="${focusKey}"]`)?.focus();
}

// ---- Rune tooltip: the rune's meaning appears only while the pointer (or focus) is on it ----
const runeTip = document.createElement('div');
runeTip.id = 'rune-tip';
runeTip.className = 'rune-tip';
runeTip.setAttribute('role', 'tooltip');
document.body.appendChild(runeTip);
const TIP_CTX = {
  bag: '拖到符文槽镶嵌，或点击拿起',
  socket: `点击拆下 · ${UNSOCKET_COST} 金币`,
  info: ''
};
function showRuneTip(el) {
  const r = RUNES[el.dataset.tipRune];
  if (!r) return;
  const ctx = TIP_CTX[el.dataset.tipCtx] ?? '';
  runeTip.className = `rune-tip show ${el.dataset.tipRune}`;
  runeTip.innerHTML = `<div class="rt-name">${r.name}</div><div class="rt-desc">${r.desc}</div>${ctx ? `<div class="rt-ctx">${ctx}</div>` : ''}`;
  const b = el.getBoundingClientRect();
  const t = runeTip.getBoundingClientRect();
  const x = Math.min(window.innerWidth - t.width - 8, Math.max(8, b.left + b.width / 2 - t.width / 2));
  const above = b.top - t.height - 10;
  runeTip.style.left = `${x}px`;
  runeTip.style.top = `${above > 8 ? above : b.bottom + 10}px`;
}
function hideRuneTip() { runeTip.className = 'rune-tip'; }
document.addEventListener('pointerover', (e) => {
  const el = e.target.closest?.('[data-tip-rune]');
  if (el) showRuneTip(el); else hideRuneTip();
});
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-tip-rune]');
  if (el) showRuneTip(el); else hideRuneTip();
});
document.addEventListener('focusout', hideRuneTip);

// ---- Drag & drop: bag rune -> socket (or onto a weapon card = its first empty slot) ----
let dragRune = null;
function dropTargetSlot(el) {
  const w = el.dataset.dropW;
  const sockets = world.loadout.sockets[w];
  if (el.dataset.dropSlot !== undefined) {
    const i = Number(el.dataset.dropSlot);
    return sockets[i] ? null : { w, i };
  }
  const i = sockets.indexOf(null);
  return i < 0 ? null : { w, i };
}
document.addEventListener('dragstart', (e) => {
  const el = e.target.closest?.('[data-drag-rune]');
  if (!el) return;
  dragRune = el.dataset.dragRune;
  e.dataTransfer.setData('text/plain', dragRune);
  e.dataTransfer.effectAllowed = 'move';
  el.classList.add('dragging');
  hideRuneTip();
  document.getElementById('bp-body')?.classList.add('is-dragging');
});
document.addEventListener('dragend', (e) => {
  e.target.closest?.('[data-drag-rune]')?.classList.remove('dragging');
  document.querySelectorAll('.drop-ok').forEach((n) => n.classList.remove('drop-ok'));
  document.getElementById('bp-body')?.classList.remove('is-dragging');
  dragRune = null;
});
document.addEventListener('dragover', (e) => {
  const el = e.target.closest?.('[data-drop-w]');
  if (!el || !dragRune || !dropTargetSlot(el)) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  el.classList.add('drop-ok');
});
document.addEventListener('dragleave', (e) => {
  const el = e.target.closest?.('[data-drop-w]');
  if (el && !el.contains(e.relatedTarget)) el.classList.remove('drop-ok');
});
document.addEventListener('drop', (e) => {
  const el = e.target.closest?.('[data-drop-w]');
  if (!el || !dragRune) return;
  e.preventDefault();
  const slot = dropTargetSlot(el);
  if (slot) {
    bpSelected = slot.w;          // show the weapon that just received the rune
    uiActions.socket(slot.w, slot.i, dragRune);
  }
});

// ---------------------------------------------------------------------------
// HUD screen stack (game-ui-ux): pushes make everything below inert and move focus to the
// new screen's default control; pops restore focus to whatever had it before.
// ---------------------------------------------------------------------------
const uiStack = [];
function pushScreen(id, focusId) {
  const el = document.getElementById(id);
  const below = uiStack.length ? document.getElementById(uiStack[uiStack.length - 1].id) : document.getElementById('hud');
  below.inert = true;
  uiStack.push({ id, returnFocus: document.activeElement });
  el.classList.remove('hidden');
  el.classList.add('open');
  gsap.fromTo(el.firstElementChild, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: 'back.out(2)' });
  document.getElementById(focusId)?.focus();
}
function popScreen() {
  const top = uiStack.pop();
  if (!top) return;
  const el = document.getElementById(top.id);
  el.classList.add('hidden');
  el.classList.remove('open');
  const below = uiStack.length ? document.getElementById(uiStack[uiStack.length - 1].id) : document.getElementById('hud');
  below.inert = false;
  if (top.returnFocus && document.contains(top.returnFocus)) top.returnFocus.focus();
}

// Lightweight anchored popovers (Boss script, zone picker): one open at a time, Esc / click-away closes.
const POPOVERS = { 'ai-popover': 'ai-chip', 'biome-picker': 'zone-badge' };
function togglePopover(id, anchorId, force) {
  const el = document.getElementById(id);
  const open = force ?? el.classList.contains('hidden');
  if (open) closePopovers();
  el.classList.toggle('hidden', !open);
  document.getElementById(anchorId)?.setAttribute('aria-expanded', String(open));
  if (open) gsap.fromTo(el, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, ease: 'power2.out' });
}
function closePopovers() {
  let closed = false;
  for (const [id, anchorId] of Object.entries(POPOVERS)) {
    const el = document.getElementById(id);
    if (!el.classList.contains('hidden')) closed = true;
    el.classList.add('hidden');
    document.getElementById(anchorId)?.setAttribute('aria-expanded', 'false');
  }
  return closed;
}
let swallowBoardClick = false; // a click that only dismisses a popover must not also move the knight
document.addEventListener('pointerdown', (e) => {
  for (const [id, anchorId] of Object.entries(POPOVERS)) {
    const el = document.getElementById(id);
    if (!el.classList.contains('hidden') && !el.contains(e.target) && !document.getElementById(anchorId).contains(e.target)) {
      togglePopover(id, anchorId, false);
      if (e.target === renderer.domElement) swallowBoardClick = true;
    }
  }
});

// Expose Clean UI Actions
window.uiActions = {
  setBiome(b) {
    if (isBusy || biome === b) return;
    biome = b;
    lastPattern = 'factory';
    sfx.magicChime(b === 'ice' ? [523, 659, 987] : [220, 277, 329]);
    vfx.spawnShockwaveRing(new THREE.Vector3(0, 0.1, 0), b === 'ice' ? 0x38bdf8 : 0xff5a14, 7.5, gsap);
    setBanner(b === 'ice' ? '已切换至极寒冰窟生态族 (霜语巫妖领主)' : '已切换至熔岩地狱生态族 (熔核战狂领主)');
    syncSceneFromState(true);
  },
  // ---- Backpack actions (equip = swap Strategy, socket/unsocket = add/remove Decorators) ----
  equip(id) {
    if (isBusy || !WEAPONS[id] || world.loadout.equipped === id) return;
    world.loadout.equipped = id;
    lastPattern = 'decorator';
    sfx.slash(false, id === 'pierce');
    syncSceneFromState(false);
    heroRig.fadeTo(heroRig.defaultIdle, 0.18, true);
    setBanner(`装备 ${WEAPONS[id].name} · ${WEAPONS[id].tag}`);
    renderBackpack();
  },
  socket(weaponId, slot, rune) {
    const L = world.loadout;
    const bagIdx = L.bag.indexOf(rune);
    if (isBusy || bagIdx < 0 || L.sockets[weaponId][slot]) return;
    L.bag.splice(bagIdx, 1);
    L.sockets[weaponId][slot] = rune;
    lastPattern = 'decorator';
    sfx.magicChime([523.25, 783.99]);
    if (weaponId === L.equipped) {
      const col = rune === 'fire' ? 0xff5a14 : rune === 'thunder' ? 0x38bdf8 : 0xf43f5e;
      vfx.spawnShockwaveRing(heroRig.root.position, col, 1.35, gsap);
    }
    bpHeld = null;
    bpConfirm = null;
    bpNotice = `${RUNES[rune].name} 已镶嵌到${WEAPONS[weaponId].short}`;
    syncSceneFromState(false);
    renderBackpack();
  },
  unsocket(weaponId, slot) {
    const L = world.loadout;
    const rune = L.sockets[weaponId][slot];
    if (isBusy || !rune) return;
    if (world.gold < UNSOCKET_COST) {
      bpNotice = `金币不足：拆下符文需要 ${UNSOCKET_COST} 金币`;
      renderBackpack();
      return;
    }
    world.gold -= UNSOCKET_COST;
    L.sockets[weaponId][slot] = null;
    L.bag.push(rune);
    lastPattern = 'decorator';
    sfx.slash(false, false);
    bpConfirm = null;
    bpNotice = `花费 ${UNSOCKET_COST} 金币，${RUNES[rune].name} 已放回符文袋`;
    syncSceneFromState(false);
    renderBackpack();
  },
  openBackpack() {
    if (uiStack.length || world?.victory) return;
    closePopovers();
    bpSelected = world.loadout.equipped;
    bpHeld = null;
    bpConfirm = null;
    bpNotice = '';
    lastPattern = 'composite';
    renderBackpack();
    renderCodeDrawer();
    pushScreen('backpack', 'bp-close');
  },
  bpSelect(id) { bpSelected = id; bpConfirm = null; bpNotice = ''; renderBackpack(); },
  // Click flow: pick a rune up from the bag, then click an empty slot (click the rune again to put it down)
  bpHold(rune) {
    bpHeld = bpHeld === rune ? null : rune;
    bpConfirm = null;
    bpNotice = '';
    renderBackpack();
  },
  bpSlot(weaponId, slot) {
    const r = world.loadout.sockets[weaponId][slot];
    if (r) {                                  // filled: toggle the "pay to remove" confirmation
      bpConfirm = (bpConfirm?.w === weaponId && bpConfirm?.slot === slot) ? null : { w: weaponId, slot };
      bpHeld = null;
      bpNotice = '';
      renderBackpack();
    } else if (bpHeld) {
      this.socket(weaponId, slot, bpHeld);
    } else {
      bpNotice = world.loadout.bag.length ? '先从下方符文袋拿起一颗符文，或者直接把它拖进来' : `符文袋是空的：先从别的武器上拆下一颗（${UNSOCKET_COST} 金币）`;
      renderBackpack();
    }
  },
  rewindTurn() {
    if (isBusy || mementos.length <= 1) return;
    mementos.pop();
    world = JSON.parse(JSON.stringify(mementos[mementos.length - 1]));
    lastPattern = 'memento';
    sfx.rewind();
    syncSceneFromState(true);
    vfx.spawnLightPillar(heroRig.root.position, 0xa855f7, gsap);
    spawn3DFloatingNumber(heroRig.root.position, `时光回溯 T${world.turn}`, '#d8b4fe');
    setBanner(`备忘录模式已将世界精确还原至 Turn ${world.turn}`);
  },
  resetWorld() {
    if (isBusy) return;
    world = createInitialWorld();
    mementos = [JSON.parse(JSON.stringify(world))];
    syncSceneFromState(true);
    setBanner('地牢已重置 · 点击相邻发光石砖或按 WASD 行动');
  },
  toggleMute() {
    const muted = sfx.toggleMute();
    document.getElementById('mute-label').textContent = muted ? '音效：关' : '音效：开';
    const icon = document.getElementById('mute-icon');
    icon.outerHTML = `<i id="mute-icon" data-lucide="${muted ? 'volume-x' : 'volume-2'}" class="w-5 h-5"></i>`;
    window.lucide?.createIcons();
  },
  toggleDrawer() {
    document.getElementById('code-drawer').classList.toggle('hidden');
    renderCodeDrawer();
  },

  // ---- Screen stack: system menu → confirm dialog. Only the top screen takes input. ----
  openMenu() {
    closePopovers();
    if (uiStack.length) return;
    pushScreen('sys-menu', 'menu-resume');
  },
  closeTop() {
    popScreen();
  },
  askReset() {
    pushScreen('confirm-reset', 'confirm-reset-cancel');
  },
  confirmReset() {
    while (uiStack.length) popScreen();
    this.resetWorld();
  },
  toggleBiomePicker(force) {
    togglePopover('biome-picker', 'zone-badge', force);
  },
  switchLang(l) {
    codeLang = l;
    document.getElementById('btn-kt').className = l === 'kotlin'
      ? 'px-2 py-0.5 rounded text-xs font-semibold bg-amber-400 text-slate-950'
      : 'px-2 py-0.5 rounded text-xs font-semibold text-slate-400';
    document.getElementById('btn-jv').className = l === 'java'
      ? 'px-2 py-0.5 rounded text-xs font-semibold bg-amber-400 text-slate-950'
      : 'px-2 py-0.5 rounded text-xs font-semibold text-slate-400';
    renderCodeDrawer();
  },
  toggleAiPopover(force) {
    togglePopover('ai-popover', 'ai-chip', force);
  },
  parseDSL() {
    const raw = document.getElementById('dsl-input').value.trim().toUpperCase();
    const m = raw.match(/^IF\s+HP\s*<\s*(\d+)\s+THEN\s+(CAST\s+HEAL|CAST\s+BERSERK|CAST\s+SHIELD|ATTACK)\s+ELSE\s+(ATTACK|CAST\s+HEAL|CAST\s+BERSERK|CAST\s+SHIELD)$/);
    const badge = document.getElementById('dsl-badge');
    if (m) {
      bossAST = { hpLt: parseInt(m[1], 10), action: m[2], elseAction: m[3], raw };
      badge.textContent = 'AST OK';
      badge.className = 'text-emerald-400 font-mono';
      document.getElementById('ai-mode-label').textContent = `HP<${bossAST.hpLt}%`;
      lastPattern = 'interpreter';
      renderCodeDrawer();
    } else {
      badge.textContent = '语法待修';
      badge.className = 'text-amber-400 font-mono';
    }
  },
  applyPreset(txt, label) {
    document.getElementById('dsl-input').value = txt;
    this.parseDSL();
    document.getElementById('ai-mode-label').textContent = label;
    this.toggleAiPopover(false);
    setBanner(`Boss AI 已热更新：${txt}`);
  }
};

// Raycast Picking on y=0 Floor Plane
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitVec = new THREE.Vector3();
let downPos = { x: 0, y: 0 };

function pickGridCell(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (!raycaster.ray.intersectPlane(floorPlane, hitVec)) return null;
  const gx = Math.floor((hitVec.x + 8.0) / TILE);
  const gz = Math.floor((hitVec.z + 8.0) / TILE);
  if (gx < 0 || gx >= GRID || gz < 0 || gz >= GRID) return null;
  return { gx, gz };
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos.x = e.clientX;
  downPos.y = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!world || !hoverRune) return;
  const cell = pickGridCell(e.clientX, e.clientY);
  if (cell && world.explored[cell.gz][cell.gx] && LAYOUT[cell.gz][cell.gx] !== 'W') {
    hoverRune.position.set(gridToWorld(cell.gx), 0.08, gridToWorld(cell.gz));
    const dist = Math.abs(cell.gx - world.hero.gx) + Math.abs(cell.gz - world.hero.gz);
    hoverRune.material.color.setHex(dist === 1 ? 0xfacc15 : 0x38bdf8).multiplyScalar(1.8);
    hoverRune.visible = true;
  } else {
    hoverRune.visible = false;
  }
});

function findNextStepToward(tx, tz) {
  const sx = world.hero.gx, sz = world.hero.gz;
  if (sx === tx && sz === tz) return null;
  if (LAYOUT[tz]?.[tx] === 'W') return null;

  const visited = Array.from({ length: GRID }, () => Array(GRID).fill(false));
  const queue = [];
  visited[sz][sx] = true;

  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const nx = sx + dx, nz = sz + dz;
    if (nx < 0 || nx >= GRID || nz < 0 || nz >= GRID) continue;
    if (LAYOUT[nz][nx] === 'W') continue;
    if (nx === tx && nz === tz) return [dx, dz];
    // Don't path through living enemies unless they are the clicked target itself
    const blockedByUnit = (world.boss.alive && world.boss.gx === nx && world.boss.gz === nz)
                       || (world.minion.alive && world.minion.gx === nx && world.minion.gz === nz);
    if (blockedByUnit) continue;
    visited[nz][nx] = true;
    queue.push({ x: nx, z: nz, first: [dx, dz] });
  }

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const nx = cur.x + dx, nz = cur.z + dz;
      if (nx < 0 || nx >= GRID || nz < 0 || nz >= GRID || visited[nz][nx]) continue;
      if (LAYOUT[nz][nx] === 'W') continue;
      if (nx === tx && nz === tz) return cur.first;
      const blockedByUnit = (world.boss.alive && world.boss.gx === nx && world.boss.gz === nz)
                         || (world.minion.alive && world.minion.gx === nx && world.minion.gz === nz);
      if (blockedByUnit) continue;
      visited[nz][nx] = true;
      queue.push({ x: nx, z: nz, first: cur.first });
    }
  }
  return null;
}

renderer.domElement.addEventListener('pointerup', (e) => {
  if (swallowBoardClick) { swallowBoardClick = false; return; }
  if (!world || world.victory || uiStack.length) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 18) return;

  // Check direct 3D raycast hit on the Golden Victory Banner first!
  if (world.flag?.spawned && victoryFlagGroup?.visible) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(victoryFlagGroup, true).length > 0) {
      if (isBusy) { pendingFlagClaim = true; return; }
      claimVictoryFlagDirectly();
      return;
    }
  }

  const cell = pickGridCell(e.clientX, e.clientY);
  if (!cell) return;
  if (world.flag?.spawned && cell.gx === world.flag.gx && cell.gz === world.flag.gz) {
    if (isBusy) { pendingFlagClaim = true; return; }
    claimVictoryFlagDirectly();
    return;
  }
  if (isBusy) return;
  const step = findNextStepToward(cell.gx, cell.gz);
  if (step) {
    executePlayerStep(step[0], step[1]);
  }
});

const HOTKEYS = {
  b: () => uiActions.openBackpack(),
  i: () => uiActions.openBackpack(),
  z: () => uiActions.rewindTurn(),
  c: () => uiActions.toggleDrawer()
};

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    if (uiStack.length) popScreen();          // back out of the top screen
    else if (closePopovers()) { /* closed a popover */ }
    else if (!document.getElementById('code-drawer').classList.contains('hidden')) uiActions.toggleDrawer();
    else if (!world?.victory) uiActions.openMenu();
    return;
  }
  if (uiStack.length) return;                 // a menu owns input: the board ignores keys
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const hot = HOTKEYS[e.key.toLowerCase()];
  if (hot && world && !world.victory) { e.preventDefault(); hot(); return; }
  if (!world || isBusy) return;
  // Camera-relative WASD stepping
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);
  camDir.y = 0;
  camDir.normalize();
  const rightDir = new THREE.Vector3(-camDir.z, 0, camDir.x);

  let move = null;
  if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') move = camDir;
  else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') move = camDir.clone().negate();
  else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') move = rightDir.clone().negate();
  else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') move = rightDir;
  if (!move) return;

  e.preventDefault();
  if (Math.abs(move.x) >= Math.abs(move.z)) executePlayerStep(Math.sign(move.x), 0);
  else executePlayerStep(0, Math.sign(move.z));
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================================
// 8. MAIN ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  const gdt = dt * gameTimeScale; // hit-stop slows animation + particles, never the camera

  camera.position.sub(shake.offset); // undo last frame's shake before OrbitControls runs
  shake.offset.set(0, 0, 0);
  controls.update();
  if (updateCameraShake(dt)) {
    camera.position.add(shake.offset);
    camera.rotateZ(shake.roll);       // OrbitControls re-aims next frame, so roll never sticks
  }

  if (heroRig) {
    heroRig.update(gdt);
    if (heroVampRing.visible) heroVampRing.rotation.y = elapsed * 1.6;

    // Live Crackling 3D Lightning Arcs around Knight's Sword
    if (lightningLine.visible) {
      const pts = lightningLine.geometry.attributes.position.array;
      for (let i = 0; i < 8; i++) {
        const frac = i / 7;
        pts[i * 3] = 0.42 + (Math.random() - 0.5) * 0.22;
        pts[i * 3 + 1] = 0.55 + frac * 1.15 + (Math.random() - 0.5) * 0.12;
        pts[i * 3 + 2] = 0.42 + (Math.random() - 0.5) * 0.22;
      }
      lightningLine.geometry.attributes.position.needsUpdate = true;
    }

    // Occasional Fire Sparks rising from Knight's Flaming Sword
    if (enchants.fire && world?.hero.alive && Math.random() < 0.35) {
      const sp = heroRig.root.position.clone();
      sp.y += 1.05;
      vfx.burstSparks(sp, 0xff6b1a, 1, 1.3);
    }
  }

  if (minionRig) minionRig.update(gdt);
  if (bossIceRig) bossIceRig.update(gdt);
  if (bossLavaRig) bossLavaRig.update(gdt);

  // Orbiting Boss Arcane Shield Crystals
  if (bossShieldGroup.visible && activeBossRig) {
    bossShieldGroup.position.copy(activeBossRig.root.position);
    bossShieldGroup.children.forEach((c, idx) => {
      const a = elapsed * 2.1 + idx * (Math.PI / 2);
      c.position.set(Math.cos(a) * 1.15, 1.15 + Math.sin(elapsed * 3.2 + idx) * 0.14, Math.sin(a) * 1.15);
      c.rotation.y = -a;
      c.rotation.x = elapsed * 2;
    });
  }

  // Shrine Levitating Potion & Rune
  if (shrinePotionGroup && shrinePotionGroup.visible) {
    shrinePotionGroup.position.y = 0.52 + Math.sin(elapsed * 2.8) * 0.10;
    shrinePotionGroup.rotation.y = elapsed * 1.5;
  }
  if (shrineRune && shrineRune.visible) shrineRune.rotation.y = -elapsed * 1.1;
  if (hoverRune && hoverRune.visible) hoverRune.rotation.y = elapsed * 1.4;
  if (victoryFlagGroup && victoryFlagGroup.visible) {
    if (victoryFlagRune) victoryFlagRune.rotation.y = elapsed * 1.8;
    // Gentle royal banner breeze sway
    victoryFlagGroup.rotation.y = Math.sin(elapsed * 2.0) * 0.12;
  }

  // Flickering Wall Torch Flames & Lights
  torchLights.forEach((tl) => {
    const f = 1.0 + Math.sin(elapsed * 11 + tl.seed) * 0.16 + Math.cos(elapsed * 17 + tl.seed) * 0.08;
    tl.light.intensity = 9.0 * f;
    tl.flame.scale.set(0.9 + f * 0.12, 0.85 + f * 0.35, 0.9 + f * 0.12);
    tl.flame.position.y = tl.baseY + (f - 1) * 0.08;
  });

  // Breathing elemental glow under the trap grates
  const pulse = 1.35 + Math.sin(elapsed * 2.6) * 0.45;
  hazardCores.forEach((mat) => {
    mat.color.setHex(mat.userData.baseHex ?? 0x38bdf8).multiplyScalar(pulse);
  });

  vfx.updateFogPuffs(fogPuffs, elapsed, biome);
  vfx.update(gdt, elapsed, biome);
  composer.render();
}

// Boot Sequence
(async function boot() {
  await loadAllAssets();
  buildTabletopDiorama();
  buildCharacters();
  world = createInitialWorld();
  mementos = [JSON.parse(JSON.stringify(world))];
  syncSceneFromState(true);

  const curtain = document.getElementById('loading-curtain');
  if (curtain) {
    gsap.to(curtain, {
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      onComplete: () => curtain.remove()
    });
  }
  animate();
})();
