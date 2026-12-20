/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { StudioOverlay, type AspectMode } from './components/StudioOverlay';
import { SceneEngine, type ExplorerSnapshot } from './scene/SceneEngine';
import {
  SCENES,
  type AkibaMoodId,
  type CrossSectionModeId,
  type HallwayMoodId,
  type LabMoodId,
  type MeterBackdropId,
  type MeterModeId,
  type ShrineMoodId,
  type SubwayModeId,
} from './scene/scenes';
import type { SetKind } from './scene/shots';

const INITIAL_SNAPSHOT: ExplorerSnapshot = {
  scene: SCENES[0],
  sceneId: SCENES[0].id,
  presetId: SCENES[0].presets[0].id,
  labMood: 'golden',
  meterMode: 'steinsgate',
  meterBackdrop: 'dark',
  blackHoleOverdrive: false,
  akibaMood: 'afternoon',
  akibaDivergenceHud: true,
  crossSectionMode: 'active',
  shrineMood: 'daylight',
  subwayMode: 'jammed',
  hallwayMood: 'loophole',
  inkEnabled: false,
  dofEnabled: true,
  steinerPulse: 0,
  worldlineShiftCount: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SceneEngine | null>(null);

  const [snap, setSnap] = useState<ExplorerSnapshot>(INITIAL_SNAPSHOT);
  const [aspect, setAspect] = useState<AspectMode>('16:9');
  const [showNotes, setShowNotes] = useState(false);
  const [uiHidden, setUiHidden] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new SceneEngine(el, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Keyboard shortcuts: 1-9 switch scenes, H toggle UI, I toggle PBR/Cel Ink, R reset view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const engine = engineRef.current;
      if (!engine) return;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (SCENES[idx]) {
          engine.selectScene(SCENES[idx].id);
        }
      } else if (e.key === 'h' || e.key === 'H') {
        setUiHidden((v) => !v);
      } else if (e.key === 'i' || e.key === 'I') {
        engine.setInkEnabled(!snap.inkEnabled);
      } else if (e.key === 'd' || e.key === 'D') {
        engine.setDofEnabled(!snap.dofEnabled);
      } else if (e.key === 'r' || e.key === 'R') {
        engine.resetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snap.inkEnabled, snap.dofEnabled]);

  const handleSelectScene = useCallback((id: SetKind) => {
    engineRef.current?.selectScene(id);
  }, []);

  const handleSelectPreset = useCallback((presetId: string) => {
    engineRef.current?.selectPreset(presetId);
  }, []);

  const handleResetView = useCallback(() => {
    engineRef.current?.resetView();
  }, []);

  const handleSetLabMood = useCallback((mood: LabMoodId) => {
    engineRef.current?.setLabMood(mood);
  }, []);

  const handleSetMeterMode = useCallback((mode: MeterModeId) => {
    engineRef.current?.setMeterMode(mode);
  }, []);

  const handleSetMeterBackdrop = useCallback((backdrop: MeterBackdropId) => {
    engineRef.current?.setMeterBackdrop(backdrop);
  }, []);

  const handleToggleBlackHoleOverdrive = useCallback(() => {
    engineRef.current?.setBlackHoleOverdrive(!snap.blackHoleOverdrive);
  }, [snap.blackHoleOverdrive]);

  const handleTriggerWorldlineShift = useCallback(() => {
    engineRef.current?.triggerWorldlineShift();
  }, []);

  const handleSetAkibaMood = useCallback((mood: AkibaMoodId) => {
    engineRef.current?.setAkibaMood(mood);
  }, []);

  const handleToggleAkibaHud = useCallback(() => {
    engineRef.current?.setAkibaDivergenceHud(!snap.akibaDivergenceHud);
  }, [snap.akibaDivergenceHud]);

  const handleSetCrossSectionMode = useCallback((mode: CrossSectionModeId) => {
    engineRef.current?.setCrossSectionMode(mode);
  }, []);

  const handleSetShrineMood = useCallback((mood: ShrineMoodId) => {
    engineRef.current?.setShrineMood(mood);
  }, []);

  const handleSetSubwayMode = useCallback((mode: SubwayModeId) => {
    engineRef.current?.setSubwayMode(mode);
  }, []);

  const handleSetHallwayMood = useCallback((mood: HallwayMoodId) => {
    engineRef.current?.setHallwayMood(mood);
  }, []);

  const handleToggleInk = useCallback(() => {
    engineRef.current?.setInkEnabled(!snap.inkEnabled);
  }, [snap.inkEnabled]);

  const handleToggleDof = useCallback(() => {
    engineRef.current?.setDofEnabled(!snap.dofEnabled);
  }, [snap.dofEnabled]);

  const handleExportPng = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    const dataUrl = await engine.captureStillAsync();
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `steins-gate-${snap.sceneId}-${snap.presetId}.png`;
    a.click();
  }, [snap.sceneId, snap.presetId]);

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#06080d] text-zinc-100">
      <div
        className={
          aspect === '9:16'
            ? 'relative h-[94vh] aspect-[9/16] max-w-[96vw] overflow-hidden rounded border border-white/15 bg-[#090b10] shadow-2xl'
            : 'relative h-full w-full overflow-hidden bg-[#090b10]'
        }
      >
        {/* 3D Interactive WebGL Canvas Mount */}
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {/* Architectural Scene Explorer Overlay */}
        <StudioOverlay
          snap={snap}
          aspect={aspect}
          showNotes={showNotes}
          uiHidden={uiHidden}
          onSelectScene={handleSelectScene}
          onSelectPreset={handleSelectPreset}
          onResetView={handleResetView}
          onSetLabMood={handleSetLabMood}
          onSetMeterMode={handleSetMeterMode}
          onSetMeterBackdrop={handleSetMeterBackdrop}
          onToggleBlackHoleOverdrive={handleToggleBlackHoleOverdrive}
          onTriggerWorldlineShift={handleTriggerWorldlineShift}
          onSetAkibaMood={handleSetAkibaMood}
          onToggleAkibaHud={handleToggleAkibaHud}
          onSetCrossSectionMode={handleSetCrossSectionMode}
          onSetShrineMood={handleSetShrineMood}
          onSetSubwayMode={handleSetSubwayMode}
          onSetHallwayMood={handleSetHallwayMood}
          onToggleInk={handleToggleInk}
          onToggleDof={handleToggleDof}
          onToggleAspect={() => setAspect((a) => (a === '16:9' ? '9:16' : '16:9'))}
          onToggleNotes={() => setShowNotes((v) => !v)}
          onToggleHideUi={() => setUiHidden((v) => !v)}
          onExportPng={handleExportPng}
        />
      </div>
    </main>
  );
}
