// S03–S10 — the house removes time.
import { shot, sfx, box, mat, THREE } from '../engine.js';
import { HERO } from '../models.js';
import { wallClock, barePatch } from './_common.js';

// 3. "You run a casino," — the owner at his desk, calm and pleased.
shot({ say: 'You run a casino', set: 'office', build(S) {
  const boss = S.person({ role: 'boss', name: 'the owner', at: [0, 0, 0.5], ry: 0, face: 'smug' });
  boss.do('Idle_Talking_Loop', S.t0);
  S.camera('push', { on: boss, dist: 2.3, height: 1.55 });
  return { boss };
} });

// 4. "and you have one problem:" — his wall clock, still honest, ticking.
shot({ say: 'and you have one problem', set: 'office', macro: true, build(S) {
  const clock = wallClock({ r: 0.3, h: 2, m: 55 });
  clock.position.set(1.8, 2.15, -3.18); S.add(clock);
  S.camera('insert', { on: clock });
  sfx('tick', S.t0 + 0.35, { gain: -18 });
  return { clock };
} });

// 5. "people know when to stop." — a player gets up and walks for the door.
shot({ say: 'people know when to stop', set: 'casino', build(S) {
  const p = S.person({ role: 'stranger', name: 'a player', at: [0, 0, 1.8], ry: 1.34, face: 'neutral' });
  p.walk([[4.2, 2.8]], { at: S.t0 - 0.3, pace: 1.0 });
  S.camera('track', { on: p, dist: 3.4, dir: 1, height: 1.4 });
  sfx('swish', S.t0 + 0.12, { gain: -16 });
  return { p };
} });

// 6. "So you take down every clock," — a worker at the clear side wall lifts the clock off.
shot({ say: 'So you take down every clock', set: 'casino', build(S) {
  const w = S.person({ name: 'a worker', outfit: 'worker', skin: 'tan', hair: 'buzzed', at: [5.85, 0, 1.5], ry: Math.PI / 2, face: 'neutral' });
  w.do('G_Hold_Up_Overhead_Loop', S.t0);
  const clock = wallClock({ r: 0.28, h: 4, m: 10 });
  clock.position.set(6.9, 2.35, 1.85); clock.rotation.y = -Math.PI / 2; S.add(clock);
  const patch = box(0.62, 0.62, 0.02, mat(0x1b2740), 6.97, 2.35, 1.85, S.scene); patch.rotation.y = -Math.PI / 2; patch.userData.noCheck = true;
  const tDown = S.at('down');
  S.tick((t) => { const k = Math.max(0, Math.min(1, (t - tDown) / 0.7)); clock.position.y = 2.35 - k * 0.55; });
  S.camera('push', { on: w, yaw: -90, dist: 3.5, height: 1.7, fill: 0.5 });
  sfx('click', tDown, { gain: -14 });
  return { w, clock };
} });

// 7. "board up the windows," — an insert: planks slide across a dim window.
shot({ say: 'board up the windows', set: 'casino', macro: true, build(S) {
  const win = new THREE.Group(); win.position.set(6.9, 1.62, -0.8); win.rotation.y = -Math.PI / 2; S.add(win);
  box(1.34, 1.66, 0.06, mat(0x0a0f16), 0, 0, 0, win);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.44), new THREE.MeshStandardMaterial({ color: 0x4d5d6e, emissive: 0x2c3a48, emissiveIntensity: 0.55, roughness: 1 }));
  glass.position.z = 0.04; win.add(glass);
  for (let i = 0; i < 3; i++) { const pl = box(1.55, 0.24, 0.05, mat(0x543416), 0, -0.52 + i * 0.52, 0.1, win); pl.userData.noCheck = true; }
  const last = box(1.55, 0.24, 0.05, mat(0x5a3a1e), 0.0, 0.52, 0.11, win); last.userData.noCheck = true;
  const tB = S.at('board');
  S.tick((t) => { const k = Math.max(0, Math.min(1, (t - tB) / 0.5)); last.position.x = (1 - k) * 1.55; });
  S.camera('insert', { on: win });
  sfx('thud', tB, { gain: -12 });
  return { win };
} });

// 8. "and pump in fake daylight" — a ceiling vent glowing like a sun.
shot({ say: 'and pump in fake daylight', set: 'casino', build(S) {
  const vent = new THREE.Group(); vent.position.set(2.4, 3.4, 1.6); S.add(vent);
  box(1.9, 0.06, 1.9, mat(0x12181f), 0, 0, 0, vent);
  const glowP = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshStandardMaterial({ color: 0xd8c090, emissive: 0xd8b878, emissiveIntensity: 0.9, roughness: 1 }));
  glowP.rotation.x = Math.PI / 2; glowP.position.y = -0.055; vent.add(glowP);
  for (let i = 0; i < 7; i++) box(1.5, 0.04, 0.07, mat(0x0a0d12), 0, -0.075, -0.66 + i * 0.22, vent);
  S.lamp([2.4, 3.22, 1.6], { color: 0xffe0a8, intensity: 1.1, glow: 1.2 });
  S.subject = vent;
  S.camera([{ t: S.t0, p: [3.1, 1.35, 3.7], l: [2.4, 3.3, 1.6], fov: 56 }, { t: S.t1, p: [2.9, 1.4, 3.4], l: [2.4, 3.3, 1.6], fov: 52 }]);
  S.callout('FAKE DAYLIGHT', { at: S.at('daylight'), style: 'pixel', dy: -300 });
  sfx('whoosh', S.at('daylight'), { gain: -16 });
  return { vent };
} });

// 9. "until nobody can tell it is three in the morning." — the floor still full, the clock gone.
shot({ say: 'until nobody can tell it is three', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', at: [0.3, 0, -3.55], ry: Math.PI, face: 'happy' });
  you.do('Interact', S.t0 + 0.2);
  S.crowd({ n: 5, area: [-5.0, -3.6, -1.6, -3.45], face: [0, -5], clips: ['Idle_Talking_Loop', 'Interact'], gap: 0.6, seed: 7 });
  S.callout('3:00 AM', { at: S.at('three'), style: 'banner', dy: -120 });
  S.subject = you;
  S.camera([{ t: S.t0, p: [3.2, 1.55, 2.6], l: [-0.4, 1.15, -3.6], fov: 52 }, { t: S.t1, p: [2.6, 1.55, 2.0], l: [-0.4, 1.15, -3.6], fov: 50 }]);
  sfx('slot', S.t0 + 0.3, { gain: -16 });
  return { you };
} });

// 10. "A gambler who cannot see the sun never thinks to leave." — he plays on, camera travelling.
shot({ say: 'A gambler who cannot see the sun', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', at: [0.3, 0, -3.55], ry: Math.PI, face: 'grin' });
  you.do('Interact', S.t0 + 0.1);
  you.do('Interact', S.t0 + 1.2);
  S.camera('drift', { on: you, yaw: 80, dist: 3.8, height: 1.55, fill: 0.6 });
  sfx('slot', S.t0 + 0.2, { gain: -16 });
  return { you };
} });