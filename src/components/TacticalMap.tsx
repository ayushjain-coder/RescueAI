import React, { useState, useRef, useEffect } from 'react';
import { Incident, ResponderUnit } from '../types/emergency';
import {
  Flame,
  AlertTriangle,
  HeartPulse,
  Car,
  Search,
  Waves,
  Building,
  Navigation,
  Wind,
  Layers,
  ZoomIn,
  ZoomOut,
  Crosshair,
  ShieldAlert,
  Plane,
  Truck
} from 'lucide-react';

interface TacticalMapProps {
  incidents: Incident[];
  units: ResponderUnit[];
  selectedIncident: Incident | null;
  onSelectIncident: (incident: Incident) => void;
  focusTrigger?: number;
}

export const TacticalMap: React.FC<TacticalMapProps> = ({
  incidents,
  units,
  selectedIncident,
  onSelectIncident,
  focusTrigger = 0,
}) => {
  // Map viewport state: center lat/lng and zoom level
  const [zoom, setZoom] = useState<number>(1.2);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showPerimeters, setShowPerimeters] = useState<boolean>(true);
  const [showUnitTracks, setShowUnitTracks] = useState<boolean>(true);
  const [showPlume, setShowPlume] = useState<boolean>(true);

  // Map coordinate bounds reference (San Francisco Metro)
  // Center roughly at 37.765, -122.420
  const centerLat = 37.765;
  const centerLng = -122.420;
  const mapWidth = 900;
  const mapHeight = 600;

  // Convert GPS coords (lat, lng) to SVG pixel coords (x, y)
  const coordsToPoint = (lat: number, lng: number) => {
    const scaleX = 7500;
    const scaleY = 9500;
    const x = mapWidth / 2 + (lng - centerLng) * scaleX;
    const y = mapHeight / 2 - (lat - centerLat) * scaleY;
    return { x, y };
  };

  // Center on selected incident whenever selection or focus trigger changes
  useEffect(() => {
    if (selectedIncident) {
      const pt = coordsToPoint(selectedIncident.location.lat, selectedIncident.location.lng);
      setOffset({
        x: (mapWidth / 2 - pt.x) * zoom,
        y: (mapHeight / 2 - pt.y) * zoom,
      });
    }
  }, [selectedIncident?.id, focusTrigger]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.3, 3.0));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.3, 0.8));
  const handleResetCenter = () => {
    setZoom(1.2);
    setOffset({ x: 0, y: 0 });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'FIRE':
        return <Flame className="w-3.5 h-3.5" />;
      case 'HAZMAT':
        return <AlertTriangle className="w-3.5 h-3.5" />;
      case 'MEDICAL':
        return <HeartPulse className="w-3.5 h-3.5" />;
      case 'TRAFFIC':
        return <Car className="w-3.5 h-3.5" />;
      case 'NATURAL_DISASTER':
        return <Waves className="w-3.5 h-3.5" />;
      case 'SEARCH_RESCUE':
        return <Search className="w-3.5 h-3.5" />;
      default:
        return <Building className="w-3.5 h-3.5" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          fill: '#ef4444',
          stroke: '#991b1b',
          bg: 'bg-red-500',
          ring: 'rgba(239, 68, 68, 0.35)',
          text: 'text-red-400',
        };
      case 'HIGH':
        return {
          fill: '#f59e0b',
          stroke: '#b45309',
          bg: 'bg-amber-500',
          ring: 'rgba(245, 158, 11, 0.35)',
          text: 'text-amber-400',
        };
      case 'MODERATE':
        return {
          fill: '#eab308',
          stroke: '#854d0e',
          bg: 'bg-yellow-500',
          ring: 'rgba(234, 179, 8, 0.35)',
          text: 'text-yellow-400',
        };
      default:
        return {
          fill: '#10b981',
          stroke: '#065f46',
          bg: 'bg-emerald-500',
          ring: 'rgba(16, 185, 129, 0.35)',
          text: 'text-emerald-400',
        };
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden select-none border border-slate-800/60 rounded-xl">
      {/* Tactical HUD Header Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] sm:text-xs text-slate-300 max-w-full overflow-hidden">
          <Navigation className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="font-medium text-white whitespace-nowrap truncate">SF METRO CAD SECTOR 4B</span>
          <span className="hidden sm:inline text-slate-600">·</span>
          <span className="hidden sm:inline font-mono tabular-nums text-slate-400 whitespace-nowrap">
            {centerLat.toFixed(4)}°N, {Math.abs(centerLng).toFixed(4)}°W
          </span>
          <span className="hidden xl:inline text-slate-600">·</span>
          <div className="hidden xl:flex items-center gap-1.5 text-slate-400 whitespace-nowrap">
            <Wind className="w-3 h-3 text-cyan-400" />
            <span>WNW 14 KT</span>
          </div>
        </div>

        {/* Layer Toggles & Map Controls */}
        <div className="flex items-center gap-1 pointer-events-auto bg-slate-900/90 backdrop-blur-md p-1 rounded-lg border border-slate-800 text-[11px] sm:text-xs">
          <button
            onClick={() => setShowPerimeters(!showPerimeters)}
            title="Toggle Exclusion Perimeter Rings"
            className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
              showPerimeters
                ? 'bg-red-950/80 text-red-300 border border-red-800/60'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Perimeters
          </button>
          <button
            onClick={() => setShowUnitTracks(!showUnitTracks)}
            title="Toggle Responder Unit Vectors"
            className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
              showUnitTracks
                ? 'bg-blue-950/80 text-blue-300 border border-blue-800/60'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Unit Vectors
          </button>
          <button
            onClick={() => setShowPlume(!showPlume)}
            title="Toggle Hazard Plume Dispersion"
            className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
              showPlume
                ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Vapor Plume
          </button>
          <div className="w-px h-4 bg-slate-800 mx-1" />
          <button
            onClick={handleZoomIn}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetCenter}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
            title="Reset Map View"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas GIS Map */}
      <div
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          viewBox={`0 0 ${mapWidth} ${mapHeight}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Dark GIS grid pattern */}
            <pattern id="cadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(30, 41, 59, 0.4)"
                strokeWidth="0.7"
              />
            </pattern>
            {/* Major grid */}
            <pattern id="cadGridMajor" width="160" height="160" patternUnits="userSpaceOnUse">
              <rect width="160" height="160" fill="url(#cadGrid)" />
              <path
                d="M 160 0 L 0 0 0 160"
                fill="none"
                stroke="rgba(51, 65, 85, 0.6)"
                strokeWidth="1.2"
              />
            </pattern>
            {/* Radial Plume Gradient for Hazmat */}
            <radialGradient id="hazmatPlume" cx="30%" cy="50%" r="70%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.25" />
              <stop offset="85%" stopColor="#eab308" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Map Base Transformation Group */}
          <g
            transform={`translate(${offset.x}, ${offset.y}) scale(${zoom})`}
            style={{
              transformOrigin: `${mapWidth / 2}px ${mapHeight / 2}px`,
              transition: isDragging ? 'none' : 'transform 0.2s ease-out',
            }}
          >
            {/* Background Grid */}
            <rect
              x="-1000"
              y="-1000"
              width="3000"
              height="3000"
              fill="url(#cadGridMajor)"
            />

            {/* Geographical Landmass & Shorelines (San Francisco Bay simulation) */}
            <path
              d="M 800 -200 Q 750 120 710 260 T 680 500 Q 720 700 850 900 L 1200 900 L 1200 -200 Z"
              fill="#091322"
              stroke="#1e293b"
              strokeWidth="2"
            />
            {/* SF Bay Water Body label */}
            <text
              x="760"
              y="320"
              fill="#1e3a5f"
              fontSize="16"
              fontWeight="bold"
              letterSpacing="6"
              className="select-none font-mono"
            >
              SAN FRANCISCO BAY
            </text>

            {/* Pacific Coastline */}
            <path
              d="M -300 -200 Q 20 180 50 380 T 80 800 L -300 800 Z"
              fill="#060e1a"
              stroke="#0f172a"
              strokeWidth="1.5"
            />

            {/* Primary Highway Arteries (I-80, US-101, I-280) */}
            <g opacity="0.8">
              {/* US-101 */}
              <path
                d="M 280 650 Q 360 480 430 380 T 480 220 L 520 80"
                fill="none"
                stroke="#334155"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 280 650 Q 360 480 430 380 T 480 220 L 520 80"
                fill="none"
                stroke="#64748b"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="350" y="470" fill="#94a3b8" fontSize="10" className="font-mono font-semibold">
                US-101
              </text>

              {/* I-80 Bay Bridge Connector */}
              <path
                d="M 430 380 Q 560 320 680 260 L 850 180"
                fill="none"
                stroke="#334155"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 430 380 Q 560 320 680 260 L 850 180"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeOpacity="0.7"
              />
              <text x="590" y="295" fill="#7dd3fc" fontSize="10" className="font-mono font-semibold">
                I-80 SKYWAY
              </text>

              {/* Market Street Diagonal */}
              <path
                d="M 200 480 L 580 200"
                fill="none"
                stroke="#1e293b"
                strokeWidth="4"
              />
              <text x="330" y="370" fill="#475569" fontSize="9" className="font-mono" transform="rotate(-33 330 370)">
                MARKET STREET
              </text>

              {/* Mission Street & Grid Arteries */}
              <path
                d="M 180 520 L 550 250"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3"
              />
              <path
                d="M 380 180 L 380 580"
                fill="none"
                stroke="#1e293b"
                strokeWidth="2.5"
              />
              <path
                d="M 460 160 L 460 560"
                fill="none"
                stroke="#1e293b"
                strokeWidth="2.5"
              />
              <path
                d="M 240 320 L 620 320"
                fill="none"
                stroke="#1e293b"
                strokeWidth="2"
              />
              <path
                d="M 240 420 L 620 420"
                fill="none"
                stroke="#1e293b"
                strokeWidth="2"
              />
            </g>

            {/* Downwind Hazmat Plume Ellipse (if active hazmat incident) */}
            {showPlume &&
              incidents
                .filter((inc) => inc.category === 'HAZMAT')
                .map((hazInc) => {
                  const pt = coordsToPoint(hazInc.location.lat, hazInc.location.lng);
                  return (
                    <g key={`plume-${hazInc.id}`}>
                      {/* Wind direction is WNW, plume disperses towards ESE */}
                      <ellipse
                        cx={pt.x + 48}
                        cy={pt.y + 18}
                        rx="75"
                        ry="35"
                        transform={`rotate(22 ${pt.x + 48} ${pt.y + 18})`}
                        fill="url(#hazmatPlume)"
                      />
                      <path
                        d={`M ${pt.x} ${pt.y} L ${pt.x + 95} ${pt.y + 35}`}
                        stroke="#f87171"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        opacity="0.8"
                      />
                      <text
                        x={pt.x + 102}
                        y={pt.y + 39}
                        fill="#fca5a5"
                        fontSize="9"
                        className="font-mono font-medium"
                      >
                        LEL PLUME DISPERSION (14 KT)
                      </text>
                    </g>
                  );
                })}

            {/* Perimeter Hazard Rings */}
            {showPerimeters &&
              incidents.map((inc) => {
                const pt = coordsToPoint(inc.location.lat, inc.location.lng);
                const colors = getSeverityColor(inc.severity);
                const radiusPixels = (inc.dispatchRecommendation?.perimeterRadiusMeters || 300) / 10;
                const isSelected = selectedIncident?.id === inc.id;

                return (
                  <g key={`perim-${inc.id}`}>
                    {/* Exclusion perimeter circle */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={radiusPixels}
                      fill={colors.fill}
                      fillOpacity={isSelected ? 0.12 : 0.06}
                      stroke={colors.fill}
                      strokeWidth={isSelected ? 1.8 : 1}
                      strokeDasharray="4 3"
                    />
                    {/* Pulsing alert beacon */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={radiusPixels * 0.4}
                      fill="none"
                      stroke={colors.fill}
                      strokeWidth="1.5"
                      opacity="0.7"
                    >
                      <animate
                        attributeName="r"
                        values={`${radiusPixels * 0.2};${radiusPixels};${radiusPixels}`}
                        dur="2.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.8;0.0;0.0"
                        dur="2.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                );
              })}

            {/* Responder Unit Vectors and Lines to Incident */}
            {showUnitTracks &&
              units.map((unit) => {
                const unitPt = coordsToPoint(unit.lat, unit.lng);
                const assignedInc = incidents.find((inc) =>
                  inc.assignedUnits?.some((u) => u.toLowerCase().includes(unit.callsign.toLowerCase()))
                );

                if (!assignedInc) return null;
                const incPt = coordsToPoint(assignedInc.location.lat, assignedInc.location.lng);

                return (
                  <g key={`track-${unit.id}`}>
                    <line
                      x1={unitPt.x}
                      y1={unitPt.y}
                      x2={incPt.x}
                      y2={incPt.y}
                      stroke="#38bdf8"
                      strokeWidth="1.6"
                      strokeDasharray="5 4"
                      opacity="0.85"
                    />
                  </g>
                );
              })}

            {/* Responder Units Markers */}
            {units.map((unit) => {
              const pt = coordsToPoint(unit.lat, unit.lng);
              const isAir = unit.type === 'AIR_AMBULANCE';
              const isDrone = unit.type === 'DRONE';

              return (
                <g key={`unit-${unit.id}`} transform={`translate(${pt.x}, ${pt.y})`}>
                  <rect
                    x="-12"
                    y="-12"
                    width="24"
                    height="24"
                    rx="5"
                    fill="#0f172a"
                    stroke={unit.status === 'AVAILABLE' ? '#10b981' : '#38bdf8'}
                    strokeWidth="1.5"
                    className="shadow-md"
                  />
                  <g>
                    {isAir ? (
                      <Plane x={-6} y={-6} width={12} height={12} color="#38bdf8" />
                    ) : isDrone ? (
                      <Crosshair x={-6} y={-6} width={12} height={12} color="#818cf8" />
                    ) : (
                      <Truck x={-6} y={-6} width={12} height={12} color="#60a5fa" />
                    )}
                  </g>
                  {/* Unit Callsign Label */}
                  <text
                    x="16"
                    y="3"
                    fill="#e2e8f0"
                    fontSize="9"
                    fontWeight="600"
                    className="font-mono select-none drop-shadow"
                  >
                    {unit.callsign}
                  </text>
                </g>
              );
            })}

            {/* Active Incident Pins */}
            {incidents.map((inc) => {
              const pt = coordsToPoint(inc.location.lat, inc.location.lng);
              const colors = getSeverityColor(inc.severity);
              const isSelected = selectedIncident?.id === inc.id;

              return (
                <g
                  key={`pin-${inc.id}`}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  className="cursor-pointer group"
                  onClick={() => onSelectIncident(inc)}
                >
                  {/* Outer halo if selected */}
                  {isSelected && (
                    <circle
                      r="26"
                      fill="none"
                      stroke={colors.fill}
                      strokeWidth="2.5"
                      strokeDasharray="3 3"
                    >
                      <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0"
                        to="360"
                        dur="14s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}

                  {/* Incident Marker Body */}
                  <circle
                    r="15"
                    fill="#020617"
                    stroke={colors.fill}
                    strokeWidth={isSelected ? 3 : 2}
                  />

                  {/* Inner Category Icon */}
                  <foreignObject x="-8" y="-8" width="16" height="16" className="pointer-events-none">
                    <div className={`w-full h-full flex items-center justify-center ${colors.text}`}>
                      {getCategoryIcon(inc.category)}
                    </div>
                  </foreignObject>

                  {/* Incident Floating Label Card */}
                  {(() => {
                    const topLabel = `${inc.id} · ${inc.category}`;
                    const addrLabel =
                      inc.location.address.length > 26
                        ? `${inc.location.address.slice(0, 24)}...`
                        : inc.location.address;
                    const boxWidth = Math.max(topLabel.length * 6.4, addrLabel.length * 5.2, 136) + 16;
                    return (
                      <g transform="translate(18, -14)">
                        <rect
                          x="0"
                          y="0"
                          width={boxWidth}
                          height="28"
                          rx="4"
                          fill="#090d16"
                          stroke={isSelected ? colors.fill : '#334155'}
                          strokeWidth="1"
                          fillOpacity="0.95"
                        />
                        <text
                          x="8"
                          y="12"
                          fill="#ffffff"
                          fontSize="9.5"
                          fontWeight="bold"
                          className="font-mono"
                        >
                          {topLabel}
                        </text>
                        <text
                          x="8"
                          y="22.5"
                          fill="#94a3b8"
                          fontSize="8"
                          className="font-mono"
                        >
                          {addrLabel}
                        </text>
                      </g>
                    );
                  })()}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bottom Map Legend */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 max-w-[calc(100%-7.5rem)] bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] sm:text-xs text-slate-300">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          <span>Critical</span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span>High</span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span>Units</span>
        </div>
        <span className="hidden xl:inline text-slate-600">·</span>
        <span className="hidden xl:inline text-slate-400 font-mono text-[11px] whitespace-nowrap">
          Click pin to inspect
        </span>
      </div>
    </div>
  );
};
