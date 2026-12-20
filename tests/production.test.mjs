import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const site = 'dist/MiPortafolioAngular/browser';
const read = (name) => readFileSync(join(site, name), 'utf8');
const scripts = readdirSync(site)
  .filter((f) => f.endsWith('.js'))
  .map(read)
  .join('\n');

test('The site uses the portfolio domain and provides Spanish and English links without JavaScript', () => {
  const domain = 'https://aprogramador.netlify.app/';
  for (const file of ['robots.txt', 'sitemap.xml', 'index.html'])
    assert.ok(read(file).includes(domain));
  for (const lang of ['ES', 'EN'])
    assert.ok(read('index.html').includes('CV-ATS-' + lang + '.pdf'));
  assert.doesNotMatch(scripts, /Guasave|TU-DOMINIO/);
});

for (const [lang, visual] of [
  ['ES', 'Desarrollador-Software'],
  ['EN', 'Software-Developer'],
]) {
  for (const version of ['ATS', visual]) {
    const name = 'Erick-Mata-Torres-CV-' + version + '-' + lang + '.pdf';
    test(name + ' is in the application and matches the original', () => {
      const relative = join('assets', 'documents', name);
      const file = readFileSync(join(site, relative));
      assert.ok(scripts.includes(name));
      assert.equal(file.subarray(0, 5).toString(), '%PDF-');
      assert.deepEqual(file, readFileSync(join('public', relative)));
      assert.equal(file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1);
    });
  }
}

test('Both languages cover the October promotion and AI-assisted development', () => {
  for (const label of [
    'Supervisor Administrativo de Aseguranza',
    'Administrative Supervisor, Quality Assurance',
    'Oct 2026',
    'OpenCode',
    'ChatGPT',
    'DeepSeek',
    'Codex',
  ]) {
    assert.ok(scripts.includes(label), label);
  }
});

test('Downloads stay separate from the initial JavaScript bundle', () => {
  assert.doesNotMatch(scripts, /data:application\/pdf;base64/);
  assert.ok(Buffer.byteLength(scripts) < 300000);
});

test('Structured data identifies the owner and uses the canonical portfolio URL', () => {
  const html = read('index.html');
  const person = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1],
  );
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Erick Mata Torres');
  assert.equal(person.url, 'https://aprogramador.netlify.app/');
  assert.ok(html.includes('rel="canonical" href="' + person.url + '"'));
  assert.ok(person.sameAs.includes('https://github.com/ErickMataTorres'));
});

test('Only the four résumés are shipped as documents and no release inputs leak into the build', () => {
  const files = readdirSync(site, { recursive: true });
  assert.equal(files.filter((path) => /\.pdf$/i.test(path)).length, 4);
  assert.deepEqual(
    files.filter((path) => /\.(docx?|zip|patch|bundle|map)$/i.test(path)),
    [],
  );
  assert.deepEqual(
    files.filter((path) => /\.html$/i.test(path)),
    ['index.html'],
  );
});

test('IPD fictional sample uses the weighted defect-to-unit ratio', async () => {
  const { IPD_SAMPLE, defectRatio, summarizeDefects } = await import('../src/app/sections/projects/ipd-demo.ts');
  const { a, b } = IPD_SAMPLE;
  assert.deepEqual(a, { defects: 10, inspected: 50 });
  assert.deepEqual(b, { defects: 2, inspected: 50 });
  assert.equal(defectRatio(a.defects, a.inspected), 20);
  assert.equal(defectRatio(b.defects, b.inspected), 4);
  assert.deepEqual(summarizeDefects([a, b]), { defects: 12, inspected: 100, ratio: 12 });
  assert.equal(summarizeDefects([{ ...a, defects: 11 }, b]).ratio, 13);
  assert.equal(summarizeDefects([{ defects: 10, inspected: 50 }, { defects: 2, inspected: 150 }]).ratio, 6);
});

test('IPD ratio handles zero inspected units safely', async () => {
  const { defectRatio, summarizeDefects } = await import('../src/app/sections/projects/ipd-demo.ts');
  assert.equal(defectRatio(0, 0), 0);
  assert.equal(defectRatio(12, 0), 0);
  assert.deepEqual(summarizeDefects([]), { defects: 0, inspected: 0, ratio: 0 });
});

test('Initial social metadata is consistent with the Spanish canonical page', () => {
  const html = read('index.html');
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(html.includes('property="og:title" content="' + title + '"'));
  assert.ok(html.includes('property="og:description" content="' + description + '"'));
  assert.ok(html.includes('property="og:locale:alternate" content="en_US"'));
  assert.ok(html.includes('property="og:image:alt" content="Retrato de Erick Mata Torres"'));
  assert.ok(html.includes('name="twitter:card" content="summary"'));
  assert.equal(readFileSync(join(site, 'assets/images/profile.webp')).subarray(8, 12).toString(), 'WEBP');
});

test('Netlify preserves the build and SPA route and configures security headers', () => {
  const config = readFileSync('netlify.toml', 'utf8');
  for (const expected of [
    'command = "npm run build"',
    'publish = "dist/MiPortafolioAngular/browser"',
    'to = "/index.html"',
    'status = 200',
    'X-Content-Type-Options = "nosniff"',
    'X-Frame-Options = "SAMEORIGIN"',
    'Referrer-Policy = "strict-origin-when-cross-origin"',
    'Permissions-Policy = "camera=(), microphone=(), geolocation=()"',
  ]) assert.ok(config.includes(expected), expected);
});
