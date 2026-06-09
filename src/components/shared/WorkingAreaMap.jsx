import React, { useEffect, useRef, useCallback, useState } from 'react';
import L from 'leaflet';
import { Map, Layers } from 'lucide-react';
import { GSP_ZONES_GEOJSON, ZONE_TO_AREA_MAP, getActivityColor } from '../../data/gspZones';

// Map center: PTT Gas Separation Plant
const MAP_CENTER = [12.7190353, 101.1461086];
const MAP_ZOOM = 16.5;
const MAP_BEARING = 60; // degrees rotation

// Google Maps Tile URLs
const ROADMAP_URL = 'https://mt1.google.com/vt/lyrs=m&hl=th&x={x}&y={y}&z={z}';
const SATELLITE_URL = 'https://mt1.google.com/vt/lyrs=y&hl=th&x={x}&y={y}&z={z}';

// Darken a hex color by a percentage
function darkenColor(hex, percent = 30) {
  hex = hex.replace('#', '');
  const r = Math.max(0, parseInt(hex.substring(0, 2), 16) - Math.round(255 * percent / 100));
  const g = Math.max(0, parseInt(hex.substring(2, 4), 16) - Math.round(255 * percent / 100));
  const b = Math.max(0, parseInt(hex.substring(4, 6), 16) - Math.round(255 * percent / 100));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// Get polygon centroid for label placement
function getPolygonCentroid(coords) {
  let latSum = 0, lngSum = 0;
  const points = coords[0]; // first ring
  for (const [lng, lat] of points) {
    latSum += lat;
    lngSum += lng;
  }
  return [latSum / points.length, lngSum / points.length];
}

// Check if a point is inside a polygon using ray-casting
function pointInPolygon(lat, lng, coords) {
  const points = coords[0]; // first ring
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = [points[i][0], points[i][1]]; // [lng, lat]
    const [xj, yj] = [points[j][0], points[j][1]];
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

// Find which zone a click falls into
function findZoneAtPoint(lat, lng) {
  // Check smaller/specific zones first (they come after the big PTTGSP in the array)
  // Iterate in reverse so smaller polygons get priority
  const features = GSP_ZONES_GEOJSON.features;
  for (let i = features.length - 1; i >= 0; i--) {
    const feature = features[i];
    if (pointInPolygon(lat, lng, feature.geometry.coordinates)) {
      return {
        name: feature.properties.name,
        color: feature.properties.color,
        areaId: ZONE_TO_AREA_MAP[feature.properties.name] || null,
      };
    }
  }
  return null;
}

// Get SVG path for activity type icon
function getActivityIconSvg(code) {
  const hot = ['HW1', 'HW2', 'RAD', 'CCT', 'K', 'O', 'C', 'U'];
  const elec = ['ELE', 'CTL', 'W', 'X'];
  const mech = ['ESD', 'PSS', 'EOH', 'EON', 'LPT', 'PEW', 'A', 'B', 'D', 'E', 'M', 'Y'];
  const lift = ['CRN', 'MLF', 'G', 'N'];
  const haz = ['HAZ', 'J'];
  
  if (hot.includes(code)) return '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />';
  if (elec.includes(code)) return '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />';
  if (mech.includes(code)) return '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />';
  if (lift.includes(code)) return '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>';
  if (haz.includes(code)) return '<path d="M10 2v7.31M14 9.3V1.99M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>';
  
  // Default (HardHat)
  return '<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6h0"/><path d="M14 6h0a6 6 0 0 1 6 6v3"/>';
}

/**
 * WorkingAreaMap — Interactive map component for selecting working areas
 * 
 * Props:
 * - onLocationSelect({ lat, lng, zoneName, areaId }) — callback when clicking the map
 * - selectedLocation — { lat, lng } to show a marker at
 * - height — CSS height of the map container (default: '500px')
 * - interactive — whether clicks are enabled (default: true)
 * - activityCode — activity type code for marker color (e.g., 'A', 'B', etc.)
 * - showZoneInfo — whether to show zone info panel on click (default: true)
 */
export default function WorkingAreaMap({
  onLocationSelect,
  selectedLocation,
  height = '500px',
  interactive = true,
  activityCode = null,
  showZoneInfo = true,
  pinnedPermits = [],
  selectedPermitId = null,
  isolatedAreaId = null,
  drawMode = 'pin',
  onPolygonDrawn,
  existingPolygon,
  polygons = [],
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const pulseCirclesRef = useRef([]);
  const tileLayerRef = useRef(null);

  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapType, setMapType] = useState('roadmap');

  // Keep track of latest props to avoid stale closures in Leaflet event handlers
  const latestProps = useRef({ onLocationSelect, interactive });
  useEffect(() => {
    latestProps.current = { onLocationSelect, interactive };
  }, [onLocationSelect, interactive]);

  const geoJsonLayerRef = useRef(null);
  const pinnedMarkersRef = useRef({});
  const pinnedCirclesRef = useRef({});

  // Polygon drawing refs
  const polygonPointsRef = useRef([]);
  const polygonTempLayersRef = useRef([]);
  const drawnPolygonRef = useRef(null);
  const existingPolygonLayerRef = useRef(null);
  const polygonLayersRef = useRef({});

  // Cleanup pulse animation circles
  const clearPulseCircles = useCallback(() => {
    const map = mapInstanceRef.current;
    pulseCirclesRef.current.forEach(layer => {
      if (map && map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
    pulseCirclesRef.current = [];
  }, []);

  // Create a custom SVG marker
  const createMarkerIcon = useCallback((color) => {
    const markerColor = color || getActivityColor(activityCode);
    const svgHtml = `
      <div class="working-area-marker" style="--marker-color: ${markerColor};">
        <svg width="40" height="52" viewBox="0 0 40 52" style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35)); display: block;">
          <defs>
            <linearGradient id="pin-grad-${markerColor.replace('#', '')}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${markerColor}" stop-opacity="1"/>
              <stop offset="100%" stop-color="${darkenColor(markerColor, 20)}" stop-opacity="1"/>
            </linearGradient>
          </defs>
          <path d="M20 0C8.954 0 0 8.954 0 20c0 13.334 20 32 20 32S40 33.334 40 20C40 8.954 31.046 0 20 0z" 
                fill="url(#pin-grad-${markerColor.replace('#', '')})" />
          <circle cx="20" cy="18" r="10" fill="white" fill-opacity="0.95" />
          <text x="20" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="${markerColor}">
            ${activityCode || '📍'}
          </text>
        </svg>
        <div class="marker-bounce-shadow"></div>
      </div>
    `;
    return L.divIcon({
      html: svgHtml,
      className: 'working-area-marker-icon',
      iconSize: [40, 52],
      iconAnchor: [20, 52],
    });
  }, [activityCode]);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let isMounted = true;

    // Expose L globally for leaflet-rotate
    window.L = L;
    
    import('leaflet-rotate').then(() => {
      if (!isMounted) return; // Prevent creating map if already unmounted

      // Check if leaflet-rotate is available
      const mapOptions = {
        center: MAP_CENTER,
        zoom: MAP_ZOOM,
        zoomControl: false,
        attributionControl: false,
        zoomSnap: 0.5,
        zoomDelta: 0.5,
      };

      // Enable rotation if leaflet-rotate is loaded
      if (L.Map.prototype.setBearing) {
        mapOptions.rotate = true;
        mapOptions.bearing = MAP_BEARING;
        mapOptions.touchRotate = true;
      }

      const map = L.map(mapContainerRef.current, mapOptions);
      mapInstanceRef.current = map;

      // Google Maps tile layer
      tileLayerRef.current = L.tileLayer(ROADMAP_URL, {
        maxZoom: 22,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);

      // Add zoom control to top-right
      L.control.zoom({ position: 'topright' }).addTo(map);

      // Filter features if isolatedAreaId is provided
      const featuresToRender = isolatedAreaId 
        ? GSP_ZONES_GEOJSON.features.filter(f => ZONE_TO_AREA_MAP[f.properties.name] === isolatedAreaId)
        : GSP_ZONES_GEOJSON.features;

      const filteredGeoJson = {
        type: "FeatureCollection",
        features: featuresToRender
      };

      // Render GeoJSON zones
      const geoJsonLayer = L.geoJSON(filteredGeoJson, {
        style: (feature) => {
          const fillColor = feature.properties.color || '#cccccc';
          return {
            fillColor: fillColor,
            fillOpacity: feature.properties.fillOpacity || 0.4,
            color: darkenColor(fillColor, 25),
            weight: 2,
            opacity: 1,
          };
        },
        onEachFeature: (feature, layer) => {
          const name = feature.properties.name;
          // Skip tooltip for zones with empty name
          if (!name) return;

          // Use explicit labelPosition if available, otherwise compute centroid
          const centroid = feature.properties.labelPosition
            ? feature.properties.labelPosition
            : getPolygonCentroid(feature.geometry.coordinates);
          const fillColor = feature.properties.color || '#cccccc';
          const borderColor = darkenColor(fillColor, 40);

          // Permanent tooltip at center
          const tooltip = L.tooltip({
            permanent: true,
            direction: 'center',
            className: 'zone-label-tooltip',
            interactive: false,
          })
            .setLatLng(centroid)
            .setContent(`<div class="zone-label" style="--zone-color: ${borderColor}; --zone-bg: ${fillColor};">${name}</div>`);

          map.addLayer(tooltip);
        },
      }).addTo(map);

      geoJsonLayerRef.current = geoJsonLayer;
      
      if (isolatedAreaId && featuresToRender.length > 0) {
        map.fitBounds(geoJsonLayer.getBounds(), { padding: [30, 30] });
      }

      setIsMapLoaded(true);
    }).catch(err => {
      console.error("Failed to load leaflet-rotate", err);
    });

    return () => {
      isMounted = false;
      clearPulseCircles();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      geoJsonLayerRef.current = null;
      pinnedMarkersRef.current = {};
      pinnedCirclesRef.current = {};
    };
  }, [clearPulseCircles]);

  // Sync pinned permits
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isMapLoaded) return;

    const currentIds = new Set(pinnedPermits.map(p => p.id || p.docId));

    // Remove old
    Object.keys(pinnedMarkersRef.current).forEach(id => {
      if (!currentIds.has(id)) {
        map.removeLayer(pinnedMarkersRef.current[id]);
        delete pinnedMarkersRef.current[id];
      }
    });
    Object.keys(pinnedCirclesRef.current).forEach(id => {
      if (!currentIds.has(id)) {
        map.removeLayer(pinnedCirclesRef.current[id]);
        delete pinnedCirclesRef.current[id];
      }
    });

    // Add or update
    pinnedPermits.forEach((permit, i) => {
      if (permit.pinY == null || permit.pinX == null) return;
      const id = permit.id || permit.docId;
      const latlng = [permit.pinY, permit.pinX];
      const isSelected = selectedPermitId === id;
      const isReturned = permit.status === 'ตีกลับ';
      const markerColor = isReturned ? '#e11d48' : getActivityColor(permit.typeCode);
      const seqNo = permit.seqNo || (i + 1);

      let innerContent = '';
      if (isReturned) {
        innerContent = `
          <text x="20" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="${markerColor}">
            ⚠️
          </text>
        `;
      } else if (permit.typeCode) {
        innerContent = `
          <svg x="10" y="8" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${markerColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            ${getActivityIconSvg(permit.typeCode)}
          </svg>
        `;
      } else {
        innerContent = `
          <text x="20" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="${markerColor}">
            ${seqNo}
          </text>
        `;
      }

      const htmlString = `
        <div class="working-area-marker ${isReturned ? 'returned-pulse' : ''}" style="--marker-color: ${markerColor}; z-index: ${isSelected || isReturned ? 1000 : 100}; cursor: pointer; pointer-events: auto;">
          <svg width="${isSelected ? 48 : 32}" height="${isSelected ? 62 : 42}" viewBox="0 0 40 52" style="filter: drop-shadow(0 3px 6px rgba(0,0,0,0.4)); display: block; cursor: pointer;">
            <defs>
              <linearGradient id="pin-grad-${id}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${markerColor}" stop-opacity="1"/>
                <stop offset="100%" stop-color="${darkenColor(markerColor, 20)}" stop-opacity="1"/>
              </linearGradient>
            </defs>
            <path d="M20 0C8.954 0 0 8.954 0 20c0 13.334 20 32 20 32S40 33.334 40 20C40 8.954 31.046 0 20 0z" 
                  fill="url(#pin-grad-${id})" />
            <circle cx="20" cy="18" r="14" fill="white" fill-opacity="0.95" />
            ${innerContent}
          </svg>
        </div>
      `;

      const icon = L.divIcon({
        html: htmlString,
        className: 'working-area-marker-icon',
        iconSize: isSelected ? [48, 62] : [32, 42],
        iconAnchor: isSelected ? [24, 62] : [16, 42],
      });

      const tooltipHtml = `
        <div style="text-align: center; line-height: 1.4; padding: 2px 4px;">
          <strong style="color: var(--primary); font-family: monospace; font-size: 12px;">${permit.no || 'No ID'}</strong><br/>
          <span style="font-size: 11px; color: #444;">${permit.title || 'ไม่มีชื่องาน'}</span>
        </div>
      `;

      let marker = pinnedMarkersRef.current[id];
      if (marker) {
        marker.setLatLng(latlng);
        marker.setIcon(icon);
        marker.setTooltipContent(tooltipHtml);
      } else {
        marker = L.marker(latlng, { icon }).addTo(map);
        marker.bindTooltip(tooltipHtml, {
          direction: 'top',
          offset: [0, -30],
          className: 'working-area-marker-tooltip',
        });
        pinnedMarkersRef.current[id] = marker;
      }

      // Always re-bind the click handler so it captures the freshest `permit` and `id` closures
      marker.off('click');
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (e.originalEvent) {
          e.originalEvent.stopPropagation();
          e.originalEvent.preventDefault();
        }
        
        // Center the map exactly on the clicked marker
        map.flyTo([permit.pinY, permit.pinX], Math.max(map.getZoom(), 17), {
          duration: 0.5,
          easeLinearity: 0.25,
        });

        if (latestProps.current.interactive && latestProps.current.onLocationSelect) {
          latestProps.current.onLocationSelect({
            lat: permit.pinY,
            lng: permit.pinX,
            zoneName: null,
            areaId: permit.areaId,
            permitId: id
          });
        }
      });

      // Draw 15m radius circle for all or just selected? Let's draw for all
      if (pinnedCirclesRef.current[id]) {
        pinnedCirclesRef.current[id].setLatLng(latlng);
        pinnedCirclesRef.current[id].setStyle({
          color: markerColor,
          fillColor: markerColor,
          fillOpacity: isSelected ? 0.2 : 0.08,
          weight: isSelected ? 2 : 1,
        });
      } else {
        const circle = L.circle(latlng, {
          radius: 15,
          color: markerColor,
          fillColor: markerColor,
          fillOpacity: isSelected ? 0.2 : 0.08,
          weight: isSelected ? 2 : 1,
          dashArray: '4, 4',
          interactive: false
        }).addTo(map);
        pinnedCirclesRef.current[id] = circle;
      }
    });
  }, [isMapLoaded, pinnedPermits, selectedPermitId, interactive, onLocationSelect]);

  // Handle map clicks (pin mode only)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isMapLoaded || !map || !interactive || drawMode !== 'pin') return;

    const handleClick = (e) => {
      const { lat, lng } = e.latlng;
      const zone = findZoneAtPoint(lat, lng);

      clearPulseCircles();

      // Determine pulse color from zone or activity
      const markerColor = activityCode
        ? getActivityColor(activityCode)
        : (zone ? darkenColor(zone.color, 15) : '#005BAC');

      // Add CSS pulse rings on the DOM
      addPulseAnimation(map, lat, lng, markerColor);

      // Fly to clicked location
      map.flyTo([lat, lng], Math.max(map.getZoom(), 17), {
        duration: 0.8,
        easeLinearity: 0.25,
      });

      // Callback
      if (latestProps.current.onLocationSelect) {
        latestProps.current.onLocationSelect({
          lat,
          lng,
          zoneName: zone?.name || null,
          areaId: zone?.areaId || null,
          zoneColor: zone?.color || null,
        });
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [isMapLoaded, interactive, drawMode, onLocationSelect, activityCode, createMarkerIcon, clearPulseCircles]);

  // Handle map clicks (polygon mode)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isMapLoaded || !map || !interactive || drawMode !== 'polygon') return;

    const handlePolygonClick = (e) => {
      const { lat, lng } = e.latlng;
      const color = getActivityColor(activityCode);

      // Add point
      polygonPointsRef.current.push({ lat, lng });
      const points = polygonPointsRef.current;

      // Draw a temporary circle marker at the clicked point
      const startMarker = L.circleMarker([lat, lng], {
        radius: 7,
        color: color,
        fillColor: color,
        fillOpacity: 0.5,
        weight: 2,
        className: points.length === 1 ? 'rect-start-pulse' : '',
      }).addTo(map);
      polygonTempLayersRef.current.push(startMarker);

      // Draw line from previous point
      if (points.length > 1) {
        const prev = points[points.length - 2];
        const line = L.polyline([[prev.lat, prev.lng], [lat, lng]], {
          color: color,
          weight: 2,
          dashArray: '6,4',
        }).addTo(map);
        polygonTempLayersRef.current.push(line);
      }

      if (points.length === 4) {
        // 4th click — complete the polygon
        
        // Remove temp layers
        polygonTempLayersRef.current.forEach(layer => {
          if (map.hasLayer(layer)) map.removeLayer(layer);
        });
        polygonTempLayersRef.current = [];

        // Remove previous drawn polygon
        if (drawnPolygonRef.current && map.hasLayer(drawnPolygonRef.current)) {
          map.removeLayer(drawnPolygonRef.current);
        }

        // Draw the polygon
        const latlngs = points.map(p => [p.lat, p.lng]);
        const poly = L.polygon(latlngs, {
          color: color,
          fillColor: color,
          fillOpacity: 0.2,
          weight: 2,
          dashArray: '6,4',
        }).addTo(map);
        drawnPolygonRef.current = poly;

        // Reset points for next drawing
        const finalPoints = [...points];
        polygonPointsRef.current = [];

        // Callback with area detection from centroid
        if (onPolygonDrawn) {
          const centerLat = finalPoints.reduce((sum, p) => sum + p.lat, 0) / 4;
          const centerLng = finalPoints.reduce((sum, p) => sum + p.lng, 0) / 4;
          const zone = findZoneAtPoint(centerLat, centerLng);
          onPolygonDrawn({ points: finalPoints, areaId: zone?.areaId || null });
        }
      }
    };

    map.on('click', handlePolygonClick);
    return () => {
      map.off('click', handlePolygonClick);
      // Clean up temp layers on mode change
      polygonTempLayersRef.current.forEach(layer => {
        if (map.hasLayer(layer)) map.removeLayer(layer);
      });
      polygonTempLayersRef.current = [];
      polygonPointsRef.current = [];
    };
  }, [isMapLoaded, interactive, drawMode, activityCode, onPolygonDrawn]);

  // Render existingPolygon
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isMapLoaded) return;

    // Clean up previous existing polygon layer
    if (existingPolygonLayerRef.current && map.hasLayer(existingPolygonLayerRef.current)) {
      map.removeLayer(existingPolygonLayerRef.current);
      existingPolygonLayerRef.current = null;
    }

    if (!existingPolygon || existingPolygon.length < 3) return;

    const color = getActivityColor(activityCode);
    const latlngs = existingPolygon.map(p => [p.lat, p.lng]);
    const poly = L.polygon(latlngs, {
      color: color,
      fillColor: color,
      fillOpacity: 0.2,
      weight: 2,
      dashArray: '6,4',
    }).addTo(map);
    existingPolygonLayerRef.current = poly;

    return () => {
      if (existingPolygonLayerRef.current && map.hasLayer(existingPolygonLayerRef.current)) {
        map.removeLayer(existingPolygonLayerRef.current);
        existingPolygonLayerRef.current = null;
      }
    };
  }, [isMapLoaded, existingPolygon, activityCode]);

  // Render polygons array
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isMapLoaded) return;

    const allPolygons = [
      ...polygons,
      ...pinnedPermits.filter(p => p.zonePolygon && p.zonePolygon.length >= 3).map(p => ({
        id: p.docId || p.id,
        points: p.zonePolygon,
        typeCode: p.typeCode,
        no: p.no,
        title: p.title,
        status: p.status
      }))
    ];
    const currentIds = new Set(allPolygons.map(p => p.id));

    // Remove old polygon layers
    Object.keys(polygonLayersRef.current).forEach(id => {
      if (!currentIds.has(id)) {
        if (map.hasLayer(polygonLayersRef.current[id])) {
          map.removeLayer(polygonLayersRef.current[id]);
        }
        delete polygonLayersRef.current[id];
      }
    });

    // Add or update polygons
    allPolygons.forEach(p => {
      if (polygonLayersRef.current[p.id] || !p.points || p.points.length < 3) {
        // Already exists or invalid, skip
        return;
      }

      const isReturned = p.status === 'ตีกลับ';
      const color = isReturned ? '#e11d48' : getActivityColor(p.typeCode);
      const latlngs = p.points.map(pt => [pt.lat, pt.lng]);
      const poly = L.polygon(latlngs, {
        color: color,
        fillColor: color,
        fillOpacity: 0.2,
        weight: 2,
        dashArray: '6,4',
      }).addTo(map);

      const tooltipHtml = `
        <div style="text-align: center;">
          <strong style="color: ${color}; font-size: 13px;">${p.no || 'Permit'}</strong>
          <div style="font-size: 11px; color: var(--text-secondary); max-width: 150px; white-space: normal;">
            ${p.title || ''}
          </div>
        </div>
      `;

      poly.bindTooltip(tooltipHtml, {
        direction: 'center',
        className: 'working-area-marker-tooltip',
        opacity: 0.95
      });

      poly.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (latestProps.current.interactive && latestProps.current.onLocationSelect) {
          latestProps.current.onLocationSelect({ permitId: p.id });
        }
      });

      polygonLayersRef.current[p.id] = poly;
    });

    return () => {
      // Don't clean up on every render, let the diffing above handle it
      // We only clean up when the component unmounts
    };
  }, [isMapLoaded, polygons]);

  // Animate pulse rings using Leaflet's circleMarker + CSS
  const addPulseAnimation = useCallback((map, lat, lng, color) => {
    clearPulseCircles();

    // Create 3 expanding pulse rings
    for (let i = 0; i < 3; i++) {
      const pulseCircle = L.circle([lat, lng], {
        radius: 15,
        color: color,
        fillColor: color,
        fillOpacity: 0,
        weight: 2,
        opacity: 0.6,
        className: `pulse-ring pulse-ring-${i}`,
        interactive: false,
      }).addTo(map);

      // Store reference for cleanup (store the Leaflet layer)
      pulseCirclesRef.current.push(pulseCircle);

      // Remove after animation completes (keep last one for subtle ongoing pulse)
      if (i < 2) {
        setTimeout(() => {
          if (map.hasLayer(pulseCircle)) {
            map.removeLayer(pulseCircle);
          }
        }, 3000 + i * 1000);
      }
    }
  }, [clearPulseCircles]);

  // Update marker if selectedLocation changes externally
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedLocation) return;

    const { lat, lng } = selectedLocation;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      const markerColor = activityCode
        ? getActivityColor(activityCode)
        : '#005BAC';
      const marker = L.marker([lat, lng], {
        icon: createMarkerIcon(markerColor),
        zIndexOffset: 1000,
      }).addTo(map);
      markerRef.current = marker;
    }

    if (circleRef.current) {
      circleRef.current.setLatLng([lat, lng]);
    } else {
      const markerColor = activityCode
        ? getActivityColor(activityCode)
        : '#005BAC';
      // Draw 15m radius circle with animation
      const circle = L.circle([lat, lng], {
        radius: 15,
        color: markerColor,
        fillColor: markerColor,
        fillOpacity: 0.12,
        weight: 2,
        opacity: 0.7,
        className: 'radius-circle-15m',
      }).addTo(map);
      circleRef.current = circle;
    }
  }, [selectedLocation, activityCode, createMarkerIcon]);

  // Change tile layer URL when mapType changes
  useEffect(() => {
    if (tileLayerRef.current) {
      tileLayerRef.current.setUrl(mapType === 'satellite' ? SATELLITE_URL : ROADMAP_URL);
    }
  }, [mapType]);

  return (
    <div className="working-area-map-wrapper" style={{ height, position: 'relative' }}>
      <style>{workingAreaMapStyles}</style>
      <div
        ref={mapContainerRef}
        className="working-area-map-container"
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 'var(--radius-lg, 16px)',
          cursor: interactive ? 'crosshair' : 'default',
        }}
      />
      {/* Map Type Toggle */}
      <div className="map-type-toggle-container">
        <button
          type="button"
          className={`map-type-btn ${mapType === 'roadmap' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); setMapType('roadmap'); }}
          title="แผนที่ปกติ"
        >
          <Map size={16} />
          <span>แผนที่</span>
        </button>
        <button
          type="button"
          className={`map-type-btn ${mapType === 'satellite' ? 'active' : ''}`}
          onClick={(e) => { e.preventDefault(); setMapType('satellite'); }}
          title="แผนที่ดาวเทียม"
        >
          <Layers size={16} />
          <span>ดาวเทียม</span>
        </button>
      </div>
    </div>
  );
}

// CSS styles for the map component
const workingAreaMapStyles = `
  /* Map Type Toggle Control */
  .map-type-toggle-container {
    position: absolute;
    bottom: 20px;
    left: 20px;
    z-index: 1000;
    display: flex;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.15);
    overflow: hidden;
    border: 1px solid var(--border, #e2e8f0);
  }

  .map-type-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
    transition: all 0.2s;
  }

  .map-type-btn:hover {
    background: #f8fafc;
    color: #334155;
  }

  .map-type-btn.active {
    background: #eff6ff;
    color: var(--primary, #005BAC);
    font-weight: 600;
  }

  /* Working Area Map Container */
  .working-area-map-wrapper {
    border-radius: var(--radius-lg, 16px);
    overflow: hidden;
    border: 2px solid var(--border, #D0DDE8);
    box-shadow: 0 4px 20px rgba(0,61,115,0.1);
    position: relative;
  }

  .working-area-map-container {
    z-index: 1;
  }

  /* Custom Marker */
  .working-area-marker-icon {
    background: transparent !important;
    border: none !important;
  }

  .working-area-marker {
    animation: markerDrop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    position: relative;
  }

  .marker-bounce-shadow {
    position: absolute;
    bottom: -2px;
    left: 50%;
    transform: translateX(-50%);
    width: 16px;
    height: 4px;
    background: radial-gradient(ellipse, rgba(0,0,0,0.3), transparent);
    border-radius: 50%;
    animation: shadowPulse 0.5s ease forwards;
  }

  @keyframes markerDrop {
    0% {
      opacity: 0;
      transform: translateY(-40px) scale(0.5);
    }
    60% {
      opacity: 1;
      transform: translateY(4px) scale(1.05);
    }
    80% {
      transform: translateY(-2px) scale(0.98);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes shadowPulse {
    0% { opacity: 0; width: 6px; }
    60% { opacity: 0.5; width: 20px; }
    100% { opacity: 1; width: 16px; }
  }

  /* Zone Label Tooltips */
  .zone-label-tooltip {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  .zone-label-tooltip::before {
    display: none !important;
  }

  .zone-label {
    font-family: 'Sarabun', 'Inter', sans-serif;
    font-size: 11px;
    font-weight: 700;
    color: var(--zone-color, #333);
    background: rgba(255, 255, 255, 0.88);
    padding: 2px 8px;
    border-radius: 6px;
    white-space: nowrap;
    text-align: center;
    border: 1.5px solid var(--zone-color, #ccc);
    backdrop-filter: blur(4px);
    box-shadow: 0 1px 4px rgba(0,0,0,0.12);
    line-height: 1.3;
    letter-spacing: 0.02em;
    pointer-events: none;
  }

  /* 15m Radius Circle */
  .radius-circle-15m {
    animation: dash-pulse 2s infinite linear;
  }

  /* Pulse Ring Animations */
  .pulse-ring {
    animation-timing-function: ease-out;
    animation-fill-mode: forwards;
  }

  .pulse-ring-0 {
    animation: pulseExpand 2s 0s ease-out infinite;
  }

  .pulse-ring-1 {
    animation: pulseExpand 2s 0.6s ease-out infinite;
  }

  .pulse-ring-2 {
    animation: pulseExpandSlow 3s 0.3s ease-out infinite;
  }

  @keyframes pulseExpand {
    0% {
      stroke-opacity: 0.7;
      stroke-width: 3;
    }
    50% {
      stroke-opacity: 0.3;
      stroke-width: 1.5;
    }
    100% {
      stroke-opacity: 0;
      stroke-width: 0.5;
    }
  }

  @keyframes pulseExpandSlow {
    0% {
      stroke-opacity: 0.5;
      stroke-width: 2;
    }
    100% {
      stroke-opacity: 0;
      stroke-width: 0.5;
    }
  }

  /* Leaflet overrides for rotation */
  .leaflet-tile-pane {
    will-change: transform;
  }

  .leaflet-zoom-animated {
    will-change: transform;
  }

  /* Marker Hover Tooltip */
  .working-area-marker-tooltip {
    background: white !important;
    border: 1px solid #ccc !important;
    border-radius: 8px !important;
    padding: 6px 10px !important;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
    font-family: 'Sarabun', 'Inter', sans-serif;
  }
  .working-area-marker-tooltip::before {
    border-top-color: #ccc !important;
  }

  /* Rectangle start point pulse */
  .rect-start-pulse {
    animation: rectStartPulse 1.5s ease-in-out infinite;
  }
  @keyframes rectStartPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  /* Returned marker pulse */
  .returned-pulse {
    animation: returnedPulse 2s infinite;
  }
  @keyframes returnedPulse {
    0% { filter: drop-shadow(0 0 0 rgba(225, 29, 72, 0.7)); }
    70% { filter: drop-shadow(0 0 10px rgba(225, 29, 72, 0)); }
    100% { filter: drop-shadow(0 0 0 rgba(225, 29, 72, 0)); }
  }
`;
