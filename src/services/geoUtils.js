/**
 * Geographic utility functions for SIMOPs multi-pin permit system.
 * Pure JavaScript — no React dependencies.
 */

/**
 * คำนวณระยะทางระหว่างจุดสองจุดบนพื้นโลก (Haversine formula)
 * Calculates the distance in meters between two geographic coordinates.
 *
 * @param {number} lat1 - Latitude of point 1 (degrees)
 * @param {number} lon1 - Longitude of point 1 (degrees)
 * @param {number} lat2 - Latitude of point 2 (degrees)
 * @param {number} lon2 - Longitude of point 2 (degrees)
 * @returns {number} Distance in meters
 */
export function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in metres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * หาระยะทางที่สั้นที่สุดระหว่างสองกลุ่มของ pin points
 * Returns the minimum distance (in meters) between any point in set A
 * and any point in set B. Used for multi-pin conflict detection.
 *
 * @param {{lat: number, lng: number}[]} pinPointsA - First set of pin points
 * @param {{lat: number, lng: number}[]} pinPointsB - Second set of pin points
 * @returns {number} Minimum distance in meters, or Infinity if either set is empty
 */
export function getMinDistanceBetweenPinSets(pinPointsA, pinPointsB) {
  if (!pinPointsA?.length || !pinPointsB?.length) return Infinity;

  let minDist = Infinity;
  for (const a of pinPointsA) {
    for (const b of pinPointsB) {
      const d = getDistanceMeters(a.lat, a.lng, b.lat, b.lng);
      if (d < minDist) minDist = d;
    }
  }
  return minDist;
}

/**
 * ตรวจสอบว่ารัศมีของ pin ทั้งสองกลุ่มซ้อนทับกันหรือไม่
 * Checks if the areas (circles of `radiusMeters`) of any point in set A 
 * overlap with the areas of any point in set B.
 * Two circles of radius R overlap if the distance between their centers is <= 2 * R.
 *
 * @param {{lat: number, lng: number}[]} pinPointsA - First set of pin points
 * @param {{lat: number, lng: number}[]} pinPointsB - Second set of pin points
 * @param {number} [radiusMeters=15] - Radius of each pin's working area in meters
 * @returns {{ isWithinRadius: boolean, minDistance: number }}
 */
export function checkProximity(pinPointsA, pinPointsB, radiusMeters = 15) {
  const minDistance = getMinDistanceBetweenPinSets(pinPointsA, pinPointsB);
  // Areas overlap if distance between centers is <= radiusA + radiusB (which is radiusMeters * 2)
  return {
    isWithinRadius: minDistance <= (radiusMeters * 2),
    minDistance,
  };
}

/**
 * ดึงข้อมูล pin points จาก permit object
 * Extracts an array of {lat, lng} from a permit object.
 * Handles both the old single-pin format (pinX/pinY) and the new
 * multi-pin format (pinPoints array).
 *
 * - Old format: permit.pinX = longitude, permit.pinY = latitude
 *   → returns [{lat: permit.pinY, lng: permit.pinX}]
 * - New format: permit.pinPoints = [{lat, lng}, ...]
 *   → returns as-is
 * - If both exist, prefers pinPoints.
 *
 * @param {object} permit - Permit object
 * @returns {{lat: number, lng: number}[]} Array of pin points (empty if none set)
 */
export function pinPointsFromPermit(permit) {
  if (!permit) return [];

  // Prefer new multi-pin format
  if (Array.isArray(permit.pinPoints) && permit.pinPoints.length > 0) {
    return permit.pinPoints;
  }

  // Fall back to old single-pin format (pinX = lng, pinY = lat)
  if (permit.pinX != null && permit.pinY != null) {
    return [{ lat: permit.pinY, lng: permit.pinX }];
  }

  return [];
}

/**
 * คำนวณจุดศูนย์กลาง (centroid) ของกลุ่ม pin points
 * Returns the centroid {lat, lng} of an array of pin points.
 * Used for map centering.
 *
 * @param {{lat: number, lng: number}[]} pinPoints - Array of pin points
 * @returns {{lat: number, lng: number} | null} Centroid point, or null if array is empty
 */
export function getCentroid(pinPoints) {
  if (!pinPoints?.length) return null;

  const sum = pinPoints.reduce(
    (acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / pinPoints.length,
    lng: sum.lng / pinPoints.length,
  };
}

/**
 * คำนวณระยะทางสูงสุดระหว่าง pin สองจุดใดก็ได้ในกลุ่ม
 * Returns the maximum distance in meters between any two points in the array.
 * Used to show how spread out the pins are.
 *
 * @param {{lat: number, lng: number}[]} pinPoints - Array of pin points
 * @returns {number} Maximum span distance in meters, or 0 if fewer than 2 points
 */
export function getTotalSpan(pinPoints) {
  if (!pinPoints || pinPoints.length < 2) return 0;

  let maxDist = 0;
  for (let i = 0; i < pinPoints.length; i++) {
    for (let j = i + 1; j < pinPoints.length; j++) {
      const d = getDistanceMeters(
        pinPoints[i].lat, pinPoints[i].lng,
        pinPoints[j].lat, pinPoints[j].lng
      );
      if (d > maxDist) maxDist = d;
    }
  }
  return maxDist;
}

/**
/**
 * คำนวณ Bounding Box ของรูปหลายเหลี่ยม
 * Returns the { southWest, northEast } bounding box for an array of points.
 *
 * @param {{lat: number, lng: number}[]} polygon - Array of polygon points
 * @returns {{southWest: {lat, lng}, northEast: {lat, lng}} | null}
 */
export function getPolygonBoundingBox(polygon) {
  if (!polygon || polygon.length === 0) return null;
  
  let minLat = Infinity, minLng = Infinity;
  let maxLat = -Infinity, maxLng = -Infinity;

  for (const p of polygon) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lng < minLng) minLng = p.lng;
    if (p.lng > maxLng) maxLng = p.lng;
  }

  return {
    southWest: { lat: minLat, lng: minLng },
    northEast: { lat: maxLat, lng: maxLng }
  };
}

/**
 * ตรวจสอบว่า Bounding Box ของสอง Polygon ซ้อนทับกันหรือไม่
 * Checks if the bounding boxes of two polygons overlap.
 * Used as a fast, conservative proxy for polygon intersection in risk assessment.
 *
 * @param {{lat: number, lng: number}[]} polyA
 * @param {{lat: number, lng: number}[]} polyB
 * @returns {boolean}
 */
export function polygonsOverlap(polyA, polyB) {
  const boxA = getPolygonBoundingBox(polyA);
  const boxB = getPolygonBoundingBox(polyB);
  if (!boxA || !boxB) return false;

  // No overlap if one is entirely left, right, above, or below the other
  if (boxA.northEast.lng < boxB.southWest.lng || boxB.northEast.lng < boxA.southWest.lng) return false;
  if (boxA.northEast.lat < boxB.southWest.lat || boxB.northEast.lat < boxA.southWest.lat) return false;
  return true;
}

/**
 * ตรวจสอบว่าจุด (pin) อยู่ภายใน Polygon หรือไม่ (Ray-casting algorithm)
 * Checks if a point falls within a polygon.
 *
 * @param {{lat: number, lng: number}} point
 * @param {{lat: number, lng: number}[]} polygon
 * @returns {boolean}
 */
export function pointInPolygon(point, polygon) {
  if (!point || !polygon || polygon.length < 3) return false;
  
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng, yi = polygon[i].lat;
    const xj = polygon[j].lng, yj = polygon[j].lat;
    
    const intersect = ((yi > point.lat) !== (yj > point.lat))
        && (point.lng < (xj - xi) * (point.lat - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  
  return inside;
}

/**
 * ตรวจสอบว่า pin points หรือ polygon ของสอง permit ซ้อนทับกันหรือไม่
 * Unified proximity/overlap check that handles both pin-based and polygon-based permits.
 *
 * @param {object} permitA - Permit with either pinPoints or zonePolygon
 * @param {object} permitB - Permit with either pinPoints or zonePolygon  
 * @param {number} [radiusMeters=15] - Radius for pin-based proximity check
 * @returns {boolean} true if the work areas overlap
 */
export function checkPermitOverlap(permitA, permitB, radiusMeters = 15) {
  const pinsA = pinPointsFromPermit(permitA);
  const pinsB = pinPointsFromPermit(permitB);
  const polyA = permitA.zonePolygon || null;
  const polyB = permitB.zonePolygon || null;

  // Case 1: Both have polygons
  if (polyA && polyB) {
    return polygonsOverlap(polyA, polyB);
  }

  // Case 2: A has polygon, B has pins
  if (polyA && pinsB.length > 0) {
    return pinsB.some(p => pointInPolygon(p, polyA));
  }

  // Case 3: A has pins, B has polygon
  if (pinsA.length > 0 && polyB) {
    return pinsA.some(p => pointInPolygon(p, polyB));
  }

  // Case 4: Both have pins (original behavior)
  if (pinsA.length > 0 && pinsB.length > 0) {
    return checkProximity(pinsA, pinsB, radiusMeters).isWithinRadius;
  }

  return false;
}
