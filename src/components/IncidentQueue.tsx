import React, { useState } from 'react';
import { Incident } from '../types/emergency';
import {
  Search,
  Filter,
  Flame,
  AlertTriangle,
  HeartPulse,
  Car,
  Waves,
  Clock,
  MapPin,
  Users,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface IncidentQueueProps {
  incidents: Incident[];
  selectedIncident: Incident | null;
  onSelectIncident: (incident: Incident) => void;
  onOpenIntake: () => void;
}

export const IncidentQueue: React.FC<IncidentQueueProps> = ({
  incidents,
  selectedIncident,
  onSelectIncident,
  onOpenIntake,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MODERATE'>('ALL');

  const query = searchTerm.trim().toLowerCase();
  const filtered = incidents.filter((inc) => {
    const matchesSearch =
      !query ||
      inc.title.toLowerCase().includes(query) ||
      inc.id.toLowerCase().includes(query) ||
      inc.location.address.toLowerCase().includes(query) ||
      inc.summary.toLowerCase().includes(query);

    const matchesSeverity = severityFilter === 'ALL' || inc.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'FIRE':
        return <Flame className="w-3.5 h-3.5 text-amber-500" />;
      case 'HAZMAT':
        return <AlertTriangle className="w-3.5 h-3.5 text-red-500" />;
      case 'MEDICAL':
        return <HeartPulse className="w-3.5 h-3.5 text-rose-500" />;
      case 'TRAFFIC':
        return <Car className="w-3.5 h-3.5 text-blue-500" />;
      case 'NATURAL_DISASTER':
        return <Waves className="w-3.5 h-3.5 text-cyan-500" />;
      default:
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'text-red-400 bg-red-950/80 border-red-900/60';
      case 'HIGH':
        return 'text-amber-400 bg-amber-950/80 border-amber-900/60';
      case 'MODERATE':
        return 'text-yellow-400 bg-yellow-950/80 border-yellow-900/60';
      default:
        return 'text-emerald-400 bg-emerald-950/80 border-emerald-900/60';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border-r border-slate-800/80 select-none">
      {/* Search & Top Action */}
      <div className="p-3.5 border-b border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white tracking-wide">INCIDENT QUEUE</h2>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {filtered.length} SHOWN
            </span>
          </div>
          <button
            onClick={onOpenIntake}
            className="text-xs text-red-400 hover:text-red-300 font-semibold cursor-pointer transition-colors"
          >
            + New Intake
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search address, ID, hazard..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70 transition-colors"
          />
        </div>

        {/* Filter Tabs (Interactive Segmented Control) */}
        <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setSeverityFilter('ALL')}
            className={`flex-1 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              severityFilter === 'ALL'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSeverityFilter('CRITICAL')}
            className={`flex-1 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              severityFilter === 'CRITICAL'
                ? 'bg-red-950/80 text-red-300 shadow-sm border border-red-900/50'
                : 'text-slate-400 hover:text-red-300'
            }`}
          >
            Critical
          </button>
          <button
            onClick={() => setSeverityFilter('HIGH')}
            className={`flex-1 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              severityFilter === 'HIGH'
                ? 'bg-amber-950/80 text-amber-300 shadow-sm border border-amber-900/50'
                : 'text-slate-400 hover:text-amber-300'
            }`}
          >
            High
          </button>
          <button
            onClick={() => setSeverityFilter('MODERATE')}
            className={`flex-1 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              severityFilter === 'MODERATE'
                ? 'bg-yellow-950/80 text-yellow-300 shadow-sm border border-yellow-900/50'
                : 'text-slate-400 hover:text-yellow-300'
            }`}
          >
            Mod
          </button>
        </div>
      </div>

      {/* Incidents List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-1.5">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            <p>No matching incidents found.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSeverityFilter('ALL');
              }}
              className="mt-3 text-red-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filtered.map((inc) => {
            const isSelected = selectedIncident?.id === inc.id;
            return (
              <div
                key={inc.id}
                onClick={() => onSelectIncident(inc)}
                className={`p-3 rounded-lg cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-slate-900/95 border-red-500/60 shadow-md shadow-red-950/30'
                    : 'bg-slate-900/40 border-slate-800/40 hover:bg-slate-900/70 hover:border-slate-700/60'
                }`}
              >
                {/* Header row with zero-pill metadata discipline */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-white tracking-wider">
                      {inc.id}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <div className="flex items-center gap-1 text-slate-300">
                      {getCategoryIcon(inc.category)}
                      <span>{inc.category}</span>
                    </div>
                  </div>
                  {/* Clean severity tag */}
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border ${getSeverityBadge(
                      inc.severity
                    )}`}
                  >
                    {inc.severity}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xs font-semibold text-slate-100 line-clamp-1 mb-1">
                  {inc.title}
                </h3>

                {/* Location snippet */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate mb-2">
                  <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                  <span className="truncate">{inc.location.address}</span>
                </div>

                {/* Footer metadata row */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1.5 border-t border-slate-800/50">
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span>Score: <strong className="text-white">{inc.triageScore}</strong></span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>Casualties: <strong className="text-amber-300">{inc.casualtyEstimate.injured + inc.casualtyEstimate.trapped}</strong></span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    <span className="text-[10px] font-mono">
                      {inc.status === 'RESOLVED' ? 'Resolved' : `${inc.assignedUnits.length} units`}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
