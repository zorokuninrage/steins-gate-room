import assert from 'node:assert/strict';
import test from 'node:test';
import { checkCamera } from '../kit/cameraCheck';
import { SCENES, getSceneById } from './scenes';
import {
  SHOTS,
  TOTAL_DURATION,
  formatTimecode,
  memoryTransferState,
  readingSteinerState,
  shotAtTime,
  shotCamAt,
} from './shots';

test('all 10 Steins;Gate PDF shots cover [0, 85] contiguously with zero gaps', () => {
  assert.equal(SHOTS.length, 10);
  assert.equal(SHOTS[0].start, 0);
  assert.equal(SHOTS[SHOTS.length - 1].end, TOTAL_DURATION);

  for (let i = 1; i < SHOTS.length; i++) {
    assert.equal(
      SHOTS[i].start,
      SHOTS[i - 1].end,
      `Shot ${SHOTS[i].id} start must match ${SHOTS[i - 1].id} end`
    );
    assert.ok(SHOTS[i].end > SHOTS[i].start);
  }

  assert.equal(shotAtTime(0).shot.id, '1A');
  assert.equal(shotAtTime(8).shot.id, '1B');
  assert.equal(shotAtTime(12.5).shot.id, '1C');
  assert.equal(shotAtTime(20).shot.id, '2A');
  assert.equal(shotAtTime(29).shot.id, '2B');
  assert.equal(shotAtTime(38).shot.id, '3A');
  assert.equal(shotAtTime(50).shot.id, '3B');
  assert.equal(shotAtTime(60).shot.id, '4A');
  assert.equal(shotAtTime(70).shot.id, '4B');
  assert.equal(shotAtTime(82).shot.id, '5A');
  assert.equal(shotAtTime(85).shot.id, '5A');
});

test('camera choreography passes cartoon-shorts-kit checkCamera on every shot', () => {
  for (const shot of SHOTS) {
    const frames = Math.round((shot.end - shot.start) * 30);
    const res = checkCamera({
      frames,
      height: 1080,
      shot: (F) => shotCamAt(shot.id, F / frames),
      cuts: [],
      limits: {
        maxFov: 92,
        maxRoll: 15,
        maxRollStep: 4.0,
      },
    });
    assert.equal(res.pass, true, `Camera issues on shot ${shot.id}:\n${res.lines.join('\n')}`);
  }
});

test('Shot 3B memoryTransferState transitions cleanly across flash-cut', () => {
  const early = memoryTransferState(0.25);
  assert.equal(early.isPast, false);
  assert.ok(early.surge > 0.2);
  assert.equal(early.flash, 0);

  const peak = memoryTransferState(0.56);
  assert.ok(peak.flash > 0.95);

  const after = memoryTransferState(0.8);
  assert.equal(after.isPast, true);
  assert.equal(after.surge, 0);
  assert.equal(after.flash, 0);
});

test('Shot 4B readingSteinerState flips worldline at midpoint with warp peak', () => {
  const before = readingSteinerState(0.2);
  assert.equal(before.worldlineB, false);
  assert.equal(before.warpIntensity, 0);

  const mid = readingSteinerState(0.5);
  assert.equal(mid.worldlineB, true);
  assert.ok(mid.warpIntensity > 0.95);

  const after = readingSteinerState(0.85);
  assert.equal(after.worldlineB, true);
  assert.equal(after.shiftBlend, 1);
});

test('formatTimecode formats mm:ss accurately', () => {
  assert.equal(formatTimecode(0), '0:00');
  assert.equal(formatTimecode(6), '0:06');
  assert.equal(formatTimecode(85), '1:25');
});

test('interactive Scene Explorer catalog defines all 9 scenes with valid camera presets', () => {
  assert.equal(SCENES.length, 9);
  const ids = SCENES.map((s) => s.id);
  assert.deepEqual(ids, [
    'lab',
    'meter',
    'blackhole',
    'worldline',
    'akihabara',
    'crosssection',
    'shrine',
    'subway',
    'hallway',
  ]);

  for (const scene of SCENES) {
    assert.equal(getSceneById(scene.id).id, scene.id);
    assert.ok(scene.presets.length >= 3, `Scene ${scene.id} should have at least 3 camera presets`);
    for (const preset of scene.presets) {
      assert.ok(preset.fov >= 25 && preset.fov <= 85, `Preset ${preset.id} FOV out of range`);
      for (const n of [...preset.pos, ...preset.target]) {
        assert.equal(Number.isFinite(n), true, `Preset ${preset.id} has non-finite camera coordinate`);
      }
      const dist = Math.hypot(
        preset.pos[0] - preset.target[0],
        preset.pos[1] - preset.target[1],
        preset.pos[2] - preset.target[2]
      );
      assert.ok(dist > 0.15, `Preset ${preset.id} camera pos and target must not overlap`);
    }
  }
});
