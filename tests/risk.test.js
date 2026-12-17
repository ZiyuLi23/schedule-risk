import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rng, triInv, pertInv, cpm, order, simulate, phi, addWorkdays } from '../src/risk.js';

const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('RNG is reproducible', () => {
  const a = rng(7), b = rng(7);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
});

test('normal CDF', () => { close(phi(0), 0.5, 1e-7); close(phi(1.96), 0.975, 1e-4); close(phi(-1), 0.1587, 1e-4); });

test('triangular inverse CDF hits min, mode and max', () => {
  close(triInv(0, 2, 5, 11), 2, 1e-9);
  close(triInv(1, 2, 5, 11), 11, 1e-9);
  close(triInv((5 - 2) / (11 - 2), 2, 5, 11), 5, 1e-9);
});

test('PERT mean matches (a + 4m + b) / 6', () => {
  const inv = pertInv(10, 20, 50), r = rng(3);
  let s = 0; const N = 40000;
  for (let i = 0; i < N; i++) s += inv(r());
  close(s / N, (10 + 80 + 50) / 6, 0.25);
});

test('CPM finds the critical path', () => {
  const t = order([
    { id: 'a', name: 'A', deps: [] }, { id: 'b', name: 'B', deps: ['a'] },
    { id: 'c', name: 'C', deps: ['a'] }, { id: 'd', name: 'D', deps: ['b', 'c'] },
  ]);
  const r = cpm(t, [2, 5, 3, 1]);
  assert.equal(r.end, 8);
  assert.deepEqual([...r.crit], [1, 1, 0, 1]);
});

test('dependency loops are rejected', () => {
  assert.throws(() => order([{ id: 'a', name: 'A', deps: ['b'] }, { id: 'b', name: 'B', deps: ['a'] }]), /loop/);
});

test('zero-width tasks are deterministic', () => {
  const res = simulate([{ id: 'a', name: 'A', min: 5, mode: 5, max: 5, deps: [] }], [], { runs: 200 });
  assert.equal(res.p.p10, 5); assert.equal(res.p.p90, 5); assert.equal(res.pPlan, 1);
});

test('sample project: plan date is optimistic, risks and correlation widen the spread', () => {
  const s = JSON.parse(readFileSync(new URL('../data/sample-project.json', import.meta.url), 'utf8'));
  const base = simulate(s.tasks, [], { runs: 4000, seed: 1 });
  const withRisk = simulate(s.tasks, s.risks, { runs: 4000, seed: 1 });
  const corr = simulate(s.tasks, s.risks, { runs: 4000, seed: 1, rho: 0.6 });
  assert.equal(base.plan, 115);
  assert.ok(base.pPlan < 0.35, 'most-likely plan should be hard to hit');
  assert.ok(withRisk.p.p80 > base.p.p80);
  assert.ok(corr.p.p90 - corr.p.p10 > withRisk.p.p90 - withRisk.p.p10);
  const build = withRisk.tasks.find(t => t.id === 'build');
  assert.ok(build.criticality > 0.5);
});

test('working-day calendar skips weekends', () => {
  const d = addWorkdays('2027-01-08', 1); // Friday + 1 working day = Monday
  assert.equal(d.getDay(), 1);
});
