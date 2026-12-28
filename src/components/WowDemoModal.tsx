import React, { useState, useEffect } from 'react';
import { Incident } from '../types/emergency';
import tankerHazmatImg from '../assets/images/incident_tanker_hazmat_1792738445094.jpg';
import {
  X,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Truck,
  ArrowRight
} from 'lucide-react';

interface WowDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadIncident: (incidentId: string) => void;
}

interface StepItem {
  phase: string;
  title: string;
  badge: string;
  summary: string;
  evidence?: {
    text?: string;
    image?: string;
    tags?: string[];
    triageScore?: string;
    chemical?: string;
    perimeter?: string;
    casualties?: string;
    instructions?: string[];
    units?: string[];
  };
  metrics?: { label: string; value: string; color: string }[];
  highlight: string;
}

export const WowDemoModal: React.FC<WowDemoModalProps> = ({
  isOpen,
  onClose,
  onLoadIncident,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const steps: StepItem[] = [
    {
      phase: '00:05',
      title: 'Multimodal Ingestion: High-Stakes Emergency Inbound',
      badge: 'Step 1 of 5',
      summary:
        'A panicked 911 call and highway CCTV stream report an overturned industrial carrier on US-101 Northbound near Division St.',
      evidence: {
        text: '"A massive tanker flipped across all lanes! White fuel vapor is hissing out and pooling under two cars! People are trapped!"',
        image: tankerHazmatImg,
        tags: ['Acoustic Panic Analysis', 'Optical Placard Stream', 'GPS Sector 4B'],
      },
      highlight: 'Standard 911 dispatchers take 3-5 minutes just verifying chemical identity and hazards.',
    },
    {
      phase: '00:15',
      title: 'Gemini 3.8 Flash Multimodal Triage in 0.42 Seconds',
      badge: 'Step 2 of 5',
      summary:
        'Gemini instantly processes the scene image and acoustic cues, reading placard UN 1203 and evaluating flammable vapor hazards.',
      evidence: {
        triageScore: '96/100 · CODE RED',
        chemical: 'UN 1203 (Gasoline / Ethanol Blend · Class 3 Flammable Liquid)',
        perimeter: '600 Meters Exclusion Radius Calculated',
        casualties: '4 Injured · 2 Trapped (Immediate ALS)',
      },
      highlight: 'RescueAI achieves sub-second classification with zero manual lookup delay.',
    },
    {
      phase: '00:28',
      title: 'Immediate Life-Saving Guidance for Caller & Civilians',
      badge: 'Step 3 of 5',
      summary:
        'Before emergency units even roll out of the bay, RescueAI provides the operator with immediate life-safety caller scripts.',
      evidence: {
        instructions: [
          'Evacuate all motorists UPWIND and UPHILL at least 500 meters.',
          'Instruct trapped driver to remain calm and protect airway from volatile vapors.',
          'Kill vehicle engines; strictly prohibit cell phone flares or sparks.',
        ],
      },
      highlight: 'Automated reverse 911 geofence broadcast alerts 1,420 nearby motorists in seconds.',
    },
    {
      phase: '00:42',
      title: 'Intelligent Multi-Agency Resource Orchestration',
      badge: 'Step 4 of 5',
      summary:
        'RescueAI evaluates nearby fleet apparatus and automatically recommends the exact specialized response package.',
      evidence: {
        units: [
          'Hazmat Heavy 1 (Level A Suits, PID Analyzers)',
          'Engine 4 (Class B Fluorine-Free Foam Blanket)',
          'Ladder Tower 2 (eDRAULIC Non-Sparking Cutters)',
          'Medic 12 (ALS Trauma Airway Stabilization)',
        ],
      },
      highlight: 'Calculates optimal upwind staging corridor at 8th & Bryant to prevent unit contamination.',
    },
    {
      phase: '00:58',
      title: 'Critical Time Saved: 96% Reduction in Dispatch Latency',
      badge: 'Step 5 of 5',
      summary:
        'Comparing manual legacy dispatch vs. RescueAI Emergency Copilot in high-risk incidents.',
      evidence: {},
      metrics: [
        { label: 'Legacy 911 Intake & Triage', value: '8 – 12 Minutes', color: 'text-red-400' },
        { label: 'RescueAI Copilot Intake & Plan', value: '22 Seconds', color: 'text-emerald-400' },
        { label: 'Time Saved in Critical Golden Hour', value: '10.5 Minutes Saved', color: 'text-amber-400' },
        { label: 'Casualties Safeguarded', value: '4 Motorists', color: 'text-sky-400' },
      ],
      highlight: 'In explosive hazmat spills, saving 10 minutes prevents vapor cloud deflagration.',
    },
  ];

  // Reset to step 0 when opened
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Auto-play timer
  const totalSteps = steps.length;
  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => (prev < totalSteps - 1 ? prev + 1 : 0));
    }, 9000);
    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying, totalSteps]);

  if (!isOpen) return null;

  const current = steps[currentStep];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-xs">
              60s
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>The 60-Second "WOW" Walkthrough</span>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-900/50">
                  {current.badge}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                How Gemini Multimodal Triage cuts dispatch latency from 12 minutes to 22 seconds.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator Bar */}
        <div className="grid grid-cols-5 gap-1 px-6 pt-3 bg-slate-900/30">
          {steps.map((s, idx) => (
            <div
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className="cursor-pointer space-y-1 group"
            >
              <div
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentStep
                    ? 'bg-amber-400'
                    : idx < currentStep
                    ? 'bg-emerald-500'
                    : 'bg-slate-800 group-hover:bg-slate-700'
                }`}
              />
              <div className="text-[10px] font-mono text-slate-500 text-center truncate">
                {s.phase}
              </div>
            </div>
          ))}
        </div>

        {/* Main Step Canvas */}
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white tracking-tight">
              {current.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {current.summary}
            </p>
          </div>

          {/* Dynamic Evidence Visualizer per Step */}
          {currentStep === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="rounded-lg overflow-hidden border border-slate-800 h-44">
                <img
                  src={current.evidence?.image}
                  alt="Overturned tanker"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between text-xs space-y-2">
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800 italic text-slate-300 leading-relaxed">
                  {current.evidence?.text}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {current.evidence?.tags?.map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Triage Assessment</span>
                <div className="text-base font-bold text-red-400 font-mono">
                  {current.evidence?.triageScore}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Optical Placard Match</span>
                <div className="text-xs font-semibold text-white">
                  {current.evidence?.chemical}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Perimeter Isolation</span>
                <div className="text-xs font-bold text-amber-300 font-mono">
                  {current.evidence?.perimeter}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase">Casualty Vector</span>
                <div className="text-xs font-bold text-rose-400 font-mono">
                  {current.evidence?.casualties}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-900/40 space-y-2 text-xs">
              <div className="font-bold text-red-400 font-mono text-[11px] uppercase">
                Generated Operator Script:
              </div>
              <ul className="space-y-1.5 text-slate-200">
                {current.evidence?.instructions?.map((inst, i) => (
                  <li key={i} className="flex items-start gap-2 bg-slate-950/70 p-2 rounded border border-red-900/30">
                    <span className="font-mono text-red-400 font-bold">{i + 1}.</span>
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentStep === 3 && (
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-white font-mono text-[11px] uppercase">
                Automated Apparatus Dispatch:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {current.evidence?.units?.map((u, i) => (
                  <div
                    key={i}
                    className="p-2 rounded bg-slate-950 border border-slate-800 font-mono text-sky-300 text-xs flex items-center gap-2"
                  >
                    <Truck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{u}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              {current.metrics?.map((m, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-xs"
                >
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">{m.label}</span>
                  <div className={`text-base font-extrabold font-mono ${m.color}`}>
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Key Value Takeaway banner */}
          <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-900/40 text-xs text-amber-200 flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{current.highlight}</span>
          </div>
        </div>

        {/* Modal Navigation Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 text-slate-400 hover:text-white rounded bg-slate-800 cursor-pointer"
              title={isPlaying ? 'Pause Auto-Play' : 'Start Auto-Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <span className="text-[11px] font-mono text-slate-400">
              {isPlaying ? 'Auto-playing 60s scenario' : 'Paused'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentStep((p) => Math.max(p - 1, 0))}
              disabled={currentStep === 0}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              Back
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep((p) => Math.min(p + 1, steps.length - 1))}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  onLoadIncident('INC-8902');
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg cursor-pointer"
              >
                <span>Inspect in Live Command Room</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
