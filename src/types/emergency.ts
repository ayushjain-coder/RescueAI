export type IncidentCategory =
  | 'FIRE'
  | 'HAZMAT'
  | 'MEDICAL'
  | 'TRAFFIC'
  | 'SEARCH_RESCUE'
  | 'NATURAL_DISASTER'
  | 'STRUCTURAL';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type IncidentStatus =
  | 'ACTIVE'
  | 'DISPATCHED'
  | 'ON_SCENE'
  | 'CONTAINED'
  | 'RESOLVED';

export interface ResponsePlanStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  assignedUnit?: string;
  urgency: 'IMMEDIATE' | 'PRIORITY' | 'SECONDARY';
  completed: boolean;
}

export interface IncidentTimelineEvent {
  id: string;
  time: string;
  type: 'INTAKE' | 'TRIAGE' | 'DISPATCH' | 'ON_SCENE' | 'CIVILIAN_ALERT' | 'UPDATE';
  text: string;
  actor: string;
}

export interface Incident {
  id: string;
  title: string;
  category: IncidentCategory;
  severity: SeverityLevel;
  triageScore: number; // 1-100
  summary: string;
  location: {
    address: string;
    landmark?: string;
    lat: number;
    lng: number;
    zone?: string;
  };
  callerInfo?: {
    name?: string;
    phone?: string;
    transcript?: string;
    sentiment?: 'EXTREME_PANIC' | 'HIGH_STRESS' | 'MODERATE' | 'CALM';
  };
  reportedAt: string;
  status: IncidentStatus;
  hazardsDetected: string[];
  casualtyEstimate: {
    injured: number;
    trapped: number;
    deceased: number;
    critical: number;
  };
  immediateCivilianInstructions: string[];
  dispatchRecommendation: {
    recommendedUnits: string[];
    estimatedResponseMinutes: number;
    stagingArea: string;
    perimeterRadiusMeters: number;
    fireClass?: string;
    hazmatUNNumber?: string;
  };
  responsePlanSteps: ResponsePlanStep[];
  assignedUnits: string[];
  timeline: IncidentTimelineEvent[];
  broadcastAlertSent?: boolean;
  imageUrl?: string;
  rawInputType: 'TEXT' | 'VOICE' | 'PHOTO' | 'MULTIMODAL';
  aiRationale?: string;
}

export interface ResponderUnit {
  id: string;
  callsign: string;
  type:
    | 'ENGINE'
    | 'LADDER'
    | 'MEDIC'
    | 'HAZMAT'
    | 'RESCUE_SQUAD'
    | 'AIR_AMBULANCE'
    | 'POLICE_PATROL'
    | 'DRONE';
  status: 'AVAILABLE' | 'DISPATCHED' | 'EN_ROUTE' | 'ON_SCENE' | 'OUT_OF_SERVICE';
  lat: number;
  lng: number;
  currentIncidentId?: string;
  etaMinutes?: number;
  crewCount: number;
  equipment: string[];
  station: string;
}
