// Area configuration with map images
export const AREAS = [
  {
    id: 'gppp',
    name: 'GPPP',
    nameEn: 'Gas Pipe Processing Plant',
    mapImage: '/images/Map - GPPP.png',
    mapImageBlank: '/images/Map - GPPP (ไม่ระบุพื้นที่).png',
    color: '#4CAF50',
    password: '1423',
    fullMapPolygon: '20,10 40,10 40,30 20,30',
    centroid: { x: 30, y: 20 },
  },
  {
    id: 'gsp1_process',
    name: 'GSP#1 Process',
    nameEn: 'GSP#1 Process Area',
    mapImage: '/images/Map - GSP1 Process.png',
    mapImageBlank: '/images/Map - GSP1 Process (ไม่ระบุพื้นที่).png',
    color: '#E91E63',
    password: '5921',
    fullMapPolygon: '45,10 65,10 65,25 45,25',
    centroid: { x: 55, y: 17 },
    subAreas: [
      { id: 'zone_1', name: 'Zone 1', rect: { x: 20, y: 20, width: 30, height: 60 } },
      { id: 'zone_2', name: 'Zone 2', rect: { x: 55, y: 20, width: 30, height: 60 } }
    ]
  },
  {
    id: 'gsp1_utility',
    name: 'GSP#1 Utility',
    nameEn: 'GSP#1 Utility Area',
    mapImage: '/images/Map - GSP1 Utillity.png',
    mapImageBlank: '/images/Map - GSP1 Utillity (ไม่ระบุพื้นที่).png',
    color: '#9C27B0',
    password: '8304',
    fullMapPolygon: '70,10 90,10 90,25 70,25',
    centroid: { x: 80, y: 17 },
    subAreas: [
      { id: 'util_1', name: 'Utility 1', rect: { x: 10, y: 30, width: 80, height: 40 } }
    ]
  },
  {
    id: 'gsp2',
    name: 'GSP#2',
    nameEn: 'GSP#2 Area',
    mapImage: '/images/Map - GSP2 zoom in.png',
    mapImageBlank: '/images/Map - GSP2 (ไม่ระบุพื้นที่).png',
    color: '#2196F3',
    password: '2756',
    fullMapPolygon: '20,35 40,35 40,45 20,45',
    centroid: { x: 30, y: 40 },
    subAreas: [
      { id: 'zone_a', name: 'Zone A', rect: { x: 15, y: 15, width: 70, height: 30 } },
      { id: 'zone_b', name: 'Zone B', rect: { x: 15, y: 55, width: 70, height: 30 } }
    ]
  },
  {
    id: 'gsp3',
    name: 'GSP#3',
    nameEn: 'GSP#3 Area',
    mapImage: '/images/Map - GSP3.png',
    mapImageBlank: '/images/Map - GSP3 (ไม่ระบุพื้นที่).png',
    color: '#FF9800',
    password: '4198',
    fullMapPolygon: '45,30 65,30 65,45 45,45',
    centroid: { x: 55, y: 37 },
    subAreas: [
      { id: 'area_1', name: 'Area 1', rect: { x: 20, y: 20, width: 60, height: 60 } }
    ]
  },
  {
    id: 'gsp5',
    name: 'GSP#5',
    nameEn: 'GSP#5 Area',
    mapImage: '/images/Map - GSP5.png',
    mapImageBlank: '/images/Map - GSP5 (ไม่ระบุพื้นที่).png',
    color: '#795548',
    password: '6032',
    fullMapPolygon: '20,40 40,40 40,60 20,60',
    centroid: { x: 30, y: 50 },
    subAreas: [
      { id: 'zone_a', name: 'Zone A', rect: { x: 10, y: 10, width: 30, height: 20 } },
      { id: 'zone_b', name: 'Zone B', rect: { x: 50, y: 10, width: 40, height: 25 } },
      { id: 'zone_c', name: 'Zone C', rect: { x: 15, y: 40, width: 35, height: 15 } },
      { id: 'zone_d', name: 'Zone D', rect: { x: 60, y: 50, width: 20, height: 30 } },
      { id: 'main_substation', name: 'Main Substation', rect: { x: 10, y: 70, width: 25, height: 20 } }
    ],
  },
  {
    id: 'gsp6',
    name: 'GSP#6',
    nameEn: 'GSP#6 Area',
    mapImage: '/images/Map - GSP6.png',
    mapImageBlank: '/images/Map - GSP6 (ไม่ระบุพื้นที่).png',
    color: '#607D8B',
    password: '7815',
    fullMapPolygon: '20,50 40,50 40,70 20,70',
    centroid: { x: 30, y: 60 },
    subAreas: [
      { id: 'north', name: 'North Zone', rect: { x: 10, y: 10, width: 80, height: 35 } },
      { id: 'south', name: 'South Zone', rect: { x: 10, y: 55, width: 80, height: 35 } }
    ]
  },
  {
    id: 'tank_farm',
    name: 'Tank Farm',
    nameEn: 'Tank Farm Area',
    mapImage: '/images/Map - Tank Farm.png',
    mapImageBlank: '/images/Map - Tank Farm (ไม่ระบุพื้นที่).png',
    color: '#FF5722',
    password: '9247',
    fullMapPolygon: '45,50 65,50 65,70 45,70',
    centroid: { x: 55, y: 60 },
    subAreas: [
      { id: 'tank_1', name: 'Tank 1-5', rect: { x: 10, y: 10, width: 40, height: 40 } },
      { id: 'tank_2', name: 'Tank 6-10', rect: { x: 50, y: 50, width: 40, height: 40 } }
    ]
  },
  {
    id: 'esp',
    name: 'ESP',
    nameEn: 'Ethane Separation Plant',
    mapImage: '/images/Map - ESP.png',
    mapImageBlank: '/images/Map - ESP (ไม่ระบุพื้นที่).png',
    color: '#009688',
    password: '3680',
    fullMapPolygon: '70,55 90,55 90,75 70,75',
    centroid: { x: 80, y: 65 },
    subAreas: [
      { id: 'esp_main', name: 'ESP Main', rect: { x: 20, y: 20, width: 60, height: 60 } }
    ]
  },
  {
    id: 'cwwtp',
    name: 'CWWTP',
    nameEn: 'Central Wastewater Treatment Plant',
    mapImage: '/images/Map - CWWTP.png',
    mapImageBlank: '/images/Map - CWWTP (ไม่ระบุพื้นที่).png',
    color: '#3F51B5',
    password: '5179',
    fullMapPolygon: '45,75 65,75 65,90 45,90',
    centroid: { x: 55, y: 82 },
    subAreas: [
      { id: 'water_pond', name: 'Water Pond', rect: { x: 10, y: 10, width: 80, height: 80 } }
    ]
  },
];

// Area name aliases for mapping from work permit data
export const AREA_ALIASES = {
  'gppp': 'gppp',
  'gsp#7': 'gppp', // GPPP includes GSP#7 area
  'gsp1_process': 'gsp1_process',
  'gsp1 process': 'gsp1_process',
  'gsp#1 process': 'gsp1_process',
  'gsp1_u': 'gsp1_utility',
  'gsp1_utility': 'gsp1_utility',
  'gsp#1 utility': 'gsp1_utility',
  'gsp1 utility': 'gsp1_utility',
  'gsp2': 'gsp2',
  'gsp#2': 'gsp2',
  'gsp3': 'gsp3',
  'gsp#3': 'gsp3',
  'gsp5': 'gsp5',
  'gsp#5': 'gsp5',
  'gsp6': 'gsp6',
  'gsp#6': 'gsp6',
  'tank_farm': 'tank_farm',
  'tank farm': 'tank_farm',
  'esp': 'esp',
  'cwwtp': 'cwwtp',
};

export function getAreaById(id) {
  return AREAS.find(a => a.id === id);
}

export function normalizeAreaName(rawArea) {
  if (!rawArea) return null;
  const key = rawArea.toLowerCase().trim();
  return AREA_ALIASES[key] || key;
}
