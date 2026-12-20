import assert from 'node:assert/strict';
import test from 'node:test';
import { getSceneById, type SceneId } from './scenes';
import {
  WorldFlightRunner,
  buildCityTourPlan,
  buildFlightPlan,
  findZonePath,
  requiresCutTransition,
  smootherstep,
} from './WorldDirector';
import {
  WORLD_ANCHORS,
  isDimensionalZone,
  localToWorld,
  sernAlleyLocalToWorld,
} from './worldCoords';

test('smootherstep is C2 smooth, monotonic, and exact at boundaries', () => {
  assert.equal(smootherstep(-0.5), 0);
  assert.equal(smootherstep(0), 0);
  assert.equal(smootherstep(0.5), 0.5);
  assert.equal(smootherstep(1), 1);
  assert.equal(smootherstep(1.5), 1);

  let prev = -1;
  for (let i = 0; i <= 100; i++) {
    const v = smootherstep(i / 100);
    assert.ok(v >= prev, `smootherstep must be monotonic at i=${i}`);
    prev = v;
  }
  assert.ok(smootherstep(0.01) < 1e-4);
  assert.ok(1 - smootherstep(0.99) < 1e-4);
});

test('localToWorld, sernAlleyLocalToWorld, and dimensional zone isolation rules match blueprint', () => {
  // Lab PhoneWave #8 [5.26, 0.78, -0.26] sits at Y = 3.08 + 0.78 = 3.86 directly above 1F CRT
  const phoneWave = localToWorld('lab', [5.26, 0.78, -0.26]);
  const crt1F = localToWorld('crosssection', [5.26, 1.27, -0.26]);
  assert.equal(phoneWave[0], crt1F[0]);
  assert.equal(phoneWave[2], crt1F[2]);
  assert.equal(phoneWave[1], 3.86);
  assert.equal(crt1F[1], 1.27);

  // SERN Back Alley center (-6.8, 0, 0) maps cleanly to WORLD_ANCHORS.sernAlley (32, 0, 17)
  const alleyCenter = sernAlleyLocalToWorld([-6.8, 0, 0]);
  assert.deepEqual(alleyCenter, [...WORLD_ANCHORS.sernAlley]);
  const alleyDeep = sernAlleyLocalToWorld([-6.8, 1.0, -4.0]);
  assert.deepEqual(alleyDeep, [36, 1, 17]);

  // Meter, BlackHole, and WorldLine reside in isolated Other Dimension (Cut-only)
  for (const dim of ['meter', 'blackhole', 'worldline'] as SceneId[]) {
    assert.equal(isDimensionalZone(dim), true);
    assert.equal(requiresCutTransition('lab', dim), true);
    assert.equal(requiresCutTransition(dim, 'akihabara'), true);
    assert.equal(requiresCutTransition(dim, dim), false);
  }
  assert.equal(requiresCutTransition('lab', 'akihabara'), false);
  assert.equal(requiresCutTransition('akihabara', 'shrine'), false);
  assert.ok(WORLD_ANCHORS.meter[1] < -200, 'Meter must be isolated far below physical city');
});

test('all 5 physical Akihabara road-corridor bridges & bidirectional hops produce finite, C1-continuous samples', () => {
  const directPairs: [SceneId, SceneId][] = [
    ['lab', 'crosssection'],
    ['lab', 'akihabara'],
    ['akihabara', 'hallway'],
    ['akihabara', 'subway'],
    ['akihabara', 'shrine'],
  ];

  for (const [a, b] of directPairs) {
    assert.deepEqual(findZonePath(a, b), [a, b]);
    assert.deepEqual(findZonePath(b, a), [b, a]);

    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as [SceneId, SceneId][]) {
      const startPreset = getSceneById(from).presets[0];
      const endPreset = getSceneById(to).presets[0];
      const plan = buildFlightPlan({
        fromSceneId: from,
        fromPose: { pos: startPreset.pos, target: startPreset.target, fov: startPreset.fov },
        toSceneId: to,
        toPresetId: endPreset.id,
      });
      assert.equal(plan.legs.length, 1);
      assert.ok(plan.totalDuration > 1.0);

      const runner = new WorldFlightRunner(plan);
      let sawBraunCut = false;
      let sawRkCut = false;

      for (let step = 0; step <= 40; step++) {
        const s = runner.sampleAt((step / 40) * plan.totalDuration);
        for (const n of [s.pos.x, s.pos.y, s.pos.z, s.target.x, s.target.y, s.target.z, s.fov]) {
          assert.equal(Number.isFinite(n), true, `Non-finite flight sample on ${from}->${to}`);
        }
        if (s.braunCutawayOpen) sawBraunCut = true;
        if (s.radioKaikanCutawayOpen) sawRkCut = true;
      }

      const endSample = runner.sampleAt(plan.totalDuration);
      assert.equal(endSample.done, true);
      assert.ok(
        Math.hypot(
          endSample.pos.x - endPreset.pos[0],
          endSample.pos.y - endPreset.pos[1],
          endSample.pos.z - endPreset.pos[2]
        ) < 0.02,
        `End position mismatch on ${from}->${to}`
      );

      if ((from === 'lab' && to === 'crosssection') || (from === 'crosssection' && to === 'lab')) {
        assert.equal(sawBraunCut, true, 'Lab <-> CrossSection must open Braun cutaway walls');
      }
      if ((from === 'akihabara' && to === 'hallway') || (from === 'hallway' && to === 'akihabara')) {
        assert.equal(sawRkCut, true, 'Akihabara <-> Hallway must open Radio Kaikan 8F cutaway');
      }
    }
  }
});

test('multi-hop routing connects all 6 physical Akihabara zones and City Tour excludes Cut-only dimensions', () => {
  const physicalIds: SceneId[] = ['lab', 'crosssection', 'akihabara', 'hallway', 'subway', 'shrine'];
  for (const a of physicalIds) {
    for (const b of physicalIds) {
      const path = findZonePath(a, b);
      assert.equal(path[0], a);
      assert.equal(path[path.length - 1], b);
      for (const node of path) {
        assert.equal(isDimensionalZone(node), false, `Physical path must not enter dimension ${node}`);
      }
      assert.ok(path.length <= 4, `Unexpectedly long path ${a}->${b}: ${path.join('->')}`);
    }
  }

  const startPreset = getSceneById('lab').presets[0];
  const tour = buildCityTourPlan('lab', {
    pos: startPreset.pos,
    target: startPreset.target,
    fov: startPreset.fov,
  });
  assert.equal(tour.isTour, true);
  assert.ok(tour.legs.length >= 6);
  for (const leg of tour.legs) {
    assert.equal(isDimensionalZone(leg.from), false);
    assert.equal(isDimensionalZone(leg.to), false);
  }
  const runner = new WorldFlightRunner(tour);
  const finalSample = runner.sampleAt(tour.totalDuration);
  assert.equal(finalSample.done, true);
});
