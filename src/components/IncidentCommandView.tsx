import React, { useState, useEffect } from 'react';
import { Incident, ResponderUnit, ResponsePlanStep } from '../types/emergency';
import { speakText, stopSpeaking } from '../utils/speech';
import {
  ShieldAlert,
  Flame,
  AlertTriangle,
  HeartPulse,
  Car,
  Waves,
  MapPin,
  Volume2,
  VolumeX,
  Radio,
  Send,
  CheckCircle2,
  Circle,
  Plus,
  Clock,
  User,
  Phone,
  Truck,
  Sparkles,
  Maximize2,
  Share2,
  Layers,
  ArrowRight
} from 'lucide-react';

interface IncidentCommandViewProps {
  incident: Incident;
  units: ResponderUnit[];
  onUpdateIncident: (updated: Incident) => void;
  onDispatchUnit: (incidentId: string, unitCallsign: string) => void;
  onCenterMap: () => void;
}

export const IncidentCommandView: React.FC<IncidentCommandViewProps> = ({
  incident,
  units,
  onUpdateIncident,
  onDispatchUnit,
  onCenterMap,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [newLogText, setNewLogText] = useState('');
  const [newStepQuery, setNewStepQuery] = useState('');
  const [isGeneratingStep, setIsGeneratingStep] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const broadcastSent = Boolean(incident.broadcastAlertSent);

  // Stop narration when switching incidents or unmounting
  useEffect(() => {
    stopSpeaking();
    setIsPlayingAudio(false);
    setStepError(null);
    return () => {
      stopSpeaking();
    };
  }, [incident.id]);

  // Allow Escape key to close the fullscreen photo inspection modal
  useEffect(() => {
    if (!imageModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImageModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imageModalOpen]);

  // Toggle step completion
  const handleToggleStep = (stepId: string) => {
    const updatedSteps = incident.responsePlanSteps.map((s) =>
      s.id === stepId ? { ...s, completed: !s.completed } : s
    );

    const completedStep = incident.responsePlanSteps.find((s) => s.id === stepId);
    const newTimeline = [...incident.timeline];
    if (completedStep && !completedStep.completed) {
      newTimeline.unshift({
        id: `log-${Date.now()}`,
        time: 'Just now',
        type: 'UPDATE',
        text: `Task marked complete: "${completedStep.title}"`,
        actor: 'Incident Commander',
      });
    }

    onUpdateIncident({
      ...incident,
      responsePlanSteps: updatedSteps,
      timeline: newTimeline,
    });
  };

  // Add manual log note
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogText.trim()) return;

    const newEvent = {
      id: `log-${Date.now()}`,
      time: 'Just now',
      type: 'UPDATE' as const,
      text: newLogText.trim(),
      actor: 'Command Post Log',
    };

    onUpdateIncident({
      ...incident,
      timeline: [newEvent, ...incident.timeline],
    });
    setNewLogText('');
  };

  // Text to speech for immediate caller instructions
  const handleToggleSpeech = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      const guidanceScript = incident.immediateCivilianInstructions.join('. ');
      setIsPlayingAudio(true);
      speakText(guidanceScript, () => {
        setIsPlayingAudio(false);
      });
    }
  };

  // Trigger automated community alert broadcast simulation
  const handleBroadcastAlert = () => {
    const newEvent = {
      id: `bc-${Date.now()}`,
      time: 'Just now',
      type: 'CIVILIAN_ALERT' as const,
      text: `EMERGENCY ALERT BROADCAST SENT: Sector ${incident.location.zone || '4B'} geofence warned. Exclusion radius: ${incident.dispatchRecommendation.perimeterRadiusMeters}m.`,
      actor: 'Emergency Broadcast Service',
    };

    onUpdateIncident({
      ...incident,
      broadcastAlertSent: true,
      timeline: [newEvent, ...incident.timeline],
    });
  };

  // Dynamic AI tactical step generation
  const handleGenerateStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepQuery.trim()) return;

    setIsGeneratingStep(true);
    setStepError(null);
    try {
      const res = await fetch('/api/generate-plan-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidentTitle: incident.title,
          category: incident.category,
          currentSteps: incident.responsePlanSteps,
          query: newStepQuery.trim(),
        }),
      });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const rawStep = await res.json();
      const newStep: ResponsePlanStep = {
        id: rawStep.id || `step-${Date.now()}`,
        phase: rawStep.phase || 'PHASE 3: MITIGATION',
        title: rawStep.title || newStepQuery.trim(),
        description: rawStep.description || 'Execute assigned secondary containment protocol.',
        urgency:
          rawStep.urgency === 'IMMEDIATE' ||
          rawStep.urgency === 'PRIORITY' ||
          rawStep.urgency === 'SECONDARY'
            ? rawStep.urgency
            : 'PRIORITY',
        completed: false,
      };
      onUpdateIncident({
        ...incident,
        responsePlanSteps: [...incident.responsePlanSteps, newStep],
        timeline: [
          {
            id: `step-${Date.now()}`,
            time: 'Just now',
            type: 'UPDATE',
            text: `AI Copilot generated tactical step: "${newStep.title}"`,
            actor: 'RescueAI Copilot',
          },
          ...incident.timeline,
        ],
      });
      setNewStepQuery('');
    } catch (err) {
      console.error(err);
      setStepError('Could not generate tactical step right now. Please try again.');
    } finally {
      setIsGeneratingStep(false);
    }
  };

  // Status progression
  const handleStatusChange = (newStatus: Incident['status']) => {
    onUpdateIncident({
      ...incident,
      status: newStatus,
      timeline: [
        {
          id: `status-${Date.now()}`,
          time: 'Just now',
          type: 'UPDATE',
          text: `Incident status updated to: ${newStatus}`,
          actor: 'Battalion Chief',
        },
        ...incident.timeline,
      ],
    });
  };

  const availableUnits = units.filter(
    (u) => !incident.assignedUnits.some((assigned) => assigned.toLowerCase().includes(u.callsign.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-y-auto divide-y divide-slate-800/80">
      {/* 1. Tactical Command Header */}
      <div className="p-4 bg-slate-900/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-bold text-white text-sm tracking-wide">
                {incident.id}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-medium text-slate-300">{incident.category}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono text-slate-400">{incident.location.zone || 'Sector 4B'}</span>
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-snug">
              {incident.title}
            </h1>
          </div>

          {/* Severity dial and status controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Triage Score Meter */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-right">
                <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Triage Score</div>
                <div className="font-mono font-extrabold text-white text-base leading-none tabular-nums">
                  {incident.triageScore}<span className="text-slate-500 text-xs font-normal">/100</span>
                </div>
              </div>
              <div
                className={`w-3 h-8 rounded-sm ${
                  incident.severity === 'CRITICAL'
                    ? 'bg-red-500 shadow-sm shadow-red-500/50'
                    : incident.severity === 'HIGH'
                    ? 'bg-amber-500'
                    : 'bg-yellow-500'
                }`}
              />
            </div>

            {/* Status Selector */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-medium">
              {(['ACTIVE', 'DISPATCHED', 'ON_SCENE', 'CONTAINED', 'RESOLVED'] as const).map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                      incident.status === status
                        ? 'bg-slate-800 text-white font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {status.replace('_', ' ')}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Location & Quick Action Bar */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span className="text-slate-200 font-medium truncate">{incident.location.address}</span>
            {incident.location.landmark && (
              <span className="text-slate-500 text-[11px] truncate">({incident.location.landmark})</span>
            )}
          </div>
          <button
            onClick={onCenterMap}
            className="text-xs text-sky-400 hover:text-sky-300 font-medium cursor-pointer shrink-0 ml-3"
          >
            Locate on GIS Radar →
          </button>
        </div>
      </div>

      {/* 2. Main Intelligence Grid (2-Column split) */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Multimodal evidence, Caller Guidance & Rationale (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Multimodal Scene Evidence Photo & Transcription */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>MULTIMODAL INTELLIGENCE INGESTION</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                INPUT: {incident.rawInputType}
              </span>
            </div>

            {incident.imageUrl && (
              <div className="relative rounded-lg overflow-hidden border border-slate-800 group">
                <img
                  src={incident.imageUrl}
                  alt={incident.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-48 object-cover object-center cursor-pointer transition-transform duration-300 group-hover:scale-102"
                  onClick={() => setImageModalOpen(true)}
                />
                <button
                  onClick={() => setImageModalOpen(true)}
                  className="absolute bottom-2 right-2 bg-slate-900/90 text-white text-xs px-2.5 py-1 rounded flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer border border-slate-700"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Inspect Scene Vision</span>
                </button>
              </div>
            )}

            {/* Caller Transcript & Audio Analysis */}
            {incident.callerInfo?.transcript && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs">
                <div className="flex items-center justify-between text-slate-400 mb-1.5 font-mono text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-red-400" />
                    <span>Caller Voice Dispatch ({incident.callerInfo.name || 'Anonymous'})</span>
                  </div>
                  <span className="text-amber-400 font-bold">
                    PANIC: {incident.callerInfo.sentiment || 'HIGH'}
                  </span>
                </div>
                <p className="text-slate-200 italic leading-relaxed">
                  "{incident.callerInfo.transcript}"
                </p>
              </div>
            )}

            {/* AI Rationale & Placard Details */}
            {incident.aiRationale && (
              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3 rounded-lg border border-slate-800/60">
                <div className="font-semibold text-slate-200 mb-1 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                  <span>Gemini Triage Rationale</span>
                </div>
                <p className="text-slate-400">{incident.aiRationale}</p>
              </div>
            )}
          </div>

          {/* Detected Hazards & Casualty Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Hazards Card */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>Identified Hazards</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {incident.hazardsDetected.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-500 font-bold shrink-0">·</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Casualty Breakdown */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
                <span>Casualty Assessment</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-mono">Injured</span>
                  <span className="font-mono text-base font-bold text-amber-300 tabular-nums">
                    {incident.casualtyEstimate.injured}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-mono">Trapped</span>
                  <span className="font-mono text-base font-bold text-red-400 tabular-nums">
                    {incident.casualtyEstimate.trapped}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-mono">Critical (ALS)</span>
                  <span className="font-mono text-base font-bold text-rose-400 tabular-nums">
                    {incident.casualtyEstimate.critical}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-mono">Perimeter</span>
                  <span className="font-mono text-base font-bold text-white tabular-nums">
                    {incident.dispatchRecommendation.perimeterRadiusMeters}m
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Immediate Civilian Guidance Script */}
          <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                <ShieldAlert className="w-4 h-4" />
                <span>IMMEDIATE CALLER LIFE-SAFETY SCRIPT</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleSpeech}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  {isPlayingAudio ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-red-400" />
                      <span>Read Script Aloud</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleBroadcastAlert}
                  disabled={broadcastSent}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                    broadcastSent
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60 cursor-default'
                      : 'bg-amber-600 hover:bg-amber-500 text-white'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{broadcastSent ? 'Geofence Alert Broadcast' : 'Broadcast 911 SMS'}</span>
                </button>
              </div>
            </div>

            <ol className="space-y-2 text-xs text-slate-200">
              {incident.immediateCivilianInstructions.map((inst, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-red-900/30">
                  <span className="font-mono font-bold text-red-400 shrink-0">{idx + 1}.</span>
                  <span className="leading-relaxed">{inst}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Column: Step-by-Step Response Plan & Unit Dispatch (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Step-by-Step Response Plan Checklist */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>TACTICAL RESPONSE PLAN</span>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {incident.responsePlanSteps.filter((s) => s.completed).length}/
                {incident.responsePlanSteps.length} COMPLETE
              </span>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {incident.responsePlanSteps.map((step) => (
                <div
                  key={step.id}
                  onClick={() => handleToggleStep(step.id)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                    step.completed
                      ? 'bg-slate-950/40 border-slate-800/50 opacity-60'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {step.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span className="text-slate-500 uppercase">{step.phase}</span>
                        <span
                          className={`font-bold ${
                            step.urgency === 'IMMEDIATE'
                              ? 'text-red-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {step.urgency}
                        </span>
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          step.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-100'
                        }`}
                      >
                        {step.title}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {step.description}
                      </p>
                      {step.assignedUnit && (
                        <div className="text-[10px] font-mono text-sky-400 pt-1">
                          Assigned: {step.assignedUnit}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Tactical Step Expansion Generator */}
            <form onSubmit={handleGenerateStep} className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newStepQuery}
                  onChange={(e) => {
                    setNewStepQuery(e.target.value);
                    if (stepError) setStepError(null);
                  }}
                  placeholder="Ask AI for specialized tactical sub-step..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70"
                />
                <button
                  type="submit"
                  disabled={isGeneratingStep || !newStepQuery.trim()}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-50 transition-colors"
                >
                  {isGeneratingStep ? 'Generating...' : '+ Add'}
                </button>
              </div>
              {stepError && (
                <p className="text-[11px] text-red-400">{stepError}</p>
              )}
            </form>
          </div>

          {/* Unit Fleet Dispatch Drawer */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-400" />
                <span>UNIT DISPATCH & FLEET</span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {incident.assignedUnits.length} Assigned
              </span>
            </div>

            {/* Currently Assigned */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">Assigned Apparatus</div>
              <div className="flex flex-wrap gap-1.5">
                {incident.assignedUnits.map((callsign, idx) => (
                  <span
                    key={idx}
                    className="font-mono text-xs px-2.5 py-1 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60 font-semibold"
                  >
                    {callsign}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Available Dispatch */}
            {availableUnits.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800/60">
                <div className="text-[10px] font-mono uppercase text-slate-400">Available to Dispatch</div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {availableUnits.slice(0, 3).map((unit) => (
                    <div
                      key={unit.id}
                      className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white font-mono">{unit.callsign}</div>
                        <div className="text-[10px] text-slate-400">{unit.station}</div>
                      </div>
                      <button
                        onClick={() => onDispatchUnit(incident.id, unit.callsign)}
                        className="px-2.5 py-1 bg-red-600/90 hover:bg-red-500 text-white rounded text-[11px] font-semibold cursor-pointer transition-colors"
                      >
                        Dispatch
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Incident Timeline & Field Logs */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>INCIDENT TIMELINE</span>
              </div>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto font-mono text-[11px]">
              {incident.timeline.map((item) => (
                <div key={item.id} className="flex items-start gap-2 text-slate-300">
                  <span className="text-slate-500 shrink-0 tabular-nums">{item.time}</span>
                  <span className="text-slate-600">·</span>
                  <div className="flex-1">
                    <span className="text-slate-400">[{item.actor}]</span> {item.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Add manual log */}
            <form onSubmit={handleAddLog} className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
              <input
                type="text"
                value={newLogText}
                onChange={(e) => setNewLogText(e.target.value)}
                placeholder="Add command log entry..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/70"
              />
              <button
                type="submit"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Fullscreen Photo Modal */}
      {imageModalOpen && incident.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setImageModalOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 p-2 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={incident.imageUrl}
              alt={incident.title}
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
            <div className="p-3 text-xs text-slate-300 flex items-center justify-between">
              <div>
                <span className="font-bold text-white">{incident.title}</span>
                <span className="text-slate-500 block font-mono text-[11px]">
                  Optical Placard & Vapor Inspection View
                </span>
              </div>
              <button
                onClick={() => setImageModalOpen(false)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
