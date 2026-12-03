// One-time asset generation. Pass an installed sharp module path; outputs are committed assets.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const {default:sharp} = await import(pathToFileURL(process.argv[2]).href);
const icon = await readFile('public/icon.svg');
for (const [name,size] of [['favicon-32',32],['apple-touch-icon',180],['icon-192',192],['icon-512',512]]) {
  await sharp(icon).resize(size,size).png().toFile(`public/${name}.png`);
}
// A PNG-backed ICO is supported by modern browsers; SVG remains preferred.
const png = await sharp(icon).resize(32,32).png().toBuffer();
const header = Buffer.alloc(22); header.writeUInt16LE(1,2); header.writeUInt16LE(1,4);
header[6]=32;header[7]=32;header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);
header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18);
await writeFile('public/favicon.ico',Buffer.concat([header,png]));
await sharp(await readFile('public/social-preview.svg')).png().toFile('public/social-preview.png');
