// S11–S17 — the house edge.
import { shot, sfx, chips, roulette } from '../engine.js';
import { HERO } from '../models.js';

// 11. "Here is the trick." — one roulette wheel in a teal void.
shot({ say: 'Here is the trick', set: 'void-teal', build(S) {
  const table = roulette({ spin: [S.t0, S.t1] }); S.add(table);
  S.callout('THE TRICK', { at: S.at('trick'), style: 'pixel', dy: -280 });
  S.camera('orbit', { on: table, speed: 10, dist: 4.4, height: 3.2 });
  sfx('roulette', S.t0 + 0.2, { gain: -14 });
  return { table };
} });

// 12. "Every game gives the house a small edge:" — top down on the wheel.
shot({ say: 'Every game gives the house a small edge', set: 'void-teal', build(S) {
  const table = roulette({ spin: [S.t0, S.t1] }); S.add(table);
  S.callout('THE EDGE', { at: S.at('edge'), style: 'pixel', dy: -280 });
  S.camera('topdown', { on: table });
  return { table };
} });

// 13. "the wheel keeps about five percent of every bet." — a stack of chips and the number.
shot({ say: 'the wheel keeps about five percent', set: 'void-teal', macro: true, build(S) {
  const stack = chips(28, 'red'); S.add(stack);
  S.callout('5%', { at: S.at('five'), style: 'banner', dy: -260 });
  S.camera('insert', { on: stack });
  sfx('chips', S.at('five'), { gain: -14 });
  return { stack };
} });

// 14. "You do not have to win a single hand." — the owner, arms folded.
shot({ say: 'You do not have to win a single hand', set: 'office', build(S) {
  const boss = S.person({ role: 'boss', name: 'the owner', at: [0, 0, 0.4], ry: 0, face: 'smug' });
  boss.do('Idle_FoldArms_Loop', S.t0);
  S.camera('face', { on: boss });
  return { boss };
} });

// 15. "You just need them to keep playing." — the floor, packed.
shot({ say: 'You just need them to keep playing', set: 'casino', build(S) {
  S.crowd({ n: 6, area: [-4.6, -3.6, 4.6, -3.45], face: [0, -5], clips: ['Idle_Talking_Loop', 'Interact'], gap: 0.5, seed: 3 });
  const you = S.person({ ...HERO, name: 'you', at: [0, 0, -1.2], ry: 0, face: 'happy' });
  you.do('Idle_Talking_Loop', S.t0);
  S.camera('high', { on: you });
  return { you };
} });

// 16. "The longer they sit, the more that five percent grinds them down." — the stack melts.
shot({ say: 'The longer they sit', set: 'void-teal', macro: true, build(S) {
  const stack = chips(30, 'red'); S.add(stack);
  const t0 = S.t0, dur = Math.max(1, S.dur);
  S.tick((t) => { const k = Math.max(0, Math.min(1, (t - t0) / dur)); stack.userData.setCount(Math.round(30 * (1 - 0.85 * k))); });
  S.callout('5%', { at: S.t0 + 0.2, style: 'banner', dy: -260 });
  S.camera('push', { on: stack });
  return { stack };
} });

// 17. "Four hours in, the math has already made up its mind." — the floor, hours gone.
shot({ say: 'Four hours in', set: 'casino', build(S) {
  const you = S.person({ ...HERO, name: 'you', spot: 'player', face: 'worried' });
  you.do('Idle_Loop', S.t0);
  S.callout('4 HRS', { at: S.at('four'), style: 'banner', dy: -140 });
  S.camera('high', { on: you });
  return { you };
} });