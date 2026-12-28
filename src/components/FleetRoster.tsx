import React, { useState } from 'react';
import { ResponderUnit, Incident } from '../types/emergency';
import {
  Truck,
  Plane,
  Crosshair,
  Shield,
  Activity,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Users,
  Search,
} from 'lucide-react';

interface FleetRosterProps {
  units: ResponderUnit[];
  incidents: Incident[];
  onSelectIncident: (incident: Incident) => void;
}

export const FleetRoster: React.FC<FleetRosterProps> = ({
  units,
  incidents,
  onSelectIncident,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const filteredUnits = units.filter((u) => {
    const matchesFilter = filterType === 'ALL' || u.status === filterType;
    const matchesSearch =
      u.callsign.toLowerCase().includes(search.toLowerCase()) ||
      u.station.toLowerCase().includes(search.toLowerCase()) ||
      u.type.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: ResponderUnit['status']) => {
    switch (status) {
      case 'AVAILABLE':
        return 'text-emerald-400 bg-emerald-950/80 border-emerald-900/60';
      case 'DISPATCHED':
        return 'text-amber-400 bg-amber-950/80 border-amber-900/60';
      case 'EN_ROUTE':
        return 'text-blue-400 bg-blue-950/80 border-blue-900/60';
      case 'ON_SCENE':
        return 'text-purple-400 bg-purple-950/80 border-purple-900/60';
      default:
        return 'text-slate-400 bg-slate-900 border-slate-800';
    }
  };

  const getUnitIcon = (type: ResponderUnit['type']) => {
    switch (type) {
      case 'AIR_AMBULANCE':
        return <Plane className="w-4 h-4 text-sky-400" />;
      case 'DRONE':
        return <Crosshair className="w-4 h-4 text-indigo-400" />;
      case 'POLICE_PATROL':
        return <Shield className="w-4 h-4 text-blue-400" />;
      default:
        return <Truck className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950">
      {/* Roster Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Emergency Apparatus & Responder Fleet
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time telemetry, crew allocation, and assigned emergency response units.
          </p>
        </div>

        {/* Filter & Search */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter units..."
              className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/80"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs">
            {['ALL', 'AVAILABLE', 'DISPATCHED'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterType(st)}
                className={`px-3 py-1 rounded font-medium transition-colors cursor-pointer ${
                  filterType === st
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Fleet Cards Grid */}
      {filteredUnits.length === 0 ? (
        <div className="p-12 text-center border border-slate-800 rounded-xl bg-slate-900/40 text-slate-400 text-xs space-y-3">
          <p>No responder units match your current filter.</p>
          <button
            onClick={() => {
              setSearch('');
              setFilterType('ALL');
            }}
            className="text-red-400 hover:text-red-300 font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUnits.map((unit) => {
          const assignedIncident = incidents.find(
            (inc) =>
              inc.id === unit.currentIncidentId ||
              inc.assignedUnits.some((assigned) =>
                assigned.toLowerCase().includes(unit.callsign.toLowerCase())
              )
          );

          return (
            <div
              key={unit.id}
              className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700/80 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-700">
                      {getUnitIcon(unit.type)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white font-mono">{unit.callsign}</h3>
                      <span className="text-[11px] text-slate-400">{unit.type.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(
                      unit.status
                    )}`}
                  >
                    {unit.status}
                  </span>
                </div>

                {/* Station & Location */}
                <div className="text-xs text-slate-400 space-y-1 pt-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{unit.station}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="font-mono tabular-nums">{unit.crewCount} Personnel Onboard</span>
                  </div>
                </div>

                {/* Equipment Loadout */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-slate-500">Equipment Loadout</span>
                  <div className="flex flex-wrap gap-1">
                    {unit.equipment.map((eq, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 font-mono"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Assigned incident banner if active */}
              {assignedIncident ? (
                <div
                  onClick={() => onSelectIncident(assignedIncident)}
                  className="mt-3 p-2.5 rounded-lg bg-red-950/40 border border-red-900/50 cursor-pointer hover:bg-red-950/70 transition-colors"
                >
                  <div className="text-[10px] text-red-400 font-mono font-bold uppercase">
                    Assigned Active Emergency:
                  </div>
                  <div className="text-xs text-white font-semibold line-clamp-1">
                    {assignedIncident.title}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono pt-0.5">
                    Click to inspect in Command Room →
                  </div>
                </div>
              ) : (
                <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[11px] font-mono text-emerald-400">Ready for instant dispatch</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {unit.lat.toFixed(3)}N, {Math.abs(unit.lng).toFixed(3)}W
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
