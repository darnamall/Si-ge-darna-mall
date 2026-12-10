import React from 'react';
import { ChevronDown, ChevronUp, Compass, Pause, Play, Zap } from 'lucide-react';
import { CAMERA_PRESETS } from '../data/hqData';
import { CameraPreset } from '../types/hq';

interface BottomDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePresetId: string;
  onSelectPreset: (preset: CameraPreset) => void;
  simulationRunning: boolean;
  onToggleSimulation: () => void;
  simulationSpeed: 1 | 2;
  onToggleSpeed: () => void;
  followedAgentName: string | null;
  onClearFollow: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  collapsed,
  onToggleCollapse,
  activePresetId,
  onSelectPreset,
  simulationRunning,
  onToggleSimulation,
  simulationSpeed,
  onToggleSpeed,
  followedAgentName,
  onClearFollow,
}) => {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 w-[min(940px,95vw)] -translate-x-1/2 flex flex-col items-center">
      {/* Followed Agent Banner if active */}
      {followedAgentName && (
        <div className="pointer-events-auto mb-2 flex items-center gap-3 rounded border border-[#D4AF37]/50 bg-[#051B14]/95 px-3 py-1.5 text-xs text-[#F5F2EB] shadow-lg">
          <span>Caméra verrouillée sur {followedAgentName}</span>
          <button
            type="button"
            onClick={onClearFollow}
            className="font-semibold text-[#D4AF37] hover:underline cursor-pointer"
          >
            Libérer
          </button>
        </div>
      )}

      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-md border border-b-0 border-[#D4AF37]/30 bg-[#051B14]/95 px-3 py-1 text-[11px] font-medium text-[#D4AF37] hover:bg-[#092C21] transition-colors cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Afficher contrôles</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Masquer contrôles</span>
          </>
        )}
      </button>

      {/* Main Dock Container */}
      <div
        className={`pointer-events-auto w-full rounded-lg border border-[#D4AF37]/30 bg-[#051B14]/95 px-3 py-2.5 shadow-2xl transition-transform duration-200 ${
          collapsed ? 'translate-y-[140%] pointer-events-none' : 'translate-y-0'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
          {/* Camera Zones */}
          <div className="flex w-full sm:w-auto items-center gap-1.5 overflow-x-auto hq-scroll pb-1 sm:pb-0">
            <Compass className="w-4 h-4 text-[#D4AF37] shrink-0 mr-1 hidden sm:block" />
            {CAMERA_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D4AF37] text-[#051410] font-semibold'
                      : 'bg-[#08291F] text-[#D1FAE5]/85 hover:bg-[#0E3F30] hover:text-[#F5F2EB]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Simulation Controls */}
          <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-[#D4AF37]/20 pt-2 sm:pt-0 sm:pl-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onToggleSimulation}
              className="flex items-center gap-1.5 rounded border border-[#D4AF37]/35 bg-[#08291F] px-3 py-1.5 text-xs font-medium text-[#F5F2EB] hover:bg-[#0D3B2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {simulationRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Reprendre</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSpeed}
              className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                simulationSpeed === 2
                  ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#D4AF37]'
                  : 'border-[#D4AF37]/30 bg-[#08291F] text-[#D1FAE5]'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>{simulationSpeed}x</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
