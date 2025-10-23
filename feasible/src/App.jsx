import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, MapPin, Ship, Truck } from 'lucide-react';
import SeaMap from './SeaMap';


// Mock data generator
const generateMockRoutes = () => {
  const entities = [
    { id: 'VESSEL-SAE-2034-927', type: 'marine', name: 'Container Ship' },
    { id: 'TRUCK-88-KIM-0508', type: 'land', name: 'Cargo Truck' },
    { id: 'VESSEL-YLX-0NB-828', type: 'marine', name: 'Oil Tanker' },
    { id: 'VESSEL-040-2029-897', type: 'marine', name: 'Cargo Vessel' }
  ];

  const routes = {
    'VESSEL-SAE-2034-927': [
      { lat: 35.6, lng: -120.5, time: '2023-07-15T08:00:00Z', speed: 18 },
      { lat: 37.8, lng: -100.2, time: '2023-07-16T14:30:00Z', speed: 20 },
      { lat: 40.2, lng: -85.5, time: '2023-07-18T09:15:00Z', speed: 19 },
      { lat: 41.5, lng: -70.8, time: '2023-07-20T16:45:00Z', speed: 17 }
    ],
    'TRUCK-88-KIM-0508': [
      { lat: 50.5, lng: 4.5, time: '2023-07-15T06:00:00Z', speed: 75 },
      { lat: 52.5, lng: 13.4, time: '2023-07-15T12:30:00Z', speed: 80 },
      { lat: 48.8, lng: 21.2, time: '2023-07-16T08:00:00Z', speed: 70 },
      { lat: 47.5, lng: 19.0, time: '2023-07-16T15:20:00Z', speed: 72 }
    ],
    'VESSEL-YLX-0NB-828': [
      { lat: 1.3, lng: 103.8, time: '2023-07-10T00:00:00Z', speed: 15 },
      { lat: 15.2, lng: 115.5, time: '2023-07-13T10:00:00Z', speed: 16 },
      { lat: 25.0, lng: 121.5, time: '2023-07-16T18:00:00Z', speed: 14 },
      { lat: 35.7, lng: 139.7, time: '2023-07-20T08:00:00Z', speed: 15 }
    ],
    'VESSEL-040-2029-897': [
      { lat: -33.9, lng: 18.4, time: '2023-07-01T00:00:00Z', speed: 20 },
      { lat: -10.5, lng: 35.2, time: '2023-07-08T12:00:00Z', speed: 18 },
      { lat: 12.5, lng: 43.1, time: '2023-07-15T06:00:00Z', speed: 19 },
      { lat: 25.3, lng: 55.4, time: '2023-07-20T18:00:00Z', speed: 17 }
    ]
  };

  return { entities, routes };
};

const RouteTracker = () => {
  const { entities, routes } = generateMockRoutes();
  const [selectedEntities, setSelectedEntities] = useState(['VESSEL-SAE-2034-927', 'VESSEL-YLX-0NB-828','VESSEL-040-2029-897']);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const mapRef = useRef(null);
  const animationRef = useRef(null);
  const center = [37.87, -122.50]; // Otis Redding Dock
  const zoom = 12;

  useEffect(() => {
    if (isPlaying) {
      animationRef.current = setInterval(() => {
        setPlaybackProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return prev + 0.5;
        });
      }, 50);
    } else {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    }
    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [isPlaying]);

  const toggleEntity = (id) => {
    setSelectedEntities(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const projectToMap = (lat, lng) => {
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return { x, y };
  };

  const getColorForEntity = (id) => {
    const colors = {
      'VESSEL-SAE-2034-927': '#3b82f6',
      'TRUCK-88-KIM-0508': '#10b981',
      'VESSEL-YLX-0NB-828': '#8b5cf6',
      'VESSEL-040-2029-897': '#f59e0b'
    };
    return colors[id] || '#6b7280';
  };

  const renderRoute = (entityId) => {
    const route = routes[entityId];
    if (!route || !selectedEntities.includes(entityId)) return null;

    const points = route.map(p => projectToMap(p.lat, p.lng));
    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    
    const color = getColorForEntity(entityId);
    const visiblePointCount = Math.floor((points.length - 1) * (playbackProgress / 100)) + 1;
    const visiblePoints = points.slice(0, visiblePointCount);
    const visiblePath = visiblePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <g key={entityId}>
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="0.3"
          opacity="0.3"
          strokeDasharray="1,1"
        />
        <path
          d={visiblePath}
          fill="none"
          stroke={color}
          strokeWidth="0.4"
          opacity="0.9"
        />
        {visiblePoints.map((point, idx) => {
          const routePoint = route[idx];
          const isLast = idx === visiblePoints.length - 1;
          return (
            <g key={idx}>
              <circle
                cx={point.x}
                cy={point.y}
                r={isLast ? "0.8" : "0.5"}
                fill={color}
                opacity={isLast ? "1" : "0.7"}
                onMouseEnter={() => setHoveredPoint({ ...routePoint, entityId, color })}
                onMouseLeave={() => setHoveredPoint(null)}
                style={{ cursor: 'pointer' }}
              />
              {isLast && (
                <>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="1.2"
                    fill="none"
                    stroke={color}
                    strokeWidth="0.15"
                    opacity="0.5"
                  />
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="1.8"
                    fill="none"
                    stroke={color}
                    strokeWidth="0.1"
                    opacity="0.3"
                  />
                </>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-blue-400" />
            <h1 className="text-lg font-semibold">Sail Tracker</h1>
          </div>
          <input
            type="text"
            placeholder="Search routes..."
            className="w-full px-3 py-2 bg-gray-700 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-xs font-semibold text-gray-400 uppercase mb-3">Entity Selector</h2>
            <div className="space-y-2">
              {entities.map(entity => (
                <div
                  key={entity.id}
                  onClick={() => toggleEntity(entity.id)}
                  className={`flex items-center gap-3 p-3 rounded cursor-pointer transition-colors ${
                    selectedEntities.includes(entity.id)
                      ? 'bg-gray-700'
                      : 'bg-gray-750 hover:bg-gray-700'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: getColorForEntity(entity.id) }}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {entity.type === 'marine' ? <Ship className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                      <span className="text-xs font-mono truncate">{entity.id}</span>
                    </div>
                    <span className="text-xs text-gray-400">{entity.name}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedEntities.includes(entity.id)}
                    readOnly
                    className="w-4 h-4"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 border-t border-gray-700">
            <h2 className="text-xs font-semibold text-gray-400 uppercase mb-3">Date/Time Filter</h2>
            <div className="space-y-2">
              <input
                type="datetime-local"
                className="w-full px-3 py-2 bg-gray-700 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                defaultValue="2023-07-01T00:00"
              />
              <input
                type="datetime-local"
                className="w-full px-3 py-2 bg-gray-700 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                defaultValue="2023-07-25T23:59"
              />
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="p-4 border-t border-gray-700">
          <div className="mb-3">
            <input
              type="range"
              min="0"
              max="100"
              value={playbackProgress}
              onChange={(e) => setPlaybackProgress(Number(e.target.value))}
              className="w-full"
            />
            <div className="text-xs text-gray-400 text-center mt-1">
              {playbackProgress.toFixed(0)}%
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setPlaybackProgress(0)}
              className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 bg-blue-600 rounded-full hover:bg-blue-500 transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Map Area */}

      <div className="flex-1 relative">
        <SeaMap />
      </div>
      <div className="flex-1 relative bg-gray-100">
        <svg
          ref={mapRef}
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{ backgroundColor: '#f0f0f0' }}
        >
        {/* World map outline (simplified) */} 
        <path
          d="M 20 35 L 25 30 L 30 30 L 35 28 L 40 30 L 42 35 L 40 40 L 35 42 L 30 40 L 25 38 L 20 35 Z
              M 45 25 L 50 22 L 55 22 L 60 25 L 58 30 L 55 32 L 50 30 L 45 28 L 45 25 Z
              M 65 30 L 70 28 L 75 30 L 78 35 L 75 40 L 70 42 L 65 38 L 65 30 Z"
          fill="none"
          stroke="#d2dbd1ff"
          strokeWidth="0.2"
        />
          
          {selectedEntities.map(entityId => renderRoute(entityId))}
        </svg>

        {/* Tooltip */}
        {hoveredPoint && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 text-gray-900 max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: hoveredPoint.color }}></div>
              <h3 className="font-semibold text-sm">Route Details</h3>
            </div>
            <div className="space-y-1 text-xs">
              <p><span className="text-gray-500">Entity:</span> {hoveredPoint.entityId}</p>
              <p><span className="text-gray-500">Time:</span> {new Date(hoveredPoint.time).toLocaleString()}</p>
              <p><span className="text-gray-500">Speed:</span> {hoveredPoint.speed} knots</p>
              <p><span className="text-gray-500">Position:</span> {hoveredPoint.lat.toFixed(2)}°, {hoveredPoint.lng.toFixed(2)}°</p>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
          <h3 className="text-xs font-semibold text-gray-900 mb-2">Active Routes</h3>
          <div className="space-y-1">
            {selectedEntities.map(id => {
              const entity = entities.find(e => e.id === id);
              return (
                <div key={id} className="flex items-center gap-2 text-xs text-gray-700">
                  <div className="w-3 h-0.5" style={{ backgroundColor: getColorForEntity(id) }}></div>
                  <span>{entity?.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteTracker;