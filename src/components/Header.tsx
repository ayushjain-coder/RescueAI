import React from 'react';
import { Plus, Play, ShieldAlert } from 'lucide-react';

export type AppTab = 'map' | 'incidents' | 'fleet';

interface HeaderProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenIntake: () => void;
  onOpenWowDemo: () => void;
  activeIncidentsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenIntake,
  onOpenWowDemo,
  activeIncidentsCount,
}) => {
  return (
    <div className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800/80">
      <header className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3">
        {/* Zone 1: Single wordmark */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('map');
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white shadow-sm shadow-red-900/40">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <span>RescueAI</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            onClick={() => onSelectTab('map')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'map' ? 'text-white font-semibold' : 'hover:text-slate-200'
            }`}
          >
            Tactical Map
          </button>
          <button
            onClick={() => onSelectTab('incidents')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              currentTab === 'incidents' ? 'text-white font-semibold' : 'hover:text-slate-200'
            }`}
          >
            <span>Active Queue</span>
            <span className="font-mono text-xs tabular-nums text-slate-300">
              {activeIncidentsCount}
            </span>
          </button>
          <button
            onClick={() => onSelectTab('fleet')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'fleet' ? 'text-white font-semibold' : 'hover:text-slate-200'
            }`}
          >
            Fleet Roster
          </button>
          <button
            onClick={onOpenWowDemo}
            className="cursor-pointer text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 font-medium"
          >
            <Play className="w-3.5 h-3.5 fill-amber-400" />
            <span>60s Wow Demo</span>
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenIntake}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors shadow-sm shadow-red-900/50 whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Report Incident</span>
          </button>
        </div>
      </header>

      {/* Compact Mobile Navigation Strip */}
      <nav className="flex md:hidden items-center justify-between gap-1 px-3 py-1.5 border-t border-slate-800/70 bg-slate-950 text-xs font-medium text-slate-400 overflow-x-auto">
        <button
          onClick={() => onSelectTab('map')}
          className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            currentTab === 'map' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-slate-200'
          }`}
        >
          Map
        </button>
        <button
          onClick={() => onSelectTab('incidents')}
          className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            currentTab === 'incidents'
              ? 'bg-slate-800 text-white font-semibold'
              : 'hover:text-slate-200'
          }`}
        >
          Queue ({activeIncidentsCount})
        </button>
        <button
          onClick={() => onSelectTab('fleet')}
          className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            currentTab === 'fleet' ? 'bg-slate-800 text-white font-semibold' : 'hover:text-slate-200'
          }`}
        >
          Fleet
        </button>
        <button
          onClick={onOpenWowDemo}
          className="px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 text-amber-400 flex items-center gap-1 cursor-pointer"
        >
          <Play className="w-3 h-3 fill-amber-400" />
          <span>Demo</span>
        </button>
      </nav>
    </div>
  );
};
