import React, { useState, useMemo } from 'react';
import { Incident, ResponderUnit } from './types/emergency';
import { INITIAL_INCIDENTS, INITIAL_UNITS } from './data/mockData';
import { Header, type AppTab } from './components/Header';
import { TacticalMap } from './components/TacticalMap';
import { IncidentQueue } from './components/IncidentQueue';
import { IncidentCommandView } from './components/IncidentCommandView';
import { FleetRoster } from './components/FleetRoster';
import { IncidentIntakeModal } from './components/IncidentIntakeModal';
import { WowDemoModal } from './components/WowDemoModal';
import { Maximize2 } from 'lucide-react';

export default function App() {
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [units, setUnits] = useState<ResponderUnit[]>(INITIAL_UNITS);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(INITIAL_INCIDENTS[0].id);
  const [currentTab, setCurrentTab] = useState<AppTab>('map');
  const [isIntakeOpen, setIsIntakeOpen] = useState<boolean>(false);
  const [isWowDemoOpen, setIsWowDemoOpen] = useState<boolean>(false);
  const [mapExpanded, setMapExpanded] = useState<boolean>(false);
  const [focusTrigger, setFocusTrigger] = useState<number>(0);

  // Single source of truth for the selected incident
  const selectedIncident = useMemo(
    () => incidents.find((inc) => inc.id === selectedIncidentId) ?? incidents[0],
    [incidents, selectedIncidentId]
  );

  // Update existing incident
  const handleUpdateIncident = (updated: Incident) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === updated.id ? updated : inc)));
  };

  // Dispatch a specific unit to the selected incident
  const handleDispatchUnit = (incidentId: string, unitCallsign: string) => {
    const normalizedCallsign = unitCallsign.toLowerCase();

    setUnits((prev) =>
      prev.map((u) =>
        u.callsign.toLowerCase() === normalizedCallsign
          ? { ...u, status: 'DISPATCHED', currentIncidentId: incidentId }
          : u
      )
    );

    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const exists = inc.assignedUnits.some((a) =>
          a.toLowerCase().includes(normalizedCallsign)
        );
        if (exists) return inc;
        return {
          ...inc,
          assignedUnits: [...inc.assignedUnits, unitCallsign],
          timeline: [
            {
              id: `disp-${Date.now()}`,
              time: 'Just now',
              type: 'DISPATCH' as const,
              text: `Manual Command Dispatch: ${unitCallsign} assigned and en route.`,
              actor: 'Dispatch Officer',
            },
            ...inc.timeline,
          ],
        };
      })
    );
  };

  // Handle new incident created via Gemini intake
  const handleIncidentCreated = (newIncident: Incident) => {
    setIncidents((prev) => [newIncident, ...prev]);
    setSelectedIncidentId(newIncident.id);
    setCurrentTab('map');
    setMapExpanded(false);
    setFocusTrigger((n) => n + 1);
  };

  // Jump to specific incident from wow demo or fleet
  const handleSelectIncidentById = (id: string) => {
    const found = incidents.find((inc) => inc.id === id);
    if (found) {
      setSelectedIncidentId(found.id);
      setCurrentTab('map');
      setMapExpanded(false);
      setFocusTrigger((n) => n + 1);
    }
  };

  const handleSelectIncident = (inc: Incident) => {
    setSelectedIncidentId(inc.id);
    setFocusTrigger((n) => n + 1);
  };

  const activeIncidentsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenIntake={() => setIsIntakeOpen(true)}
        onOpenWowDemo={() => setIsWowDemoOpen(true)}
        activeIncidentsCount={activeIncidentsCount}
      />

      {/* Main Workspace Viewport */}
      <main className="flex-1 overflow-hidden relative flex">
        {currentTab === 'map' && (
          <div className="flex-1 flex flex-col lg:flex-row h-full w-full overflow-hidden">
            {/* Left Column: Active Incidents Queue */}
            <div className="hidden md:block w-80 shrink-0 h-full border-r border-slate-800">
              <IncidentQueue
                incidents={incidents}
                selectedIncident={selectedIncident}
                onSelectIncident={handleSelectIncident}
                onOpenIntake={() => setIsIntakeOpen(true)}
              />
            </div>

            {/* Middle/Center: Tactical Map Viewport */}
            <div
              className={`flex flex-col p-2.5 transition-all duration-300 ${
                mapExpanded
                  ? 'flex-1 h-full'
                  : 'h-[42%] shrink-0 lg:h-full lg:w-[46%] xl:w-[45%]'
              }`}
            >
              <div className="flex-1 relative rounded-xl overflow-hidden border border-slate-800">
                <TacticalMap
                  incidents={incidents}
                  units={units}
                  selectedIncident={selectedIncident}
                  onSelectIncident={handleSelectIncident}
                  focusTrigger={focusTrigger}
                />

                {/* Map expand toggle */}
                <button
                  onClick={() => setMapExpanded((prev) => !prev)}
                  className="absolute bottom-3 right-3 z-30 p-2 bg-slate-900/90 text-slate-300 hover:text-white rounded-lg border border-slate-800 hover:bg-slate-800 cursor-pointer text-xs flex items-center gap-1.5 whitespace-nowrap"
                  title={mapExpanded ? 'Restore Split View' : 'Expand Tactical Map'}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{mapExpanded ? 'Split View' : 'Full Map'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Detailed Incident Command Room */}
            {!mapExpanded && selectedIncident && (
              <div className="flex-1 min-h-0 h-full overflow-hidden border-t lg:border-t-0 lg:border-l border-slate-800">
                <IncidentCommandView
                  incident={selectedIncident}
                  units={units}
                  onUpdateIncident={handleUpdateIncident}
                  onDispatchUnit={handleDispatchUnit}
                  onCenterMap={() => setFocusTrigger((n) => n + 1)}
                />
              </div>
            )}
          </div>
        )}

        {currentTab === 'incidents' && (
          <div className="flex-1 flex flex-col lg:flex-row h-full w-full overflow-hidden">
            <div className="w-full h-[38%] lg:h-full lg:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 overflow-hidden">
              <IncidentQueue
                incidents={incidents}
                selectedIncident={selectedIncident}
                onSelectIncident={handleSelectIncident}
                onOpenIntake={() => setIsIntakeOpen(true)}
              />
            </div>
            {selectedIncident && (
              <div className="flex-1 min-h-0 h-full overflow-hidden">
                <IncidentCommandView
                  incident={selectedIncident}
                  units={units}
                  onUpdateIncident={handleUpdateIncident}
                  onDispatchUnit={handleDispatchUnit}
                  onCenterMap={() => {
                    setCurrentTab('map');
                    setMapExpanded(false);
                    setFocusTrigger((n) => n + 1);
                  }}
                />
              </div>
            )}
          </div>
        )}

        {currentTab === 'fleet' && (
          <FleetRoster
            units={units}
            incidents={incidents}
            onSelectIncident={(inc) => {
              setSelectedIncidentId(inc.id);
              setCurrentTab('map');
              setMapExpanded(false);
              setFocusTrigger((n) => n + 1);
            }}
          />
        )}
      </main>

      {/* Multimodal Incident Intake Modal */}
      <IncidentIntakeModal
        isOpen={isIntakeOpen}
        onClose={() => setIsIntakeOpen(false)}
        onIncidentCreated={handleIncidentCreated}
      />

      {/* 60-Second WOW Demo Walkthrough Modal */}
      <WowDemoModal
        isOpen={isWowDemoOpen}
        onClose={() => setIsWowDemoOpen(false)}
        onLoadIncident={handleSelectIncidentById}
      />
    </div>
  );
}
