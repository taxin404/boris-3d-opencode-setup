// S01/S02 — the hook and the face.
import { shot, sfx } from '../engine.js';
import { HERO } from '../models.js';
import { barePatch } from './_common.js';

// 1. "Casinos hide their clocks." — a dark slot floor, the hero at a glowing cabinet, a bare patch where a clock hung.
shot({ say: 'Casinos hide their clocks', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', at: [0.3, 0, -3.55], ry: Math.PI, face: 'neutral' });
  you.do('Interact', S.t0 + 0.25);
  you.fingers('fist', S.t0 + 0.25);
  barePatch(S, -2.2, 2.5, -4.94, 0.7);
  S.camera('push', { on: you, yaw: 68, dist: 3.6, height: 1.5, fill: 0.55 });
  sfx('slot', S.t0 + 0.25, { gain: -14 });
  return { you };
} });

// 2. "That is not an accident." — his face, uneasy, a glance up to the empty wall.
shot({ say: 'That is not an accident', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', at: [0, 0, 0.4], ry: 0, face: 'worried' });
  you.do('Idle_Loop', S.t0);
  you.lookAt([0.9, 2.2, 1.4], S.at('accident'), { until: S.t1 });
  S.camera('face', { on: you });
  return { you };
} });