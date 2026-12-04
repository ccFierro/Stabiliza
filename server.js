import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const allowed = new Set(['index.html', 'pivot.html', 'styles.css', 'app.js', 'physics.js', 'input-source.js', 'scopes.js', 'workspace-ui.js', 'lab.html', 'lab.js', 'plants.js', 'plant-scenes.js', 'update.html', 'update.css', 'update.js']);
export function createLocalServer() {
return http.createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'gallery.html';
  if (!allowed.has(name) && !['link-diagnostics.js','activity-ui.js','assets/stblz.svg','assets/stblz.png','physics-status.js','auto-settings.js','signal-overview.js','scene-view.js','parameter-help.js','assessment-ui.js','control-assessment.js','gallery.html','gallery.js','gallery.css','exercises.html','exercises.js','exercises.css','exercise-models.js','stability.html','stability.css','stability.js'].includes(name)) { res.writeHead(404); res.end('No encontrado'); return; }
  try {
    const data = await readFile(path.join(root, name));
    const ext=path.extname(name),contentType=ext==='.svg'?'image/svg+xml':ext==='.png'?'image/png':`${types[ext]}; charset=utf-8`;
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" });
    res.end(data);
  } catch { res.writeHead(500); res.end('No se pudo abrir el archivo'); }
});
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const server = createLocalServer();
const port=Number(process.argv.find(arg=>arg.startsWith('--port='))?.slice(7)||3000);
server.listen(port, '127.0.0.1', () => console.log(`Laboratorio local: http://127.0.0.1:${port}`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
}
