import * as XLSX from 'xlsx';
import { normalizeAreaName } from '../data/areas';

/**
 * Parse uploaded work permit file (XLS, XLSX, CSV)
 * @param {File} file 
 * @returns {Promise<Array>} Array of work permit objects
 */
export async function parseWorkPermitFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array', codepage: 874 }); // Thai encoding
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
        
        const permits = parsePermitRows(rows);
        resolve(permits);
      } catch (err) {
        reject(new Error('ไม่สามารถอ่านไฟล์ได้: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('ไม่สามารถโหลดไฟล์ได้'));
    reader.readAsArrayBuffer(file);
  });
}

function parsePermitRows(rows) {
  if (!rows || rows.length < 2) return [];
  
  // Find header row
  let headerIdx = 0;
  const headerKeywords = ['เลขใบอนุญาต', 'เลขที่ใบ', 'ชื่องาน', 'title', 'no', 'area', 'พื้นที่'];
  for (let i = 0; i < Math.min(5, rows.length); i++) {
    const rowStr = rows[i].join(' ').toLowerCase();
    if (headerKeywords.some(k => rowStr.includes(k))) {
      headerIdx = i;
      break;
    }
  }
  
  const headers = rows[headerIdx].map(h => String(h).trim().toLowerCase());
  
  // Map column indices
  const colMap = {
    no: findColIndex(headers, ['เลขใบอนุญาต', 'เลขที่ใบขออนุญาต', 'no', 'permit no', 'wp no']),
    title: findColIndex(headers, ['ชื่องาน', 'รายละเอียดงาน', 'title', 'description']),
    area: findColIndex(headers, ['พื้นที่', 'area', 'location']),
    owner: findColIndex(headers, ['ผู้ขออนุญาต', 'owner', 'requester']),
    date: findColIndex(headers, ['วันที่', 'date', 'วันที่อนุญาต']),
    status: findColIndex(headers, ['สถานะ', 'status']),
    supervisor: findColIndex(headers, ['ผู้ควบคุมงาน', 'supervisor']),
  };
  
  const permits = [];
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every(cell => !cell)) continue; // skip empty rows
    
    const no = getValue(row, colMap.no);
    if (!no) continue;
    
    const rawArea = getValue(row, colMap.area);
    const areaId = normalizeAreaName(rawArea);
    
    permits.push({
      id: `permit_${i}_${Date.now()}`,
      no: cleanPermitNo(no),
      title: getValue(row, colMap.title),
      typeCode: '', // ไม่ auto-detect — ให้ผู้ควบคุมเลือกเองจาก Searchable Dropdown
      rawArea,
      areaId,
      owner: '',
      date: parseDate(getValue(row, colMap.date)),
      status: getValue(row, colMap.status) || 'รออนุมัติ',
      supervisor: '',
      pinX: null,
      pinY: null,
      riskLevel: null,
      safetyMeasures: [],
      approved: false,
      importedAt: new Date().toISOString(),
    });
  }
  
  return permits;
}

function findColIndex(headers, keywords) {
  for (const kw of keywords) {
    const idx = headers.findIndex(h => h.includes(kw.toLowerCase()));
    if (idx !== -1) return idx;
  }
  return -1;
}

function getValue(row, colIdx) {
  if (colIdx === -1 || colIdx >= row.length) return '';
  const val = row[colIdx];
  return val !== null && val !== undefined ? String(val).trim() : '';
}

function cleanPermitNo(no) {
  return no.replace(/\s+/g, ' ').trim();
}

function parseDate(dateStr) {
  if (!dateStr) return null;
  // Handle various date formats
  const cleaned = dateStr.replace(/[^\d/\-.]/g, '');
  if (!cleaned) return dateStr;
  return dateStr;
}
