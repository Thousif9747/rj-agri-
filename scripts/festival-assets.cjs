// Rebuild native and web install assets from the same vector composition.
const fs = require('fs');
const sharp = require(process.env.SHARP_MODULE || 'sharp');
async function main() {
  const logo = fs.readFileSync('frontend/public/icons/logo-512x512.png').toString('base64');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="#123e2b"/>
    <circle cx="256" cy="256" r="208" fill="#fffaf0" stroke="#eeb64b" stroke-width="10"/>
    <image x="112" y="96" width="288" height="288" xlink:href="data:image/png;base64,${logo}"/>
    <path d="M75 125 Q256 45 437 125" fill="none" stroke="#eab84f" stroke-width="5"/>
    ${[112,160,208,256,304,352,400].map((x,i)=>`<ellipse cx="${x}" cy="${i===0||i===6?126:i===1||i===5?107:95}" rx="10" ry="16" fill="${i%2?'#ed8b26':'#f4ba3d'}"/>`).join('')}
    <path d="M202 375 Q256 434 310 375 Z" fill="#bf5b24" stroke="#f0bc50" stroke-width="4"/>
    <path d="M256 370 C231 354 247 329 260 313 C263 340 286 353 256 370Z" fill="#ffbe37"/>
    <path d="M256 368 Q247 355 258 341 Q267 359 256 368" fill="#fff0ac"/>
    ${[[106,260],[406,260],[161,357],[351,357]].map(([x,y])=>`<path d="M${x} ${y-12}l4 8 8 4-8 4-4 8-4-8-8-4 8-4Z" fill="#f6ca6a"/>`).join('')}
  </svg>`;
  fs.writeFileSync('frontend/public/icons/festival-2026.svg', svg);
  for(const size of [192,512]) await sharp(Buffer.from(svg)).resize(size,size).png().toFile(`frontend/public/icons/festival-2026-${size}.png`);
  for(const [density,size] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})) {
    for(const name of ['ic_launcher','ic_maskable']) await sharp(Buffer.from(svg)).resize(size,size).png().toFile(`app/src/main/res/mipmap-${density}/${name}.png`);
  }
  await sharp(Buffer.from(svg)).png().toFile('store_icon.png');
}
main().catch(e=>{console.error(e);process.exit(1)});
