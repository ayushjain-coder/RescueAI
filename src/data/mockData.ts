import { Incident, ResponderUnit } from '../types/emergency';
import tankerHazmatImg from '../assets/images/incident_tanker_hazmat_1792738445094.jpg';
import structureFireImg from '../assets/images/incident_structure_fire_1792738446692.jpg';
import flashFloodImg from '../assets/images/incident_flash_flood_1792738447401.jpg';

export const INITIAL_UNITS: ResponderUnit[] = [
  {
    id: 'unit-eng-04',
    callsign: 'Engine 4',
    type: 'ENGINE',
    status: 'AVAILABLE',
    lat: 37.7845,
    lng: -122.4095,
    crewCount: 4,
    equipment: ['1500 GPM Pump', 'Class A/B Foam', 'Extrication Cutters', 'Thermal Cam'],
    station: 'Station 4 - SOMA District'
  },
  {
    id: 'unit-med-12',
    callsign: 'Medic 12 (ALS)',
    type: 'MEDIC',
    status: 'AVAILABLE',
    lat: 37.7765,
    lng: -122.4175,
    crewCount: 2,
    equipment: ['Zoll Defibrillator', 'Lucas CPR Unit', 'Mass Casualty Triage Kits', 'Naloxone/Epi'],
    station: 'Mission Emergency Base'
  },
  {
    id: 'unit-haz-01',
    callsign: 'Hazmat Heavy 1',
    type: 'HAZMAT',
    status: 'AVAILABLE',
    lat: 37.7680,
    lng: -122.3920,
    crewCount: 5,
    equipment: ['PID Gas Analyzers', 'Level A Encapsulated Suits', 'Neutralizer Foam', 'Decon Tent'],
    station: 'Bay Shore Heavy Rescue HQ'
  },
  {
    id: 'unit-lad-02',
    callsign: 'Ladder Tower 2',
    type: 'LADDER',
    status: 'AVAILABLE',
    lat: 37.7920,
    lng: -122.4010,
    crewCount: 4,
    equipment: ['105ft Aerial Platform', 'High-Angle Ropes', 'Ventilation Saws', 'Paratech Struts'],
    station: 'Financial Center Fire Station'
  },
  {
    id: 'unit-air-alpha',
    callsign: 'LifeFlight 1',
    type: 'AIR_AMBULANCE',
    status: 'AVAILABLE',
    lat: 37.7600,
    lng: -122.4500,
    crewCount: 3,
    equipment: ['Critical Care Vent', 'Whole Blood Units', 'Hoist System', 'Night Vision FLIR'],
    station: 'Twin Peaks Heliport'
  },
  {
    id: 'unit-res-03',
    callsign: 'Technical Rescue 3',
    type: 'RESCUE_SQUAD',
    status: 'AVAILABLE',
    lat: 37.7520,
    lng: -122.4200,
    crewCount: 4,
    equipment: ['Acoustic Listening Devices', 'Swiftwater Inflatables', 'Hydraulic Spreader', 'Shoring Kit'],
    station: 'Central Valley Station'
  },
  {
    id: 'unit-drone-09',
    callsign: 'SkyScan Drone 9',
    type: 'DRONE',
    status: 'AVAILABLE',
    lat: 37.7790,
    lng: -122.4140,
    crewCount: 1,
    equipment: ['4K Optical 30x Zoom', 'Thermal FLIR', 'Atmospheric Sensor Pod', 'Loudspeaker'],
    station: 'Emergency Operations Command'
  },
  {
    id: 'unit-pol-22',
    callsign: 'Cruiser 22 (Metro)',
    type: 'POLICE_PATROL',
    status: 'AVAILABLE',
    lat: 37.7710,
    lng: -122.4350,
    crewCount: 2,
    equipment: ['Perimeter Spike Strips', 'Spike Tape & Road Blocks', 'First Aid Trauma Kit'],
    station: 'Western Precinct'
  }
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-8902',
    title: 'Fuel Tanker Rollover with Chemical Placard UN 1203 Vapor Leak',
    category: 'HAZMAT',
    severity: 'CRITICAL',
    triageScore: 96,
    summary: 'Overturned 8,500-gallon multi-compartment fuel tanker ruptured on freeway connector with visible vapor cloud, secondary 2-vehicle entrapment, and ignition hazard.',
    location: {
      address: 'US-101 Northbound at I-80 Interchange, SF',
      landmark: 'Near Division St Overpass',
      lat: 37.7712,
      lng: -122.4085,
      zone: 'Sector 4B'
    },
    callerInfo: {
      name: 'Caltrans Traffic Camera & Motorist 911',
      phone: '(415) 555-0199',
      transcript: 'There is a massive tanker overturned across all 3 lanes! White gas or fuel vapor is hissing out and pooling under two crushed sedans. The driver is kicking the cab window. People are running!',
      sentiment: 'EXTREME_PANIC'
    },
    reportedAt: new Date(Date.now() - 7 * 60000).toISOString(),
    status: 'DISPATCHED',
    hazardsDetected: [
      'Class 3 Flammable Liquid (UN 1203 Gasoline/Ethanol)',
      'Pressurized vapor cloud extending downwind',
      'Trapped driver in compromised cab',
      'High traffic collision corridor with active vehicle ignitions'
    ],
    casualtyEstimate: {
      injured: 4,
      trapped: 2,
      deceased: 0,
      critical: 2
    },
    immediateCivilianInstructions: [
      'URGENT: Evacuate all motorists UPWIND and UPHILL at least 500 meters (1,600 feet).',
      'Turn off all vehicle engines immediately; do not strike flares or cell phone lighters.',
      'Stay away from highway stormwater culverts where vapor accumulates.',
      'If trapped driver is conscious, instruct them to cover face and remain still if fuel is spraying.'
    ],
    dispatchRecommendation: {
      recommendedUnits: ['Hazmat Heavy 1', 'Engine 4', 'Ladder Tower 2', 'Medic 12 (ALS)', 'SkyScan Drone 9'],
      estimatedResponseMinutes: 4,
      stagingArea: '8th St & Bryant St staging corridor',
      perimeterRadiusMeters: 600,
      hazmatUNNumber: 'UN 1203 (Gasoline / Flammable Liquid)',
      fireClass: 'Class B (Flammable Liquid Vapor)'
    },
    responsePlanSteps: [
      {
        id: 'step-1',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Establish 600m Upwind Exclusion Perimeter',
        description: 'Deploy highway patrol cruisers to seal US-101 offramps and divert traffic from Division St.',
        assignedUnit: 'Cruiser 22 (Metro)',
        urgency: 'IMMEDIATE',
        completed: true
      },
      {
        id: 'step-2',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Atmospheric Gas & LEL Monitoring',
        description: 'Launch Drone 9 and deploy Hazmat 1 PID meters to calculate Lower Explosive Limit (LEL) plume boundary.',
        assignedUnit: 'Hazmat Heavy 1',
        urgency: 'IMMEDIATE',
        completed: true
      },
      {
        id: 'step-3',
        phase: 'PHASE 2: STAGING & ISOLATION',
        title: 'Foam Blanket Application on Spilled Hydrocarbon',
        description: 'Lay down Class B Fluorine-Free AFFF blanket over 400 sq. meters pooled liquid to suppress flammable vapor ignition.',
        assignedUnit: 'Engine 4',
        urgency: 'PRIORITY',
        completed: false
      },
      {
        id: 'step-4',
        phase: 'PHASE 3: MITIGATION',
        title: 'Non-Sparking Heavy Extrication of Tanker Cab',
        description: 'Utilize hydraulic eDRAULIC cutters without spark generation to free tanker driver and sedan occupant.',
        assignedUnit: 'Ladder Tower 2',
        urgency: 'PRIORITY',
        completed: false
      },
      {
        id: 'step-5',
        phase: 'PHASE 4: CASUALTY EVAC',
        title: 'Burn & Inhalation Trauma Stabilization',
        description: 'Medic 12 ALS stabilization on scene; prep LifeFlight 1 LZ at nearby park if airway burns confirmed.',
        assignedUnit: 'Medic 12 (ALS)',
        urgency: 'PRIORITY',
        completed: false
      }
    ],
    assignedUnits: ['Hazmat Heavy 1', 'Engine 4', 'Medic 12 (ALS)'],
    timeline: [
      {
        id: 'ev-1',
        time: '7m ago',
        type: 'INTAKE',
        text: 'Automated 911 distress trigger: Multi-vehicle collision with overturned commercial carrier.',
        actor: 'CAD System'
      },
      {
        id: 'ev-2',
        time: '6m ago',
        type: 'TRIAGE',
        text: 'RescueAI Gemini Triage: High-confidence Hazmat UN 1203 detected from traffic camera optical feed. Classified Code Red (96/100).',
        actor: 'RescueAI Copilot'
      },
      {
        id: 'ev-3',
        time: '5m ago',
        type: 'DISPATCH',
        text: 'Emergency auto-dispatch dispatched Hazmat Heavy 1, Engine 4, and Medic 12.',
        actor: 'Battalion Chief 2'
      },
      {
        id: 'ev-4',
        time: '3m ago',
        type: 'CIVILIAN_ALERT',
        text: 'Reverse 911 geofence broadcast transmitted to 1,420 mobile devices within 800m.',
        actor: 'Emergency Broadcast Service'
      }
    ],
    broadcastAlertSent: true,
    imageUrl: tankerHazmatImg,
    rawInputType: 'MULTIMODAL',
    aiRationale: 'Multimodal vision and acoustic analysis confirmed tanker inversion, placard 1203, active vapor venting, and multiple vehicles in collapse radius. Critical threat of vapor cloud explosion requiring immediate 600m isolation.'
  },
  {
    id: 'INC-8901',
    title: 'Commercial 2-Story Structure Fire with Upper-Floor Trapped Occupants',
    category: 'FIRE',
    severity: 'HIGH',
    triageScore: 84,
    summary: 'Heavy black smoke and rolling flames pushing from 2nd floor windows of mixed-use retail/apartment building. Reports of 2 tenants trapped near rear fire escape.',
    location: {
      address: '742 Elm Street, Mission District, SF',
      landmark: 'The Elm Street Pub & Apartments',
      lat: 37.7595,
      lng: -122.4190,
      zone: 'Sector 2A'
    },
    callerInfo: {
      name: 'Building Manager',
      phone: '(415) 555-0142',
      transcript: 'Fire started above the pub kitchen! Smoke is pitch black and filling the hallway. Maria and her son are on the second floor bedroom window screaming for help!',
      sentiment: 'HIGH_STRESS'
    },
    reportedAt: new Date(Date.now() - 18 * 60000).toISOString(),
    status: 'ON_SCENE',
    hazardsDetected: [
      'Structural collapse potential on wooden joists',
      'Flashover condition in second-story front rooms',
      'Heavy synthetic toxic black smoke',
      'Grease duct involvement from commercial kitchen'
    ],
    casualtyEstimate: {
      injured: 2,
      trapped: 2,
      deceased: 0,
      critical: 1
    },
    immediateCivilianInstructions: [
      'Instruct occupants to close interior doors to compartmentalize smoke and buy oxygen time.',
      'Place damp towel or clothing under bedroom door gap.',
      'Stay low near the window; do not jump unless instructed by ladder crew below.',
      'Signal position with bright cloth or flashlight at the window sill.'
    ],
    dispatchRecommendation: {
      recommendedUnits: ['Ladder Tower 2', 'Engine 4', 'Technical Rescue 3', 'Medic 12 (ALS)'],
      estimatedResponseMinutes: 3,
      stagingArea: 'Elm St & 19th St intersection',
      perimeterRadiusMeters: 250,
      fireClass: 'Class A/K (Commercial Grease & Structure)'
    },
    responsePlanSteps: [
      {
        id: 'sfire-1',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Aerial Ladder Rescue from 2nd Floor Window',
        description: 'Extend Tower 2 105ft bucket to bedroom window 2B for immediate victim extrication.',
        assignedUnit: 'Ladder Tower 2',
        urgency: 'IMMEDIATE',
        completed: true
      },
      {
        id: 'sfire-2',
        phase: 'PHASE 2: STAGING & ISOLATION',
        title: 'Establish 2.5" Attack Line on Kitchen Exposure',
        description: 'Engine crew advance line through side entrance to cut off vertical extension up kitchen duct.',
        assignedUnit: 'Engine 4',
        urgency: 'PRIORITY',
        completed: true
      },
      {
        id: 'sfire-3',
        phase: 'PHASE 3: MITIGATION',
        title: 'Roof Vertical Ventilation',
        description: 'Perform coordinated trench cut on roof deck once attack line is flowing water.',
        assignedUnit: 'Technical Rescue 3',
        urgency: 'PRIORITY',
        completed: false
      }
    ],
    assignedUnits: ['Ladder Tower 2', 'Technical Rescue 3'],
    timeline: [
      {
        id: 'ev-11',
        time: '18m ago',
        type: 'INTAKE',
        text: 'Multiple 911 calls reporting smoke from pub roof.',
        actor: 'CAD'
      },
      {
        id: 'ev-12',
        time: '17m ago',
        type: 'TRIAGE',
        text: 'RescueAI parsed caller voice cues: Trapped occupants identified on floor 2. Auto-escalated to 2nd Alarm.',
        actor: 'RescueAI Copilot'
      },
      {
        id: 'ev-13',
        time: '12m ago',
        type: 'ON_SCENE',
        text: 'Ladder Tower 2 on scene; deploying aerial to window.',
        actor: 'Capt. Vasquez'
      }
    ],
    broadcastAlertSent: false,
    imageUrl: structureFireImg,
    rawInputType: 'PHOTO',
    aiRationale: 'Flames breaching structural envelope with verified human occupants in unvented flow path. Immediate aerial priority before flashover.'
  },
  {
    id: 'INC-8898',
    title: 'Flash Flood Runoff Inundation & Submerged Vehicle Entrapment',
    category: 'NATURAL_DISASTER',
    severity: 'HIGH',
    triageScore: 78,
    summary: 'Torrential culvert overflow inundating residential crossroads. Rapid 3-foot moving water has pinned two passenger vehicles against storm barriers with rising water levels.',
    location: {
      address: 'Maple Ave & Elm St, Glen Park Basin',
      landmark: 'Glen Park Storm Basin',
      lat: 37.7330,
      lng: -122.4340,
      zone: 'Sector 5S'
    },
    callerInfo: {
      name: 'Submerged Driver (Cell)',
      phone: '(415) 555-0188',
      transcript: 'Water is up to my steering wheel! The current is pushing the car toward the concrete culvert drain. The doors are wedged shut from water pressure!',
      sentiment: 'HIGH_STRESS'
    },
    reportedAt: new Date(Date.now() - 32 * 60000).toISOString(),
    status: 'ACTIVE',
    hazardsDetected: [
      'Fast-moving 4-knot hydrostatic flood current',
      'Vehicular rollover hazard into stormwater drainage basin',
      'Hypothermia threat (water temp 51°F)',
      'Submerged debris and unseen electrical utility boxes'
    ],
    casualtyEstimate: {
      injured: 1,
      trapped: 2,
      deceased: 0,
      critical: 0
    },
    immediateCivilianInstructions: [
      'DO NOT attempt to open car doors against water pressure; open side window immediately.',
      'If power windows fail, use headrest metal prongs or punch corner of window glass.',
      'Climb onto vehicle roof immediately; do not step into moving flood current on foot.',
      'Hold onto roof rack; avoid downstream culvert suction vortex.'
    ],
    dispatchRecommendation: {
      recommendedUnits: ['Technical Rescue 3', 'SkyScan Drone 9', 'Medic 12 (ALS)'],
      estimatedResponseMinutes: 5,
      stagingArea: 'High ground on Bosworth St',
      perimeterRadiusMeters: 300
    },
    responsePlanSteps: [
      {
        id: 'flood-1',
        phase: 'PHASE 1: IMMEDIATE TRIAGE',
        title: 'Tethered Inflatable Raft Line Deployment',
        description: 'Rig highline tension rope system across intersection from utility anchors to stabilize car.',
        assignedUnit: 'Technical Rescue 3',
        urgency: 'IMMEDIATE',
        completed: false
      },
      {
        id: 'flood-2',
        phase: 'PHASE 2: STAGING & ISOLATION',
        title: 'Upstream Flow Diverter & Sandbag Berm',
        description: 'DPW emergency crews deploy rapid barriers to divert culvert surge away from entrapment pocket.',
        assignedUnit: 'SkyScan Drone 9',
        urgency: 'PRIORITY',
        completed: false
      }
    ],
    assignedUnits: ['Technical Rescue 3'],
    timeline: [
      {
        id: 'ev-31',
        time: '32m ago',
        type: 'INTAKE',
        text: 'Caller in waterlogged vehicle; water rising above door panels.',
        actor: 'CAD'
      },
      {
        id: 'ev-32',
        time: '31m ago',
        type: 'TRIAGE',
        text: 'RescueAI generated rapid egress instructions transmitted to caller.',
        actor: 'RescueAI Copilot'
      }
    ],
    broadcastAlertSent: false,
    imageUrl: flashFloodImg,
    rawInputType: 'VOICE',
    aiRationale: 'Moving water >2 feet creates 3,200 lbs of buoyant lateral displacement on consumer sedans. Dynamic swiftwater rescue protocol required.'
  }
];

export const DEMO_SCENARIOS = [
  {
    id: 'demo-hazmat',
    title: 'Code Red: Interstate Hazmat Rollover (Placard UN 1203)',
    category: 'HAZMAT',
    severity: 'CRITICAL',
    type: 'MULTIMODAL',
    description: 'Highway fuel tanker overturn with ruptured valves, toxic vapor cloud, 2 trapped motorists, and high spark risk.',
    sampleText: 'Emergency! An 8,000-gallon gasoline tanker flipped over on the US-101 Northbound connector near Division St. White chemical gas is hissing from the manifold and pooling under two cars. Driver is trapped in the crushed cab. Strong gas smell spreading towards nearby apartments!',
    sampleAudioTranscript: 'Dispatcher, this is Highway Unit 4! We have an overturned tanker with orange placard UN 1203 leaking volatile fuel across all lanes! White fumes are rolling down the freeway. Two vehicles rear-ended the tank, passengers trapped inside. We need heavy hazmat, foam, and LifeFlight right now!',
    imagePath: tankerHazmatImg,
    targetLat: 37.7712,
    targetLng: -122.4085
  },
  {
    id: 'demo-fire',
    title: 'Code Amber: 2-Story Commercial Fire & Window Trapping',
    category: 'FIRE',
    severity: 'HIGH',
    type: 'PHOTO',
    description: 'Urban mixed-use building with black smoke billowing from second-story residential windows above commercial kitchen.',
    sampleText: 'Heavy black and gray smoke erupting from 742 Elm Street. People screaming from second story windows unable to reach the stairwell due to blinding smoke. Kitchen fire expanded upwards.',
    sampleAudioTranscript: '911! The pub on Elm Street is on fire! Fire has broken through the roof and people are hanging out of the second-floor windows crying for help! Hurry please!',
    imagePath: structureFireImg,
    targetLat: 37.7595,
    targetLng: -122.4190
  },
  {
    id: 'demo-flood',
    title: 'Code Amber: Flash Flood Submerged Vehicle Rescue',
    category: 'NATURAL_DISASTER',
    severity: 'HIGH',
    type: 'VOICE',
    description: 'Rapid stormwater runoff engulfing intersection with driver trapped inside vehicle being swept towards storm drain.',
    sampleText: 'Storm drain burst at Maple Ave and Elm St. Rapid moving muddy water 3 feet deep. A silver SUV is stuck and floating towards the culvert with driver trapped inside.',
    sampleAudioTranscript: 'Help, I am in my car at Maple and Elm and water is rushing through the windows! My car is shaking and starting to float! I can not push the door open!',
    imagePath: flashFloodImg,
    targetLat: 37.7330,
    targetLng: -122.4340
  }
];
