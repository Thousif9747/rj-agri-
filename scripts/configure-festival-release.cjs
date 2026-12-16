const fs = require('fs');
for (const file of ['twa-manifest.json', 'android/twa-manifest.json']) {
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  manifest.iconUrl = 'https://rjagrimart.com/icons/festival-2026-512.png';
  manifest.maskableIconUrl = manifest.iconUrl;
  manifest.appVersionCode = 4;
  manifest.appVersionName = '1.0.3';
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
}
const file = 'app/src/main/res/raw/web_app_manifest.json';
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
manifest.icons = [
  {src:'icons/festival-2026-192.png', sizes:'192x192', type:'image/png'},
  {src:'icons/festival-2026-512.png', sizes:'512x512', type:'image/png', purpose:'any maskable'},
];
fs.writeFileSync(file, JSON.stringify(manifest) + '\n');
const html = 'frontend/index.html';
fs.writeFileSync(html, fs.readFileSync(html, 'utf8')
  .replaceAll('logo-192x192.png', 'festival-2026-192.png')
  .replaceAll('logo-512x512.png', 'festival-2026-512.png')
  .replaceAll('?v=3', '?v=4'));
