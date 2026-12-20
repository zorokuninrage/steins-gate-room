// Museum-Grade Architectural HUD Overlay for the Steins;Gate Interactive 3D Scene Explorer (9 Scenes).
// Matte obsidian panels, crisp 1px amber hairlines, zero backdrop-blur over WebGL, zero static pill badges.
import {
  Aperture,
  Camera,
  Download,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Monitor,
  PenTool,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import type { ExplorerSnapshot } from '../scene/SceneEngine';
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
} from '../scene/scenes';
import type { SetKind } from '../scene/shots';

export type AspectMode = '16:9' | '9:16';

interface StudioOverlayProps {
  snap: ExplorerSnapshot;
  aspect: AspectMode;
  showNotes: boolean;
  uiHidden: boolean;
  onSelectScene: (id: SetKind) => void;
  onSelectPreset: (presetId: string) => void;
  onResetView: () => void;
  onSetLabMood: (mood: LabMoodId) => void;
  onSetMeterMode: (mode: MeterModeId) => void;
  onSetMeterBackdrop: (backdrop: MeterBackdropId) => void;
  onToggleBlackHoleOverdrive: () => void;
  onTriggerWorldlineShift: () => void;
  onSetAkibaMood: (mood: AkibaMoodId) => void;
  onToggleAkibaHud: () => void;
  onSetCrossSectionMode: (mode: CrossSectionModeId) => void;
  onSetShrineMood: (mood: ShrineMoodId) => void;
  onSetSubwayMode: (mode: SubwayModeId) => void;
  onSetHallwayMood: (mood: HallwayMoodId) => void;
  onToggleInk: () => void;
  onToggleDof: () => void;
  onToggleAspect: () => void;
  onToggleNotes: () => void;
  onToggleHideUi: () => void;
  onExportPng: () => void;
}

const LAB_MOODS: { id: LabMoodId; label: string }[] = [
  { id: 'golden', label: 'Golden Hour' },
  { id: 'ignition', label: 'PhoneWave Arc' },
  { id: 'fluorescent', label: 'Fluorescent' },
  { id: 'surge', label: 'Time Leap' },
  { id: 'worldlineB', label: 'Reading Steiner' },
  { id: 'raid', label: 'SERN Raid' },
];

const METER_MODES: { id: MeterModeId; label: string }[] = [
  { id: 'steinsgate', label: '1.048596' },
  { id: 'alpha', label: '0.571024' },
  { id: 'beta', label: '1.130205' },
  { id: 'cycling', label: 'Live Cycle' },
];

const AKIBA_MOODS: { id: AkibaMoodId; label: string }[] = [
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'twilight', label: 'Dusk' },
  { id: 'wwiii', label: 'WWIII / Erased' },
];

const CROSS_MODES: { id: CrossSectionModeId; label: string }[] = [
  { id: 'active', label: '42" CRT: ON' },
  { id: 'standby', label: 'Standby' },
];

const SHRINE_MOODS: { id: ShrineMoodId; label: string }[] = [
  { id: 'daylight', label: 'Daylight (5500K)' },
  { id: 'rewind', label: 'Rewind Twilight' },
];

const SUBWAY_MODES: { id: SubwayModeId; label: string }[] = [
  { id: 'jammed', label: 'Watch Jammed' },
  { id: 'ticking', label: 'Ticking' },
  { id: 'flash', label: 'Headlight Flash' },
];

const HALLWAY_MOODS: { id: HallwayMoodId; label: string }[] = [
  { id: 'cold', label: 'Day One Cold' },
  { id: 'loophole', label: 'The Loophole' },
];

export function StudioOverlay({
  snap,
  aspect,
  showNotes,
  uiHidden,
  onSelectScene,
  onSelectPreset,
  onResetView,
  onSetLabMood,
  onSetMeterMode,
  onSetMeterBackdrop,
  onToggleBlackHoleOverdrive,
  onTriggerWorldlineShift,
  onSetAkibaMood,
  onToggleAkibaHud,
  onSetCrossSectionMode,
  onSetShrineMood,
  onSetSubwayMode,
  onSetHallwayMood,
  onToggleInk,
  onToggleDof,
  onToggleAspect,
  onToggleNotes,
  onToggleHideUi,
  onExportPng,
}: StudioOverlayProps) {
  const { scene } = snap;
  const showAkibaNixieHud = snap.sceneId === 'akihabara' && snap.akibaDivergenceHud;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between overflow-hidden select-none">
      {/* Subtle Reading Steiner Chromatic Ripple when toggling Lab into Beta World Line */}
      {snap.steinerPulse > 0.01 && (
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            boxShadow: `inset 0 0 ${Math.round(snap.steinerPulse * 140)}px rgba(56,189,248,${(snap.steinerPulse * 0.62).toFixed(3)}), inset 0 0 ${Math.round(snap.steinerPulse * 48)}px rgba(244,63,94,${(snap.steinerPulse * 0.45).toFixed(3)})`,
            opacity: snap.steinerPulse,
          }}
        />
      )}

      {/* Akihabara Lower-Center Translucent 1.048596 Divergence Meter Overlay (Shot 5A) */}
      {showAkibaNixieHud && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center transition-all duration-300 ${
            uiHidden ? 'bottom-10' : 'bottom-[148px]'
          }`}
        >
          <div className="flex flex-col items-center rounded border border-amber-400/45 bg-[#09080c]/88 px-6 py-2.5 shadow-[0_0_48px_rgba(245,158,11,0.34)]">
            <span className="font-mono-tabular mb-1 text-[9px] font-medium tracking-[0.34em] text-amber-300/75 uppercase">
              Divergence Meter · Steins;Gate World Line
            </span>
            <div className="flex items-center gap-1.5">
              {'1.048596'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="font-mono-tabular flex h-11 w-8 items-center justify-center rounded-[3px] border border-amber-500/35 bg-[#140e0a] text-[28px] font-semibold leading-none text-amber-400 shadow-[inset_0_0_16px_rgba(245,158,11,0.42)]"
                  style={{ textShadow: '0 0 14px rgba(251,191,36,0.92)' }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* When UI is hidden: single unobtrusive restore button */}
      {uiHidden ? (
        <div className="pointer-events-auto absolute right-4 bottom-4 z-30">
          <button
            type="button"
            onClick={onToggleHideUi}
            className="flex cursor-pointer items-center gap-2 rounded border border-white/15 bg-[#0a0c12]/90 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
          >
            <Eye className="h-3.5 w-3.5 text-amber-400" />
            <span>Show Controls</span>
            <span className="font-mono-tabular text-[10px] text-zinc-500">(H)</span>
          </button>
        </div>
      ) : (
        <>
          {/* TOP BAR */}
          <header className="flex items-start justify-between gap-3 p-4">
            {/* Top-Left Architectural Scene Identity */}
            <div className="pointer-events-auto border-l-2 border-amber-400 bg-[#0a0c12]/92 px-3.5 py-2.5 shadow-xl ring-1 ring-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-amber-400">
                  SCENE {scene.number} / 09
                </span>
                <span className="h-3 w-[1px] bg-white/15" />
                <span className="font-mono-tabular text-[10px] tracking-wider text-zinc-400 uppercase">
                  {scene.pdfRef}
                </span>
              </div>
              <h1 className="font-display mt-0.5 text-[17px] font-semibold tracking-wide text-zinc-50">
                {scene.name}
              </h1>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                {scene.location}
                <span className="mx-2 text-zinc-600">·</span>
                <span className="text-zinc-500">Drag orbit · Scroll zoom · Right-drag pan</span>
              </p>
            </div>

            {/* Top-Right Studio Controls */}
            <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={onToggleInk}
                title="Switch between Realistic PBR and Cel Ink Outlines (I)"
                className={`flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  snap.inkEnabled
                    ? 'border-amber-400/70 bg-amber-500/18 text-amber-200'
                    : 'border-white/12 bg-[#0a0c12]/92 text-zinc-200 hover:border-white/25 hover:text-white'
                }`}
              >
                <PenTool className="h-3.5 w-3.5 text-amber-400" />
                <span>{snap.inkEnabled ? 'Cel Ink' : 'Realistic PBR'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleDof}
                title="Toggle cinematic camera Depth of Field (D)"
                className={`flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  snap.dofEnabled
                    ? 'border-amber-400/65 bg-amber-500/14 text-amber-200'
                    : 'border-white/12 bg-[#0a0c12]/92 text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <Aperture className="h-3.5 w-3.5 text-amber-400" />
                <span>{snap.dofEnabled ? 'DoF On' : 'DoF Off'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleAspect}
                title="Toggle 16:9 widescreen or 9:16 vertical framing"
                className="flex cursor-pointer items-center gap-1.5 rounded border border-white/12 bg-[#0a0c12]/92 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                {aspect === '16:9' ? (
                  <Monitor className="h-3.5 w-3.5 text-zinc-400" />
                ) : (
                  <Smartphone className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span className="font-mono-tabular">{aspect}</span>
              </button>

              <button
                type="button"
                onClick={onResetView}
                title="Reset camera to active viewpoint (R)"
                className="flex cursor-pointer items-center gap-1.5 rounded border border-white/12 bg-[#0a0c12]/92 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
                <span>Reset View</span>
              </button>

              <button
                type="button"
                onClick={onToggleNotes}
                className={`flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  showNotes
                    ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                    : 'border-white/12 bg-[#0a0c12]/92 text-zinc-200 hover:border-white/25 hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5 text-zinc-400" />
                <span>Notes</span>
              </button>

              <button
                type="button"
                onClick={onExportPng}
                title="Save current 3D view as PNG"
                className="flex cursor-pointer items-center gap-1.5 rounded border border-amber-400/75 bg-[#12100d]/95 px-2.5 py-1.5 text-[11px] font-medium text-amber-300 transition-colors hover:bg-amber-500/25 hover:text-amber-100"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export PNG</span>
              </button>
            </div>
          </header>

          {/* Optional Collapsible Scene Notes Drawer (closed by default) */}
          {showNotes && (
            <aside className="pointer-events-auto absolute top-20 right-4 z-20 w-[340px] max-w-[calc(100vw-2rem)] rounded border border-white/12 bg-[#0a0c12]/95 p-4 text-xs text-zinc-200 shadow-2xl">
              <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.16em] text-amber-400 uppercase">
                  Scene {scene.number} · Production Sheet
                </span>
                <button
                  type="button"
                  onClick={onToggleNotes}
                  className="cursor-pointer rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close scene notes"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="leading-relaxed text-zinc-300">{scene.description}</p>
              <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
                <div>
                  <span className="font-mono-tabular block text-[10px] tracking-wider text-zinc-500 uppercase">
                    PDF Breakdown Reference
                  </span>
                  <p className="mt-0.5 text-[11px] text-zinc-200">{scene.pdfRef}</p>
                </div>
                <div>
                  <span className="font-mono-tabular block text-[10px] tracking-wider text-zinc-500 uppercase">
                    Lighting & Color Temperature
                  </span>
                  <p className="mt-0.5 text-[11px] text-amber-200/90">{scene.lightingSummary}</p>
                </div>
                <div>
                  <span className="font-mono-tabular block text-[10px] tracking-wider text-zinc-500 uppercase">
                    Navigation Shortcuts
                  </span>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    Keys <span className="font-mono-tabular text-zinc-200">1–9</span> switch scenes ·{' '}
                    <span className="font-mono-tabular text-zinc-200">R</span> reset view ·{' '}
                    <span className="font-mono-tabular text-zinc-200">I</span> PBR/Cel Ink ·{' '}
                    <span className="font-mono-tabular text-zinc-200">D</span> DoF ·{' '}
                    <span className="font-mono-tabular text-zinc-200">H</span> hide UI
                  </p>
                </div>
              </div>
            </aside>
          )}

          {/* UNIFIED BOTTOM SCENE EXPLORER DOCK */}
          <footer className="pointer-events-auto mx-4 mb-3 rounded border border-white/12 bg-[#0a0c12]/94 shadow-2xl">
            {/* Row 1: Camera Viewpoints + Scene-Specific Interactive Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-1.5">
              {/* Camera Viewpoints */}
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 flex items-center gap-1 text-[10px] font-medium tracking-[0.16em] text-zinc-500 uppercase">
                  <Camera className="h-3 w-3 text-amber-400/80" />
                  Views
                </span>
                {scene.presets.map((preset) => {
                  const active = preset.id === snap.presetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className={`cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-amber-400 text-[#0a0c12] shadow-sm'
                          : 'bg-white/[0.05] text-zinc-300 hover:bg-white/[0.11] hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Contextual Interactive Scene Controls + Hide UI */}
              <div className="flex flex-wrap items-center gap-1">
                {snap.sceneId === 'lab' && (
                  <>
                    <span className="mr-0.5 text-[10px] font-medium tracking-[0.16em] text-zinc-500 uppercase">
                      Lighting
                    </span>
                    {LAB_MOODS.map((m) => {
                      const active = snap.labMood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSetLabMood(m.id)}
                          className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? m.id === 'ignition' || m.id === 'surge'
                                ? 'border-cyan-400/80 bg-cyan-500/20 text-cyan-200'
                                : m.id === 'raid'
                                  ? 'border-sky-400/80 bg-sky-500/20 text-sky-100'
                                  : 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </>
                )}

                {snap.sceneId === 'meter' && (
                  <>
                    <span className="mr-0.5 text-[10px] font-medium tracking-[0.16em] text-zinc-500 uppercase">
                      World Line
                    </span>
                    {METER_MODES.map((m) => {
                      const active = snap.meterMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSetMeterMode(m.id)}
                          className={`font-mono-tabular cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-amber-400/80 bg-amber-500/22 text-amber-200'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        onSetMeterBackdrop(snap.meterBackdrop === 'sunrise' ? 'dark' : 'sunrise')
                      }
                      className={`flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                        snap.meterBackdrop === 'sunrise'
                          ? 'border-amber-400/85 bg-amber-500/24 text-amber-100'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                      }`}
                    >
                      <Sun className="h-3 w-3 text-amber-400" />
                      <span>{snap.meterBackdrop === 'sunrise' ? 'Sunrise Sky' : 'Dark Studio'}</span>
                    </button>
                  </>
                )}

                {snap.sceneId === 'blackhole' && (
                  <button
                    type="button"
                    onClick={onToggleBlackHoleOverdrive}
                    className={`flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      snap.blackHoleOverdrive
                        ? 'border-cyan-400/85 bg-cyan-500/22 text-cyan-200'
                        : 'border-white/12 bg-white/[0.04] text-zinc-200 hover:border-cyan-400/50 hover:text-cyan-100'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5 text-cyan-400" />
                    <span>
                      {snap.blackHoleOverdrive ? '3.24 TB Collider Surge: ON' : '3.24 TB Collider Surge'}
                    </span>
                  </button>
                )}

                {snap.sceneId === 'worldline' && (
                  <button
                    type="button"
                    onClick={onTriggerWorldlineShift}
                    className="flex cursor-pointer items-center gap-1.5 rounded border border-amber-400/70 bg-amber-500/20 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-500/30"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Trigger World Line Shift</span>
                  </button>
                )}

                {snap.sceneId === 'akihabara' && (
                  <>
                    {AKIBA_MOODS.map((m) => {
                      const active = snap.akibaMood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSetAkibaMood(m.id)}
                          className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? m.id === 'wwiii'
                                ? 'border-orange-500/85 bg-orange-600/25 text-orange-200'
                                : 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={onToggleAkibaHud}
                      className={`font-mono-tabular flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                        snap.akibaDivergenceHud
                          ? 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>1.048596 HUD</span>
                    </button>
                  </>
                )}

                {snap.sceneId === 'crosssection' &&
                  CROSS_MODES.map((m) => {
                    const active = snap.crossSectionMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetCrossSectionMode(m.id)}
                        className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-cyan-400/80 bg-cyan-500/20 text-cyan-200'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}

                {snap.sceneId === 'shrine' &&
                  SHRINE_MOODS.map((m) => {
                    const active = snap.shrineMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetShrineMood(m.id)}
                        className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-amber-400/75 bg-amber-500/20 text-amber-200'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}

                {snap.sceneId === 'subway' &&
                  SUBWAY_MODES.map((m) => {
                    const active = snap.subwayMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetSubwayMode(m.id)}
                        className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-emerald-400/80 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}

                {snap.sceneId === 'hallway' &&
                  HALLWAY_MOODS.map((m) => {
                    const active = snap.hallwayMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSetHallwayMood(m.id)}
                        className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? m.id === 'loophole'
                              ? 'border-orange-400/85 bg-orange-500/22 text-orange-200'
                              : 'border-sky-400/75 bg-sky-500/20 text-sky-200'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}

                <span className="mx-0.5 h-4 w-[1px] bg-white/10" />

                <button
                  type="button"
                  onClick={onToggleHideUi}
                  title="Hide controls for unobstructed 3D viewing (H)"
                  className="flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-zinc-400 transition-colors hover:bg-white/[0.07] hover:text-zinc-100"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide UI</span>
                </button>
              </div>
            </div>

            {/* Row 2: All 9 Explorable Scene Cards on One Sleek Responsive Row */}
            <div className="grid grid-cols-3 gap-1 p-1.5 md:grid-cols-5 xl:grid-cols-9">
              {SCENES.map((item) => {
                const active = item.id === snap.sceneId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectScene(item.id)}
                    className={`group relative flex cursor-pointer flex-col items-start rounded border px-2 py-1.5 text-left transition-all ${
                      active
                        ? 'border-amber-400/75 bg-amber-500/14 text-zinc-50'
                        : 'border-white/[0.07] bg-white/[0.025] text-zinc-400 hover:border-white/20 hover:bg-white/[0.06] hover:text-zinc-100'
                    }`}
                  >
                    {active && <span className="absolute inset-x-0 top-0 h-[2px] bg-amber-400" />}
                    <div className="flex w-full items-center justify-between gap-1">
                      <span
                        className={`font-mono-tabular text-[9.5px] font-semibold tracking-wider ${
                          active ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-400'
                        }`}
                      >
                        {item.number}
                      </span>
                      <span className="font-mono-tabular text-[9px] text-zinc-500">
                        {item.presets.length}v
                      </span>
                    </div>
                    <span className="font-display mt-0.5 w-full truncate text-[11.5px] font-semibold tracking-wide">
                      {item.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
