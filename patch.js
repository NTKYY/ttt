const fs = require('fs');
const file = 'src/components/shared/WorkingAreaMap.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add interactive click to polygons
content = content.replace(
  /poly\.bindTooltip\(tooltipHtml, \{[\s\S]*?\}\);/,
  `poly.bindTooltip(tooltipHtml, {
        direction: 'center',
        className: 'working-area-marker-tooltip',
        opacity: 0.95
      });

      if (interactive && onLocationSelect) {
        poly.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          onLocationSelect({ permitId: p.id });
        });
      }`
);

// 2. Also extract polygons from pinnedPermits
content = content.replace(
  /const currentIds = new Set\(polygons\.map\(p => p\.id\)\);/,
  `const allPolygons = [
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
    const currentIds = new Set(allPolygons.map(p => p.id));`
);

content = content.replace(
  /polygons\.forEach\(p => \{/,
  `allPolygons.forEach(p => {`
);

content = content.replace(
  /const color = getActivityColor\(p\.typeCode\);/,
  `const isReturned = p.status === 'ตีกลับ';
      const color = isReturned ? '#e11d48' : getActivityColor(p.typeCode);`
);

fs.writeFileSync(file, content);
console.log('patched WorkingAreaMap.jsx');
