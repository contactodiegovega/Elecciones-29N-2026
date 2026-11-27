// Read-only audit of the special's public data and emitted HTML/Flight/JS.
const fs = require('node:fs');
const path = require('node:path');
const WEB = path.resolve(__dirname, '..');
const markers = [
  'leon_poll_audit', 'pp-se-distancia-psoe-cuarto-diputado-por-leon-quedaria-en-aire_206538_102',
  'solo-diez-contiene-en-municipales-debacle-psoe-en-generales_206541_102',
  '"estimates_pct"',
];
function auditLeon(directory) {
  const data = JSON.parse(fs.readFileSync(path.join(WEB, 'public/data/leon_special.json'), 'utf8'));
  const allowed = ['version','as_of','geography_level','province_code','general','regional','candidates','population','census','upl_decision','notes','candidate_details','identity_policy','coverage_notes','municipal_provenance','municipalities'];
  if (Object.keys(data).some(key => !allowed.includes(key)) || allowed.some(key => !(key in data))) throw new Error('Contrato público de León no clasificado.');
  let count = 0;
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (/^(archive|research|leon_special)$/.test(entry.name)) throw new Error(`Archivo interno expuesto: ${file}`);
        scan(file);
      } else {
        if (/^(leon_poll|polls_2026|latest_polls|campaign)/.test(entry.name)) throw new Error(`Recurso retirado expuesto: ${file}`);
        if (/\.(json|txt|html|js|csv|svg|map)$/.test(entry.name)) {
          const content = fs.readFileSync(file, 'utf8');
          if (markers.some(marker => content.includes(marker))) throw new Error(`Evidencia restringida de León en ${file}`);
          count++;
        }
      }
    }
  }
  scan(path.join(WEB, 'public'));
  if (directory) scan(path.resolve(WEB, directory));
  return count;
}
module.exports = { auditLeon };
if (require.main === module) {
  try { console.log(`[León] ${auditLeon(process.argv[2])} archivos públicos/exportados auditados; sin evidencia de sondeos del especial.`); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
