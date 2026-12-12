// S18–S22 — the punchline and the loop.
import { shot, loopShot, sfx, box, mat } from '../engine.js';
import { HERO } from '../models.js';
import { wallClock } from './_common.js';

// 18. "They call it luck." — his face, still hopeful.
shot({ say: 'They call it luck', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', at: [0, 0, 0.3], ry: 0, face: 'smug' });
  you.do('Idle_Talking_Loop', S.t0);
  S.camera('face', { on: you });
  return { you };
} });

// 19. "You call it time." — one clock in the dark, hands spinning.
shot({ say: 'You call it time', set: 'void-black', build(S) {
  const clock = wallClock({ r: 0.5, h: 0, m: 0 });
  clock.scale.set(1.7, 1.7, 1.7); clock.position.set(0, 1.4, 0); S.add(clock);
  S.tick((t) => { const m = ((t - S.t0) * 26) % 60; clock.userData.setTime(0, m); clock.rotation.z = -(t - S.t0) * 0.05; });
  S.callout('TIME', { at: S.at('time'), style: 'pixel', dy: -320 });
  S.camera('orbit', { on: clock, speed: 9, dist: 4.0, height: 1.5 });
  sfx('tick', S.t0 + 0.2, { gain: -16 });
  return { clock };
} });

// 20. "There are no clocks in a casino," — the empty wall, the player still there.
shot({ say: 'There are no clocks in a casino', set: 'casino', build(S) {
  const patch = box(0.72, 0.72, 0.02, mat(0x1b2740), 6.96, 2.4, -1.5, S.scene); patch.rotation.y = -Math.PI / 2; patch.userData.noCheck = true;
  const you = S.person({ ...HERO, name: 'you', at: [5.85, 0, -1.5], ry: Math.PI / 2, face: 'neutral' });
  you.do('Idle_Loop', S.t0);
  S.camera('push', { on: you, yaw: -90, dist: 3.0, height: 1.8, fill: 0.6 });
  return { you };
} });

// 21. "because a clock is just a countdown." — the clock, and a count running out.
shot({ say: 'because a clock is just a countdown', set: 'void-black', build(S) {
  const clock = wallClock({ r: 0.5, h: 0, m: 0 }); clock.position.set(0, 1.45, 0); S.add(clock);
  S.counter(10, 0, { at: S.t0 + 0.15, dur: Math.max(1.0, S.dur * 0.8), color: 'red', dy: -260 });
  S.camera('push', { on: clock });
  sfx('tick', S.at('countdown'), { gain: -14 });
  return { clock };
} });

// 22. "And it is never yours." — replay the opening so the short loops.
loopShot({ say: 'And it is never yours', trans: 'cut' });