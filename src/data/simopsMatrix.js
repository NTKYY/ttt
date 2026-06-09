// SIMOPs Risk Matrix Data
// Extracted from: SIMOPS Metrix for Demo platform.xlsx
// Colors: RED=ห้ามทำพร้อมกัน, ORANGE=ความเสี่ยงสูง, GREEN=ทำได้, WHITE=ไม่เกี่ยวข้อง, NA=ไม่ใช้งาน

export const ACTIVITY_TYPES = [
  { code: 'ESD', id: 1, name: 'Emergency Shutdown', nameEn: 'Emergency Shutdown' },
  { code: 'PSS', id: 2, name: 'หยุดโรงงาน/เริ่มเดินโรงงาน', nameEn: 'Plant Shutdown/Startup' },
  { code: 'RAD', id: 3, name: 'งานฉายรังสี', nameEn: 'Radiography Work' },
  { code: 'EOH', id: 4, name: 'งานเปิดอุปกรณ์/หน้าแปลน - Hydrocarbon', nameEn: 'Equipment Opening - Hydrocarbon' },
  { code: 'EON', id: 5, name: 'งานเปิดอุปกรณ์/หน้าแปลน - Non Hydrocarbon', nameEn: 'Equipment Opening - Non Hydrocarbon' },
  { code: 'CSE', id: 6, name: 'งานในที่อับอากาศ', nameEn: 'Confined Space Entry' },
  { code: 'CRN', id: 7, name: 'งานยก/เคลื่อนย้ายด้วยรถเครนเคลื่อนที่/เฮี๊ยบ', nameEn: 'Crane/Mobile Lifting' },
  { code: 'EXC', id: 8, name: 'งานขุดเจาะ', nameEn: 'Excavation/Drilling' },
  { code: 'CWK', id: 9, name: 'งาน Cold Work', nameEn: 'Cold Work' },
  { code: 'HAZ', id: 10, name: 'งานใช้สารเคมีอันตราย', nameEn: 'Hazardous Chemical Work' },
  { code: 'HW1', id: 11, name: 'งาน Hot Work Class I', nameEn: 'Hot Work Class I' },
  { code: 'HPJ', id: 12, name: 'งาน High Pressure Water Jet', nameEn: 'High Pressure Water Jet' },
  { code: 'LPT', id: 13, name: 'งานทดสอบแรงดัน Leak and Pressure Test', nameEn: 'Leak and Pressure Test' },
  { code: 'MLF', id: 14, name: 'งานยกเคลื่อนย้ายด้วยแรงคน', nameEn: 'Manual Lifting' },
  { code: 'HW2', id: 15, name: 'งาน Hot Work Class II', nameEn: 'Hot Work Class II' },
  { code: 'SCF', id: 16, name: 'งานติดตั้ง/รื้อถอนนั่งร้าน', nameEn: 'Scaffolding Installation/Removal' },
  { code: 'SCC', id: 17, name: 'งานติดตั้ง/รื้อถอนนั่งร้านภายในที่อับอากาศ', nameEn: 'Scaffolding in Confined Space' },
  { code: 'INS', id: 18, name: 'งานติดตั้ง/รื้อถอน Insulation', nameEn: 'Insulation Installation/Removal' },
  { code: 'WAH', id: 19, name: 'งานบนที่สูง', nameEn: 'Working at Height' },
  { code: 'RPA', id: 20, name: 'งาน Rope Access', nameEn: 'Rope Access' },
  { code: 'CCT', id: 21, name: 'งาน Cold Cut', nameEn: 'Cold Cut' },
  { code: 'PIG', id: 22, name: 'งาน Run PIG', nameEn: 'Run PIG' },
  { code: 'ELE', id: 23, name: 'งานที่เกี่ยวข้องกับระบบไฟฟ้า', nameEn: 'Electrical System Work' },
  { code: 'CTL', id: 24, name: 'งานที่เกี่ยวข้องกับระบบควบคุม', nameEn: 'Control System Work' },
  { code: 'PEW', id: 25, name: 'งานที่เกี่ยวข้องกับอุปกรณ์แรงดัน', nameEn: 'Pressure Equipment Work' },
];

// Risk levels
export const RISK_LEVELS = {
  RED: 'red',       // FFFF0000 - High Risk: ห้ามทำพร้อมกัน
  ORANGE: 'orange', // FFFFC000 - Medium-High Risk: ต้องมีมาตรการพิเศษ >0
  GREEN: 'green',   // FF00B050 - Low Risk: ทำได้
  WHITE: 'white',   // theme:0 - ไม่มีข้อกำหนดพิเศษ
  BLACK: 'black',   // theme:1 - งานเดียวกัน (diagonal)
  NA: 'na',         // N/A - ไม่เกี่ยวข้อง
};

// Risk descriptions
export const RISK_DESCRIPTIONS = {
  red: {
    label: 'ความเสี่ยงสูงมาก',
    labelEn: 'High Risk',
    description: 'มีโอกาสเกิดอุบัติเหตุถึงขั้นเสียชีวิต เกิดเพลิงไหม้หรือระเบิด ห้ามทำงานพร้อมกัน (ต้องมีอย่างน้อย 1 มาตรการ)',
    color: '#EE0000',
    bgColor: '#FFF0F0',
    borderColor: '#CC0000',
    requiresMeasures: true,
    minMeasures: 1,
  },
  orange: {
    label: 'ความเสี่ยงสูง',
    labelEn: 'Medium-High Risk',
    description: 'ต้องมีมาตรการป้องกันเพิ่มเติมอย่างน้อย 1 มาตรการ ก่อนอนุมัติให้ทำงาน',
    color: '#FFC000',
    bgColor: '#FFFBF0',
    borderColor: '#E6AA00',
    requiresMeasures: true,
    minMeasures: 1,
  },
  green: {
    label: 'ความเสี่ยงต่ำ',
    labelEn: 'Low Risk',
    description: 'สามารถทำงานพร้อมกันได้ตามมาตรฐานปกติ',
    color: '#00B050',
    bgColor: '#F0FFF4',
    borderColor: '#009040',
    requiresMeasures: false,
    minMeasures: 0,
  },
  white: {
    label: 'ไม่มีข้อกำหนดพิเศษ',
    labelEn: 'No Special Requirement',
    description: 'ทำงานได้ตามปกติ ไม่จำเป็นต้องมีมาตรการพิเศษ',
    color: '#FFFFFF',
    bgColor: '#FFFFFF',
    borderColor: '#DDDDDD',
    requiresMeasures: false,
    minMeasures: 0,
  },
  black: {
    label: 'งานประเภทเดียวกัน',
    labelEn: 'Same Activity Type',
    description: 'งานประเภทเดียวกัน',
    color: '#000000',
    bgColor: '#F5F5F5',
    borderColor: '#999999',
    requiresMeasures: false,
    minMeasures: 0,
  },
  na: {
    label: 'ไม่ใช้งาน',
    labelEn: 'Not Applicable',
    description: 'N/A - ไม่สามารถนำมาใช้ประเมินร่วมกันได้',
    color: '#AAAAAA',
    bgColor: '#F5F5F5',
    borderColor: '#CCCCCC',
    requiresMeasures: false,
    minMeasures: 0,
  },
};

// SIMOPs Risk Matrix - Row (new work) x Column (existing work)
// Extracted from Excel: SIMOPS Metrix for Demo platform.xlsx
// Row = งานที่ขออนุญาต (New Work), Column = งานที่กำลังดำเนินการอยู่ (Existing Work)
// Codes: A-Y (25 activity types)
// Values: 'red', 'orange', 'green', 'white', 'black', 'na'

const R = 'red';
const O = 'orange';
const G = 'green';
const W = 'white';
const B = 'black'; // diagonal (same type)
const N = 'na';

// Matrix[row_code][col_code] = risk level
// Row = new work being requested, Col = existing active work in same area
export const SIMOPS_MATRIX = {
  ESD: [ B, N, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R ],
  PSS: [ N, B, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R ],
  RAD: [ R, R, B, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R ],
  EOH: [ R, R, R, B, G, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R, R ],
  EON: [ R, R, R, G, B, G, G, G, G, G, O, O, G, G, O, G, G, G, G, O, O, O, O, O, R ],
  CSE: [ R, R, R, R, G, B, O, O, G, O, O, O, R, G, O, R, O, R, O, O, O, O, O, O, R ],
  CRN: [ R, R, R, R, O, O, B, O, O, O, O, O, O, O, O, O, O, O, O, O, O, O, O, O, R ],
  EXC: [ R, R, R, R, O, O, O, B, G, O, O, O, O, O, O, N, G, G, G, O, G, N, O, O, R ],
  CWK: [ R, R, R, R, G, G, O, G, B, G, G, G, G, O, G, G, R, G, G, G, G, G, G, G, G ],
  HAZ: [ R, R, R, R, O, O, O, O, G, B, O, O, O, O, O, O, R, O, O, O, O, O, O, O, O ],
  HW1: [ R, R, R, R, O, O, O, O, G, O, B, O, O, O, O, O, R, O, O, O, O, O, O, O, R ],
  HPJ: [ R, R, R, R, O, O, O, O, G, O, O, B, O, O, O, O, R, O, O, O, O, O, O, O, O ],
  LPT: [ R, R, R, R, O, R, O, O, O, O, O, O, B, O, O, O, R, O, O, O, O, O, O, O, O ],
  MLF: [ R, R, R, R, G, G, G, G, G, O, O, O, O, B, G, O, R, O, O, O, O, O, O, O, O ],
  HW2: [ R, R, R, R, O, O, O, O, G, O, O, O, O, G, B, O, R, O, O, O, O, O, O, O, O ],
  SCF: [ R, R, R, R, G, R, O, N, G, O, O, O, O, O, O, B, N, O, N, O, N, O, O, O, O ],
  SCC: [ R, R, R, R, G, O, O, N, R, R, R, R, R, R, R, N, B, O, N, O, N, O, O, O, O ],
  INS: [ R, R, R, R, G, R, O, G, G, O, O, O, O, O, O, O, O, B, O, O, O, O, O, O, O ],
  WAH: [ R, R, R, R, G, O, O, G, G, O, O, O, O, O, O, N, N, O, B, O, N, N, O, O, O ],
  RPA: [ R, R, R, R, O, O, O, O, G, O, O, O, O, O, O, N, N, O, O, B, N, N, O, O, O ],
  CCT: [ R, R, R, R, O, O, O, G, G, O, O, O, O, O, O, N, N, O, N, N, B, N, O, O, O ],
  PIG: [ R, R, R, R, O, O, O, N, G, O, O, O, O, O, O, O, O, O, N, N, N, B, O, O, O ],
  ELE: [ R, R, R, R, O, O, O, O, G, O, O, O, O, O, O, O, O, O, O, O, O, O, B, O, O ],
  CTL: [ R, R, R, R, O, O, O, O, G, O, O, O, O, O, O, O, O, O, O, O, O, O, O, B, O ],
  PEW: [ R, R, R, R, R, R, R, R, G, O, R, O, O, O, O, O, O, O, O, O, O, O, O, O, B ],
};

const CODES = ['ESD','PSS','RAD','EOH','EON','CSE','CRN','EXC','CWK','HAZ','HW1','HPJ','LPT','MLF','HW2','SCF','SCC','INS','WAH','RPA','CCT','PIG','ELE','CTL','PEW'];

/**
 * Get risk level between two activity types
 * @param {string} newWorkCode - Code of new work being requested
 * @param {string} existingWorkCode - Code of existing active work
 * @returns {string} Risk level: 'red', 'orange', 'green', 'white', 'black', 'na'
 */
export function getRiskLevel(newWorkCode, existingWorkCode) {
  const row = SIMOPS_MATRIX[newWorkCode];
  if (!row) return 'white';
  const colIndex = CODES.indexOf(existingWorkCode);
  if (colIndex === -1) return 'white';
  return row[colIndex] || 'white';
}

/**
 * Get highest risk level from multiple existing works
 * @param {string} newWorkCode - Code of new work being requested
 * @param {string[]} existingWorkCodes - Codes of all existing active works in the area
 * @returns {{ level: string, conflicts: Array }} Highest risk level and conflict list
 */
export function assessRisk(newWorkCode, existingWorkCodes) {
  const priority = { red: 4, orange: 3, green: 2, white: 1, na: 0, black: 0 };
  let highestLevel = 'white';
  const conflicts = [];

  for (const existingCode of existingWorkCodes) {
    const level = getRiskLevel(newWorkCode, existingCode);
    if (level !== 'na' && level !== 'white') {
      const existingActivity = ACTIVITY_TYPES.find(a => a.code === existingCode);
      conflicts.push({ code: existingCode, name: existingActivity?.name || existingCode, level });
    }
    if (priority[level] > priority[highestLevel]) {
      highestLevel = level;
    }
  }

  return { level: highestLevel, conflicts };
}

export { CODES };
