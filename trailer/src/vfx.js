import * as THREE from 'three';

export function createRadialGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createMagicCircleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256, cy = 256;

  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineCap = 'round';

  // Outer double rings
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 232, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 212, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 162, 0, Math.PI * 2); ctx.stroke();

  // Rune ticks between r=168 and r=206
  ctx.lineWidth = 3;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 166 : 178;
    const r2 = 206;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  // Inscribed 8-point geometric star
  ctx.lineWidth = 3.5;
  for (let offset = 0; offset < 2; offset++) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * Math.PI * 2 + offset * (Math.PI / 4);
      const px = cx + Math.cos(a) * 160;
      const py = cy + Math.sin(a) * 160;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Inner core ring
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function createSlashGradientTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.82, 'rgba(255,255,255,1)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 8, 256, 48);
  return new THREE.CanvasTexture(c);
}

// Soft, lumpy mist texture: many overlapping radial blobs inside a round falloff.
export function createMistTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2;
    const d = rnd() * 60;
    const x = 128 + Math.cos(a) * d;
    const y = 128 + Math.sin(a) * d;
    const r = 34 + rnd() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

// Square glow for the trap pits: fills the grate opening, brightest in the centre,
// never fully black at the corners so the hole still reads as lit from below.
export function createPitGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 92);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0.12)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const MIST_TINT = { ice: 0x51637d, lava: 0x5c3328 };

export class VFXManager {
  constructor(scene) {
    this.scene = scene;
    this.mistTex = createMistTexture();
    this.mistGeo = new THREE.PlaneGeometry(3.6, 3.6);
    this.mistGeo.rotateX(-Math.PI / 2);
    this.glowTex = createRadialGlowTexture();
    this.pitGlowTex = createPitGlowTexture();
    this.runeTex = createMagicCircleTexture();
    this.slashTex = createSlashGradientTexture();
    this.sparks = [];
    this.sparkGeo = new THREE.OctahedronGeometry(0.09, 0);

    // Ambient Atmospheric Motes (Snow in Ice Biome, Rising Embers in Lava Biome)
    this.moteCount = 150;
    const pos = new Float32Array(this.moteCount * 3);
    this.moteVel = [];
    for (let i = 0; i < this.moteCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = Math.random() * 8 + 0.2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      this.moteVel.push({
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.4 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.moteMat = new THREE.PointsMaterial({
      size: 0.28,
      map: this.glowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0x7dd3fc)
    });
    this.motePoints = new THREE.Points(pGeo, this.moteMat);
    this.scene.add(this.motePoints);
  }

  setBiomeAtmosphere(biome) {
    if (biome === 'ice') {
      this.moteMat.color.setHex(0xbae6fd);
      this.moteMat.size = 0.26;
    } else {
      this.moteMat.color.setHex(0xff6b2b);
      this.moteMat.size = 0.32;
    }
  }

  createGroundRune(colorHex, radius = 1.05) {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: this.runeTex,
      color: new THREE.Color(colorHex).multiplyScalar(1.8),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    return new THREE.Mesh(geo, mat);
  }

  // ---- Fog of war mist ---------------------------------------------------------------
  createFogPuff(seed = 0) {
    const group = new THREE.Group();
    [0.32, 0.62].forEach((y, layer) => {
      const mat = new THREE.MeshBasicMaterial({
        map: this.mistTex,
        color: MIST_TINT.ice,
        transparent: true,
        opacity: layer === 0 ? 0.5 : 0.3,
        depthWrite: false
      });
      const m = new THREE.Mesh(this.mistGeo, mat);
      m.position.y = y;
      m.rotation.y = seed * 0.9 + layer * 1.7;
      m.renderOrder = 2;
      m.userData.baseOpacity = mat.opacity;
      m.userData.spin = (layer === 0 ? 0.06 : -0.09) * (seed % 2 ? 1 : -1);
      group.add(m);
    });
    group.userData.seed = seed;
    return group;
  }

  setFogPuffVisible(puff, visible) {
    if (!puff) return;
    puff.visible = visible;
    if (visible) {
      puff.scale.setScalar(1);
      puff.position.y = 0;
      puff.children.forEach((m) => { m.material.opacity = m.userData.baseOpacity; });
    }
  }

  dissolveFogPuff(puff, gsap) {
    if (!puff || !puff.visible) return;
    gsap.to(puff.scale, { x: 1.45, y: 1, z: 1.45, duration: 0.7, ease: 'power2.out' });
    gsap.to(puff.position, { y: 0.55, duration: 0.7, ease: 'power2.out' });
    puff.children.forEach((m, i) => {
      gsap.to(m.material, {
        opacity: 0,
        duration: 0.6,
        delay: i * 0.05,
        ease: 'power1.in',
        onComplete: () => { if (i === puff.children.length - 1) puff.visible = false; }
      });
    });
  }

  updateFogPuffs(puffs, time, biome) {
    const tint = MIST_TINT[biome] ?? MIST_TINT.ice;
    for (const puff of puffs) {
      if (!puff.visible) continue;
      const s = puff.userData.seed;
      puff.children.forEach((m, layer) => {
        m.rotation.y += m.userData.spin * 0.016;
        m.position.y = (layer ? 0.62 : 0.32) + Math.sin(time * 0.7 + s + layer) * 0.04;
        if (m.material.color.getHex() !== tint) m.material.color.setHex(tint);
      });
    }
  }

  burstSparks(worldPos, colorHex, count = 26, speed = 4.2) {
    const col = new THREE.Color(colorHex).multiplyScalar(2.2);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.copy(worldPos);
      mesh.position.x += (Math.random() - 0.5) * 0.4;
      mesh.position.z += (Math.random() - 0.5) * 0.4;
      const a = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      this.scene.add(mesh);
      this.sparks.push({
        mesh,
        vx: Math.cos(a) * spd,
        vy: (0.65 + Math.random() * 0.95) * speed,
        vz: Math.sin(a) * spd,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85
      });
    }
  }

  spawnSlashArc(originPos, facingAngle, colorHex, gsap) {
    const geo = new THREE.RingGeometry(0.85, 1.85, 32, 1, -Math.PI * 0.48, Math.PI * 0.96);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: this.slashTex,
      color: new THREE.Color(colorHex).multiplyScalar(2.6),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const slash = new THREE.Mesh(geo, mat);
    slash.position.set(originPos.x, 1.05, originPos.z);
    slash.rotation.y = facingAngle - Math.PI * 0.5;
    slash.rotation.z = 0.24;
    slash.scale.set(0.45, 0.45, 0.45);
    this.scene.add(slash);

    gsap.to(slash.scale, { x: 1.35, y: 1.35, z: 1.35, duration: 0.24, ease: 'power2.out' });
    gsap.to(slash.rotation, { y: facingAngle + 0.55, duration: 0.24, ease: 'power2.out' });
    gsap.to(mat, {
      opacity: 0,
      duration: 0.26,
      ease: 'power1.in',
      onComplete: () => {
        this.scene.remove(slash);
        geo.dispose();
        mat.dispose();
      }
    });
  }

  spawnShockwaveRing(worldPos, colorHex, maxScale, gsap) {
    const ring = this.createGroundRune(colorHex, 1.0);
    ring.position.set(worldPos.x, 0.08, worldPos.z);
    ring.scale.set(0.25, 1, 0.25);
    this.scene.add(ring);

    gsap.to(ring.scale, { x: maxScale, z: maxScale, duration: 0.68, ease: 'expo.out' });
    gsap.to(ring.rotation, { y: 1.4, duration: 0.68, ease: 'power1.out' });
    gsap.to(ring.material, {
      opacity: 0,
      duration: 0.68,
      ease: 'power2.in',
      onComplete: () => {
        this.scene.remove(ring);
        ring.geometry.dispose();
        ring.material.dispose();
      }
    });
  }

  spawnLightPillar(worldPos, colorHex, gsap) {
    const geo = new THREE.CylinderGeometry(0.65, 0.85, 4.8, 24, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(2.0),
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const cyl = new THREE.Mesh(geo, mat);
    cyl.position.set(worldPos.x, 2.4, worldPos.z);
    cyl.scale.set(0.2, 1, 0.2);
    this.scene.add(cyl);

    this.spawnShockwaveRing(worldPos, colorHex, 1.9, gsap);
    gsap.to(cyl.scale, { x: 1.15, z: 1.15, duration: 0.45, ease: 'back.out(1.6)' });
    gsap.to(mat, {
      opacity: 0,
      duration: 0.65,
      delay: 0.12,
      onComplete: () => {
        this.scene.remove(cyl);
        geo.dispose();
        mat.dispose();
      }
    });
  }

  update(dt, time, biome) {
    // Update 3D spark particles with floor bounce
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.vy -= 12.5 * dt;
      if (s.mesh.position.y < 0.08) {
        s.mesh.position.y = 0.08;
        s.vy *= -0.35;
        s.vx *= 0.65;
        s.vz *= 0.65;
      }
      s.mesh.rotation.x += 8 * dt;
      s.mesh.rotation.y += 6 * dt;
      s.life -= dt;
      s.mesh.material.opacity = Math.max(0, s.life / s.maxLife);
      const sc = Math.max(0.01, s.life / s.maxLife);
      s.mesh.scale.setScalar(sc);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.material.dispose();
        this.sparks.splice(i, 1);
      }
    }

    // Update ambient snow / ember motes
    const arr = this.motePoints.geometry.attributes.position.array;
    const isIce = biome === 'ice';
    for (let i = 0; i < this.moteCount; i++) {
      const v = this.moteVel[i];
      arr[i * 3] += Math.sin(time * 1.2 + v.phase) * 0.35 * dt + v.vx * dt;
      if (isIce) {
        arr[i * 3 + 1] -= v.vy * 0.75 * dt;
        if (arr[i * 3 + 1] < 0.1) arr[i * 3 + 1] = 8.2;
      } else {
        arr[i * 3 + 1] += v.vy * 1.15 * dt;
        if (arr[i * 3 + 1] > 8.2) arr[i * 3 + 1] = 0.1;
      }
    }
    this.motePoints.geometry.attributes.position.needsUpdate = true;
  }
}
