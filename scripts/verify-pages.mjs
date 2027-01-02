import { readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';
import { validateOrigin } from './origin.mjs';

const output = resolve('dist/site');
const pages = ['index.html', 'company-policies/index.html', 'thank-you/index.html', '404.html'];
const publicUrl = process.env.SITE_URL ? validateOrigin(process.env.SITE_URL) : '';
const basePath = publicUrl ? new URL(publicUrl).pathname.replace(/\/+$/, '') : '';
for (const page of pages) {
  const html = await readFile(resolve(output, page), 'utf8');
  assert(html.includes('<html lang="en"'), `${page}: language`);
  assert(html.includes('TechDocs'), `${page}: original brand`);
  assert(!html.includes('VIDNO'), `${page}: no wrong brand`);
  assert(!html.includes('<!--app-html-->'), `${page}: rendered body`);
  assert(!html.includes('sabina.bakula@gmail.com'), `${page}: personal Gmail is not a public contact`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: one h1`);
  for (const match of html.matchAll(/\b(?:src|href|poster)="([^"#]+)"/g)) {
    const value = match[1];
    if (/^(?:https?:|mailto:|tel:|data:|#)/.test(value)) continue;
    let path = value.split(/[?#]/)[0];
    if (!path) continue;
    const file = path.startsWith('/') ? resolve(output, path.slice(basePath.length).replace(/^\//, '')) : resolve(dirname(resolve(output, page)), path);
    if (/\.(?:css|js|woff2|png|jpg|webp|mp4)$/.test(file)) await access(file);
  }
  if (page === 'index.html') {
    assert(html.includes('Made by Humans'));
    assert(html.includes('Technical writing. Clear documentation. Useful content.'));
    assert(html.includes('mailto:info@tech-docs-pro.com'), `${page}: business email link`);
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    for (const type of ['Organization', 'Person']) {
      assert.equal(json['@graph'].find(item => item['@type'] === type).email, 'info@tech-docs-pro.com', `${type}: business contact metadata`);
    }
    const faq = json['@graph'].find(item => item['@type'] === 'FAQPage');
    assert.equal(faq.mainEntity.length, 6);
    assert(json['@graph'].some(item => item['@type'] === 'WebSite'));
  }
  if (['thank-you/index.html', '404.html'].includes(page)) assert(html.includes('noindex, follow'));
  if (publicUrl && page === 'index.html') assert(html.includes(`href="${publicUrl}/"`));
}
if (publicUrl) assert((await readFile(resolve(output, 'sitemap.xml'), 'utf8')).includes(publicUrl + '/company-policies/'));
await access(resolve(output, '.nojekyll'));
for (const value of ['https://owner.github.io', 'https://owner.github.io/docs/', 'https://mydocs.org/']) assert(validateOrigin(value));
for (const value of ['http://owner.github.io', 'https://localhost', 'https://127.0.0.1', 'https://docs.example.com', 'https://owner.github.io/docs?x=1']) assert.throws(() => validateOrigin(value));
console.log('TechDocs: four English HTML pages, original content, six matching FAQ entries, local assets and GitHub Pages URLs verified.');
