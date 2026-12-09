import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulationClock } from './clock.js';

test('暂停时 time 不推进', () => {
  const sim = createSimulationClock();
  sim.step(0.016, 1, false);
  sim.step(0.016, 1, false);
  const frozen = sim.time;

  for (let i = 0; i < 60; i++) sim.step(0.016, 1, true);

  assert.equal(sim.time, frozen);
});

test('变速时 time 连续，不跳相', () => {
  const sim = createSimulationClock();
  sim.step(0.5, 1, false);
  const before = sim.time;

  // 速度从 1× 跳到 3×：只应增加 dt*speed，历史相位不被重算
  sim.step(0.5, 3, false);

  assert.ok(Math.abs(sim.time - (before + 1.5)) < 1e-9);
});

test('恢复后不补偿暂停期间流逝的时间', () => {
  const sim = createSimulationClock();
  sim.step(0.5, 1, false);
  const before = sim.time;

  sim.step(10, 1, true); // 暂停十秒
  sim.step(0.5, 1, false);

  assert.ok(Math.abs(sim.time - (before + 0.5)) < 1e-9);
});

test('公转与自转由同一 time 派生，暂停时一起冻结', () => {
  const sim = createSimulationClock();
  const orbit = body => sim.time * body.orbit;
  const spin = body => (body.spinRate || 0) * sim.time;
  const sunPulse = () => Math.sin(sim.time * 0.8);

  sim.step(1, 1, false);
  const snapshot = { orbit: orbit({ orbit: 0.3 }), spin: spin({ spinRate: 0.025 }), sun: sunPulse() };

  sim.step(1, 1, true);

  assert.equal(orbit({ orbit: 0.3 }), snapshot.orbit);
  assert.equal(spin({ spinRate: 0.025 }), snapshot.spin);
  assert.equal(sunPulse(), snapshot.sun);
});
