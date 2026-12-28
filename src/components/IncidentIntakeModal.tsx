import React, { useState, useRef, useEffect } from 'react';
import { Incident } from '../types/emergency';
import { DEMO_SCENARIOS } from '../data/mockData';
import { createSpeechRecognizer } from '../utils/speech';
import {
  X,
  Mic,
  MicOff,
  Image,
  Upload,
  Sparkles,
  FileText,
  AlertTriangle,
  Flame,
  Radio,
  CheckCircle2,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

interface IncidentIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIncidentCreated: (newIncident: Incident) => void;
}

export const IncidentIntakeModal: React.FC<IncidentIntakeModalProps> = ({
  isOpen,
  onClose,
  onIncidentCreated,
}) => {
  const [activeTab, setActiveTab] = useState<'TEXT' | 'VOICE' | 'PHOTO' | 'PRESETS'>('TEXT');
  const [reportText, setReportText] = useState('');
  const [audioTranscript, setAudioTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognizerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stepTimersRef = useRef<number[]>([]);

  const clearStepTimers = () => {
    stepTimersRef.current.forEach((id) => window.clearTimeout(id));
    stepTimersRef.current = [];
  };

  const stopRecognizer = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
      recognizerRef.current = null;
    }
    setIsRecording(false);
  };

  const resetForm = () => {
    setActiveTab('TEXT');
    setReportText('');
    setAudioTranscript('');
    setSelectedImage(null);
    setImageMime('image/jpeg');
    setErrorMsg(null);
    setAnalysisStep('');
    stopRecognizer();
    clearStepTimers();
  };

  useEffect(() => {
    if (!isOpen) {
      stopRecognizer();
      clearStepTimers();
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isAnalyzing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isAnalyzing, onClose]);

  useEffect(() => {
    return () => {
      stopRecognizer();
      clearStepTimers();
    };
  }, []);

  if (!isOpen) return null;

  // Toggle live mic capture
  const handleToggleRecord = () => {
    if (isRecording) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsRecording(false);
    } else {
      setErrorMsg(null);
      const recognizer = createSpeechRecognizer(
        (transcript) => {
          setAudioTranscript(transcript);
        },
        (err) => {
          console.warn('Speech err', err);
          setErrorMsg('Microphone access unavailable or quiet. You can type or use sample audio.');
          setIsRecording(false);
        }
      );

      if (!recognizer) {
        setErrorMsg('Web Speech API not supported in this browser. Please type or load a scenario.');
        return;
      }

      recognizerRef.current = recognizer;
      try {
        recognizer.start();
        setIsRecording(true);
      } catch (e) {
        console.warn(e);
        setIsRecording(false);
      }
    }
  };

  // Image file select with type & size validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, WebP, or GIF image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image file is too large. Please choose a photo under 10 MB.');
      return;
    }

    setErrorMsg(null);
    setImageMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
    };
    reader.onerror = () => {
      setErrorMsg('Could not read the selected image file. Please try another photo.');
    };
    reader.readAsDataURL(file);
  };

  // Load a demo scenario preset
  const handleLoadScenario = (scenario: (typeof DEMO_SCENARIOS)[0]) => {
    setReportText(scenario.sampleText);
    setAudioTranscript(scenario.sampleAudioTranscript);
    setSelectedImage(scenario.imagePath);
    setImageMime('image/jpeg');
    setActiveTab('TEXT');
  };

  // Submit triage to Gemini endpoint
  const handleSubmitTriage = async () => {
    if (!reportText.trim() && !audioTranscript.trim() && !selectedImage) {
      setErrorMsg('Please enter a description, record speech, or attach an image.');
      return;
    }

    stopRecognizer();
    clearStepTimers();
    setIsAnalyzing(true);
    setErrorMsg(null);
    setAnalysisStep('Ingesting multimodal telemetry stream...');
    const startedAt = Date.now();

    try {
      stepTimersRef.current.push(
        window.setTimeout(() => {
          setAnalysisStep('Gemini 3.8 Flash analyzing optical placards & entity semantics...');
        }, 350),
        window.setTimeout(() => {
          setAnalysisStep('Synthesizing life-safety response plan & staging zones...');
        }, 700)
      );

      let imagePayload: string | null = selectedImage;
      let imageMimePayload = imageMime;
      if (selectedImage && !selectedImage.startsWith('data:')) {
        try {
          const imgRes = await fetch(selectedImage);
          const blob = await imgRes.blob();
          imageMimePayload = blob.type || imageMime;
          imagePayload = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch {
          imagePayload = null;
        }
      }

      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: reportText.trim(),
          transcript: audioTranscript.trim(),
          imageBase64: imagePayload,
          imageMimeType: imageMimePayload,
        }),
      });

      if (!response.ok) {
        let serverError = `Server returned ${response.status}`;
        try {
          const errBody = await response.json();
          if (errBody?.error) serverError = errBody.error;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(serverError);
      }

      const triageResult = await response.json();
      const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2);
      const modalityCount =
        (reportText.trim() ? 1 : 0) +
        (audioTranscript.trim() ? 1 : 0) +
        (selectedImage ? 1 : 0);
      const rawInputType: Incident['rawInputType'] =
        modalityCount > 1
          ? 'MULTIMODAL'
          : selectedImage
          ? 'PHOTO'
          : audioTranscript.trim()
          ? 'VOICE'
          : 'TEXT';

      // Construct complete Incident object
      const newInc: Incident = {
        id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
        title: triageResult.title || 'Emergency Incident',
        category: triageResult.category || 'TRAFFIC',
        severity: triageResult.severity || 'HIGH',
        triageScore: triageResult.triageScore || 80,
        summary: triageResult.summary || reportText.slice(0, 140),
        location: {
          address: triageResult.extractedLocation?.address || 'Metro Incident Zone, SF',
          landmark: triageResult.extractedLocation?.landmark || 'Reported Scene',
          lat: triageResult.extractedLocation?.lat || 37.765,
          lng: triageResult.extractedLocation?.lng || -122.420,
          zone: triageResult.extractedLocation?.zone || 'Sector 4B',
        },
        callerInfo: {
          name: '911 Emergency Caller',
          phone: '(415) 555-0100',
          transcript: audioTranscript || reportText,
          sentiment: triageResult.callSentiment?.panicLevel || 'HIGH',
        },
        reportedAt: new Date().toISOString(),
        status: 'DISPATCHED',
        hazardsDetected: triageResult.hazardsDetected || ['Unknown active hazard'],
        casualtyEstimate: triageResult.casualtyEstimate || {
          injured: 1,
          trapped: 0,
          deceased: 0,
          critical: 1,
        },
        immediateCivilianInstructions: triageResult.immediateCivilianInstructions || [
          'Evacuate immediately to safe upwind distance.',
          'Keep lines clear for emergency response.',
        ],
        dispatchRecommendation: triageResult.dispatchRecommendation || {
          recommendedUnits: ['Engine 4', 'Medic 12 (ALS)'],
          estimatedResponseMinutes: 4,
          stagingArea: 'Staging Hub',
          perimeterRadiusMeters: 300,
        },
        responsePlanSteps: triageResult.responsePlanSteps || [],
        assignedUnits: triageResult.dispatchRecommendation?.recommendedUnits?.slice(0, 2) || ['Engine 4'],
        timeline: [
          {
            id: `ev-new-1`,
            time: 'Just now',
            type: 'INTAKE',
            text: 'Incident reported via RescueAI Multimodal Intake.',
            actor: 'System CAD',
          },
          {
            id: `ev-new-2`,
            time: 'Just now',
            type: 'TRIAGE',
            text: `RescueAI Triage: Classified ${triageResult.severity} (${triageResult.triageScore}/100). Response plan generated in ${elapsedSeconds}s.`,
            actor: 'RescueAI Copilot',
          },
        ],
        broadcastAlertSent: false,
        imageUrl: selectedImage || undefined,
        rawInputType,
        aiRationale: triageResult.aiRationale,
      };

      onIncidentCreated(newInc);
      resetForm();
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`Triage analysis failed: ${err?.message || 'Unexpected error'}. Please try again.`);
    } finally {
      clearStepTimers();
      setIsAnalyzing(false);
      setAnalysisStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600/90 flex items-center justify-center text-white">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Report Emergency Incident
              </h2>
              <p className="text-xs text-slate-400">
                Instant Multimodal Ingestion via Gemini 3.8 Flash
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

        {/* Modal Modality Tabs */}
        <div className="flex items-center border-b border-slate-800 bg-slate-900/30 px-6 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('TEXT')}
            className={`py-3 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'TEXT'
                ? 'border-red-500 text-white font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Text Dispatch</span>
          </button>
          <button
            onClick={() => setActiveTab('VOICE')}
            className={`py-3 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'VOICE'
                ? 'border-red-500 text-white font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice / 911 Audio</span>
          </button>
          <button
            onClick={() => setActiveTab('PHOTO')}
            className={`py-3 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'PHOTO'
                ? 'border-red-500 text-white font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            <span>Photo / Drone Vision</span>
          </button>
          <button
            onClick={() => setActiveTab('PRESETS')}
            className={`py-3 px-3 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'PRESETS'
                ? 'border-red-500 text-amber-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-amber-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Preloaded Scenarios</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {errorMsg && (
            <div className="p-3 bg-red-950/70 border border-red-900 rounded-lg text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'TEXT' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-300">
                Incident Description / Dispatch Notes
              </label>
              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="Describe what occurred, hazards, location, trapped persons, smoke/chemical color..."
                rows={5}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/80 leading-relaxed font-sans"
              />
              <p className="text-[11px] text-slate-500">
                Gemini extracts exact location, chemical placards, and victim counts automatically.
              </p>
            </div>
          )}

          {activeTab === 'VOICE' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-center space-y-3">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                    isRecording
                      ? 'bg-red-600 text-white animate-pulse shadow-red-600/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <div className="text-xs text-slate-300 font-medium">
                  {isRecording ? 'Listening... Speak emergency details now' : 'Click to start live voice dictation'}
                </div>
                <p className="text-[11px] text-slate-500">
                  Transcribes in real time and evaluates acoustic stress markers.
                </p>
              </div>

              {/* Transcript Display / Edit */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Audio Dispatch Transcript
                </label>
                <textarea
                  value={audioTranscript}
                  onChange={(e) => setAudioTranscript(e.target.value)}
                  placeholder="Voice transcription will appear here. You can also edit or paste 911 radio tape..."
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/80 font-sans"
                />
              </div>
            </div>
          )}

          {activeTab === 'PHOTO' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedImage ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-800 group">
                  <img
                    src={selectedImage}
                    alt="Incident preview"
                    className="w-full h-52 object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      Change Photo
                    </button>
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-500 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-800 hover:border-slate-700 bg-slate-900/40 rounded-xl p-8 text-center cursor-pointer space-y-2 transition-colors"
                >
                  <Upload className="w-8 h-8 text-slate-500 mx-auto" />
                  <div className="text-xs font-semibold text-slate-300">
                    Upload Incident Scene Photo or Drone Frame
                  </div>
                  <p className="text-[11px] text-slate-500">
                    JPG, PNG up to 20MB. Optical detection extracts hazmat placards, fire classification, and vehicle crush.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'PRESETS' && (
            <div className="space-y-3">
              <div className="text-xs text-slate-400">
                Select a high-fidelity scenario to test Gemini multimodal response:
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {DEMO_SCENARIOS.map((sc) => (
                  <div
                    key={sc.id}
                    onClick={() => handleLoadScenario(sc)}
                    className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-red-500/60 cursor-pointer transition-all flex items-start gap-3 group"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-slate-800 bg-slate-950">
                      <img
                        src={sc.imagePath}
                        alt={sc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span className="font-bold text-white">{sc.category}</span>
                        <span className="text-amber-400 font-bold">{sc.severity}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-200 group-hover:text-red-400 transition-colors">
                        {sc.title}
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {sc.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Attachment Preview Strip */}
          {(selectedImage || audioTranscript) && activeTab !== 'PRESETS' && (
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                {selectedImage && (
                  <div className="flex items-center gap-1.5 text-slate-200">
                    <Image className="w-3.5 h-3.5 text-blue-400" />
                    <span>Photo attached</span>
                  </div>
                )}
                {audioTranscript && (
                  <div className="flex items-center gap-1.5 text-slate-200">
                    <Mic className="w-3.5 h-3.5 text-rose-400" />
                    <span>Voice transcript attached</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  setSelectedImage(null);
                  setAudioTranscript('');
                }}
                className="text-slate-500 hover:text-slate-300 text-[11px] cursor-pointer"
              >
                Clear attachments
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer with Ingestion Status and Submit */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div className="flex-1 mr-4">
            {isAnalyzing ? (
              <div className="flex items-center gap-2 text-xs text-amber-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="truncate">{analysisStep}</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 font-mono">
                Ready for rapid ingestion
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              disabled={isAnalyzing}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitTriage}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg shadow-sm shadow-red-950/60 transition-colors cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAnalyzing ? 'Analyzing with Gemini...' : 'Analyze & Deploy Plan'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
