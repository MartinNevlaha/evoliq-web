import assert from 'node:assert/strict';
import test from 'node:test';

const base = process.env.SEO_TEST_BASE_URL || 'http://127.0.0.1:3107';
const origin = 'https://www.evoliq.cz';
const routes = ['', '/services', '/products/ai-control', '/products/ai-control/case-study', '/labs', '/labs/unflatten-w'];
const locales = {cs:'cs-CZ',sk:'sk-SK',en:'en-US'};
const assets = new Set();
const seenTitles = new Set();

function attrs(html, tag) {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map(([value]) =>
    Object.fromEntries([...value.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,k,v])=>[k,v.replaceAll('&amp;','&').replaceAll('&quot;','"')])));
}

for (const [locale, language] of Object.entries(locales)) {
  for (const route of routes) {
    test(`${locale}${route}: canonical, locale metadata, crawlability and structured data`, async () => {
      const path = `/${locale}${route}`;
      const r = await fetch(base + path, {redirect:'manual'});
      assert.equal(r.status, 200, path);
      const html = await r.text();
      assert.ok(html.includes(`<html lang="${locale}"`));
      const links = attrs(html,'link');
      const canonical = links.filter(x=>x.rel==='canonical');
      assert.equal(canonical.length,1);
      assert.equal(canonical[0].href,origin+path,'canonical is the actual localized public URL');
      const alternates = links.filter(x=>x.rel==='alternate'&&x.hrefLang);
      for (const [l,tag] of Object.entries(locales)) assert.ok(alternates.some(x=>x.hrefLang===tag&&x.href===`${origin}/${l}${route}`),'reciprocal language URL');
      assert.ok(alternates.some(x=>x.hrefLang==='x-default'&&x.href===`${origin}/cs${route}`),'stable default-language URL');
      assert.ok(!r.headers.get('link')?.includes('rel="alternate"'),'one consistent source of hreflang, without negotiated redirect URLs');
      const metas = attrs(html,'meta');
      const meta = key=>metas.find(x=>x.name===key||x.property===key)?.content;
      const title=html.match(/<title>(.*?)<\/title>/s)?.[1];
      assert.ok(title && title.length>10);
      assert.ok(!seenTitles.has(`${locale}:${title}`),'unique page title within its language');seenTitles.add(`${locale}:${title}`);
      assert.ok((title.match(/Evoliq/g)||[]).length===1,'brand suffix is not duplicated');
      assert.ok(meta('description')?.length>30);
      assert.equal(meta('og:title'),title);
      assert.equal(meta('twitter:title'),title);
      assert.equal(meta('og:description'),meta('description'));
      assert.equal(meta('twitter:description'),meta('description'));
      assert.equal(meta('og:url'),origin+path);
      assert.equal(meta('og:locale'),language.replace('-','_'));
      assert.ok(!metas.some(x=>x.name==='robots'&&x.content?.includes('noindex')));
      assert.ok(!r.headers.get('x-robots-tag')?.includes('noindex'));
      assert.equal([...html.matchAll(/<h1\b/g)].length,1,'one server-rendered primary heading');
      assert.ok(!html.includes('CaseStudy.cta.'),'no untranslated call-to-action keys in indexed content');
      if(route==='/services'&&locale==='en') assert.ok(/<a\b[^>]*href="#contact"[^>]*>[\s\S]*?Contact Us[\s\S]*?<\/a>/.test(html),'service contact link is translated');
      for (const key of ['og:image','twitter:image']) {const image=meta(key);assert.ok(image?.startsWith(origin+'/'));assets.add(image);}
      const schemas=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(([,s])=>JSON.parse(s));
      const org=schemas.find(x=>x['@type']==='Organization');assert.ok(org);assert.equal(org.url,origin);assert.ok(org.logo.startsWith(origin));assets.add(org.logo);
      assert.ok(!schemas.some(s=>JSON.stringify(s).includes('https://evoliq.cz')),'schema uses final origin');
      if(route==='/products/ai-control') {const s=schemas.find(x=>x['@type']==='SoftwareApplication');assert.equal(s.inLanguage,language);assert.ok(!s.offers,'no unsupported free-price or expired preorder claims');assert.equal(s.url,origin+path);assert.ok(s.featureList.length>0&&s.featureList.every(x=>typeof x==='string'&&x.trim().length>0),'feature list contains only real translated feature names');}
      if(route.includes('case-study')) {const s=schemas.find(x=>x['@type']==='Article');assert.equal(s.inLanguage,language);assert.equal(s.url,origin+path);}
    });
  }
}

test('all declared social/organization images are real crawlable images',async()=>{
  assert.ok(assets.size);
  for(const image of assets){const u=new URL(image);const r=await fetch(base+u.pathname);assert.equal(r.status,200,u.pathname);assert.ok(r.headers.get('content-type')?.startsWith('image/'));}
});

test('robots allows rendering resources and advertises the canonical sitemap',async()=>{
  const r=await fetch(base+'/robots.txt');assert.equal(r.status,200);const text=await r.text();
  assert.ok(!/Disallow:\s*\/_next\/?/i.test(text));assert.ok(text.includes(`Sitemap: ${origin}/sitemap.xml`));assert.ok(text.includes('Disallow: /api/'));
});

test('sitemap contains all18 final URLs and reciprocal language alternates',async()=>{
  const r=await fetch(base+'/sitemap.xml');assert.equal(r.status,200);const xml=await r.text();
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([,s])=>s);assert.equal(entries.length,18);
  for(const route of routes)for(const locale of Object.keys(locales)) {const entry=entries.find(x=>x.includes(`<loc>${origin}/${locale}${route}</loc>`));assert.ok(entry,`${locale}${route} in sitemap`);for(const [l,tag]of Object.entries(locales))assert.ok(entry.includes(`hreflang="${tag}" href="${origin}/${l}${route}"`),'sitemap language alternatives');}
  assert.ok(!xml.includes('https://evoliq.cz/'));
});

test('missing pages remain404 and noindex without a sitewide index header',async()=>{
  const r=await fetch(base+'/sk/seo-audit-not-found');assert.equal(r.status,404);const html=await r.text();assert.ok(attrs(html,'meta').some(x=>x.name==='robots'&&x.content?.includes('noindex')));assert.ok(!r.headers.get('x-robots-tag')?.includes('index, follow'));
});
