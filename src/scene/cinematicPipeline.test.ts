import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  computeCameraClipPlanes,
  computeCinematicDofConfig,
  computeGtaoConfig,
  shouldExcludeFromDepthPass,
} from './cinematicPipeline';

test('computeGtaoConfig returns tuned parameters for solid sets and disables void sets', () => {
  const lab = computeGtaoConfig('lab');
  assert.equal(lab.enabled, true);
  assert.equal(lab.samples, 16);
  assert.ok(lab.blendIntensity >= 0.85 && lab.blendIntensity <= 1.05);
  assert.ok(lab.radius >= 0.45 && lab.radius <= 0.75);

  const shrine = computeGtaoConfig('shrine');
  assert.equal(shrine.enabled, true);
  assert.ok(shrine.radius >= 0.45 && shrine.radius <= 0.75);

  const bh = computeGtaoConfig('blackhole');
  assert.equal(bh.enabled, false);

  const wl = computeGtaoConfig('worldline');
  assert.equal(wl.enabled, false);
});

test('computeCinematicDofConfig disables during orbit drag and adapts aperture for macro vs wide shots', () => {
  const dragging = computeCinematicDofConfig({
    sceneId: 'lab',
    presetId: 'lab-overview',
    focusDistance: 5.4,
    userEnabled: true,
    isInteracting: true,
  });
  assert.equal(dragging.enabled, false);

  const toggledOff = computeCinematicDofConfig({
    sceneId: 'meter',
    presetId: 'meter-hero',
    focusDistance: 0.9,
    userEnabled: false,
    isInteracting: false,
  });
  assert.equal(toggledOff.enabled, false);

  const cosmic = computeCinematicDofConfig({
    sceneId: 'blackhole',
    presetId: 'bh-hero',
    focusDistance: 5.1,
    userEnabled: true,
    isInteracting: false,
  });
  assert.equal(cosmic.enabled, false);

  const wide = computeCinematicDofConfig({
    sceneId: 'lab',
    presetId: 'lab-overview',
    focusDistance: 5.4,
    userEnabled: true,
    isInteracting: false,
  });
  assert.equal(wide.enabled, true);
  assert.equal(wide.focus, 5.4);
  assert.ok(wide.aperture >= 0.00018 && wide.aperture <= 0.00035);

  const macroMeter = computeCinematicDofConfig({
    sceneId: 'meter',
    presetId: 'meter-hero',
    focusDistance: 0.85,
    userEnabled: true,
    isInteracting: false,
  });
  assert.equal(macroMeter.enabled, true);
  assert.equal(macroMeter.aperture, 0.0012);

  const macroWatch = computeCinematicDofConfig({
    sceneId: 'subway',
    presetId: 'sub-watch',
    focusDistance: 0.78,
    userEnabled: true,
    isInteracting: false,
  });
  assert.equal(macroWatch.enabled, true);
  assert.equal(macroWatch.aperture, 0.0012);
});

test('computeCameraClipPlanes tightens near/far per scene to prevent depth-buffer Z-fighting', () => {
  const macro = computeCameraClipPlanes('meter', 'meter-hero');
  assert.ok(macro.near >= 0.05 && macro.far <= 80);

  const hall = computeCameraClipPlanes('hallway', 'hall-wide');
  assert.ok(hall.near >= 0.15 && hall.far <= 120);

  const outdoor = computeCameraClipPlanes('akihabara', 'akiba-street');
  assert.ok(outdoor.near >= 0.3 && outdoor.far >= 350);
});

test('shouldExcludeFromDepthPass excludes transparent glass/FX while keeping solid meshes and alphaTest foliage', () => {
  assert.equal(shouldExcludeFromDepthPass({ transparent: false, depthWrite: true }), false);
  assert.equal(shouldExcludeFromDepthPass({ transparent: false, alphaTest: 0.5, depthWrite: true }), false);
  assert.equal(shouldExcludeFromDepthPass({ transparent: true, depthWrite: false }), true);
  assert.equal(shouldExcludeFromDepthPass({ blending: THREE.AdditiveBlending }), true);
});
