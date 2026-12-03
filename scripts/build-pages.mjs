import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { PUBLIC_PAGES, PRIVATE_PAGES, DYNAMIC_PAGES, SITE_URL, pageMetadata } from '../src/data/pageMetadata.mjs';

const template = (await readFile('dist/index.html','utf8'))
  .replace(/<meta (?:name="(?:robots|twitter:title|twitter:description)"|property="og:url")[^>]*>/g,'')
  .replace(/<link rel="canonical"[^>]*>/g,'');
const escape = value => value.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function html(meta) {
  return template.replace(/<title>.*?<\/title>/,`<title>${escape(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${escape(meta.description)}" />`)
    .replace(/<meta property="og:title"[^>]*>/,`<meta property="og:title" content="${escape(meta.title)}" />`)
    .replace(/<meta property="og:description"[^>]*>/,`<meta property="og:description" content="${escape(meta.description)}" />`)
    .replace('</head>',`<meta name="robots" content="${meta.index ? 'index, follow' : 'noindex, nofollow'}" />\n<meta property="og:url" content="${meta.canonical || SITE_URL}" />\n<meta name="twitter:title" content="${escape(meta.title)}" />\n<meta name="twitter:description" content="${escape(meta.description)}" />\n${meta.canonical ? `<link rel="canonical" href="${meta.canonical}" />` : ''}\n</head>`);
}
for (const route of [...Object.keys(PUBLIC_PAGES), ...Object.keys(PRIVATE_PAGES)]) {
  const target = route === '/' ? 'dist/index.html' : `dist${route}.html`;
  await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});
  await writeFile(target,html(pageMetadata(route)));
}
for (const page of DYNAMIC_PAGES) await writeFile(`dist/${page.file}.html`, html({...pageMetadata('/not-found'), title:`${page.title} · RelianceHQ`,description:'A private RelianceHQ workflow. Campaign answers and household details are never included in search previews.'}));
// Use extensionless targets: Pages redirects .html URLs to their clean path,
// which would otherwise replace a public survey slug during the internal rewrite.
await writeFile('dist/_redirects', DYNAMIC_PAGES.map(page=>`${page.route} /${page.file} 200`).join('\n')+'\n');
// The presence of 404.html disables Pages' blanket SPA fallback. Known routes above still work.
await writeFile('dist/404.html',html(pageMetadata('/not-found')));
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(PUBLIC_PAGES).map(route=>`  <url><loc>${SITE_URL}${route}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('Generated route metadata, private noindex pages, sitemap, and real 404 fallback.');
