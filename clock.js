/**
 * 仿真时钟 · SimulationClock
 *
 * 把"时间推进"收进一个深模块：
 * - interface: step(dt, speed, paused) 推进；只读 time
 * - implementation: 累积式 simTime；暂停不推进；变速不跳相
 *
 * 不读 DOM、不读 THREE.Clock、不持有 UI 状态。
 * speed 与 paused 由调用方（UI）作为入参传入，跨接缝的只有这两个值。
 */
export function createSimulationClock() {
  let time = 0;

  return {
    step(dt, speed, paused) {
      if (!paused) time += dt * speed;
    },
    get time() {
      return time;
    },
  };
}
