import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';
import { PUBLIC_PAGES, PRIVATE_PAGES, pageMetadata } from '../src/data/pageMetadata.mjs';

const source = readFileSync(new URL('../src/utils/inventoryView.ts',import.meta.url),'utf8');
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {isCounted,needsDateReview} = await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
test('untouched suggestions are separate from counted supplies, including reviewed zeros',()=>{
  const item = {currentAmount:0,recommendedAmount:10};
  assert.equal(isCounted(item),false);
  assert.equal(isCounted({...item,currentAmount:1}),true);
  assert.equal(isCounted(item,{lastReviewedAt:'2026-11-07'}),false);
  assert.equal(isCounted(item,{countedAt:'2026-11-07'}),true);
  assert.equal(isCounted({...item,isCustom:true}),true);
});
test('date review requires actual stock and handles near, past, distant, and invalid dates',()=>{
  const now = new Date('2026-11-07T12:00:00');
  for (const date of ['2026-01-01','2026-12-01']) assert.equal(needsDateReview({currentAmount:1},{expirationDate:date},now),true);
  assert.equal(needsDateReview({currentAmount:0},{expirationDate:'2026-12-01'},now),false);
  for (const date of ['2029-01-01','invalid','']) assert.equal(needsDateReview({currentAmount:1},{expirationDate:date},now),false);
});
test('private workflows and unknown routes never get indexable metadata or personal titles',()=>{
  for (const path of [...Object.keys(PRIVATE_PAGES),'/s/private-campaign','/helping/123','/surveys/secret-id/results','/surveys/secret-id/edit','/not-a-page']) {
    const meta=pageMetadata(path);
    assert.equal(meta.index,false,path); assert.equal(meta.canonical,null,path);
    assert.ok(!meta.title.includes('secret-id')); assert.ok(!meta.title.includes('private-campaign'));
  }
  for (const path of Object.keys(PUBLIC_PAGES)) assert.equal(pageMetadata(path).index,true,path);
});
test('route catalog covers every static application route',()=>{
  const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
  for (const [,path] of app.matchAll(/<Route path="([^"]+)"/g)) {
    if(path.includes(':') || path==='*')continue;
    assert.ok(PUBLIC_PAGES[path]||PRIVATE_PAGES[path],path);
  }
});
test('production build includes crawlable metadata, noindex, sitemap, icons and fallback',()=>{
  assert.ok(existsSync('dist/404.html'),'Run npm run build before this release test');
  const inventory=readFileSync('dist/inventory.html','utf8');
  assert.match(inventory,/<title>My supplies · RelianceHQ<\/title>/);
  assert.match(inventory,/name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(inventory,/rel="canonical"/);
  const sitemap=readFileSync('dist/sitemap.xml','utf8');
  assert.doesNotMatch(sitemap,/inventory|surveys|organization|join|account/);
  const learn=readFileSync('dist/learn.html','utf8');
  assert.match(learn,/Preparedness learning hub · RelianceHQ/);
  assert.match(learn,/og:image/);
  for(const file of ['social-preview.png','apple-touch-icon.png','icon-192.png','icon-512.png','favicon.ico']) assert.ok(existsSync(`dist/${file}`),file);
  assert.match(readFileSync('dist/_redirects','utf8'),/\/s\/:slug \/survey-public 200/);
});
