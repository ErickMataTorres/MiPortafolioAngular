// Run with the same external Playwright setup as continuity.browser.mjs.
// Set ENGINE to firefox or webkit to exercise an additional engine.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const engine = process.env.ENGINE || 'chromium';
const playwright = createRequire(import.meta.url)('playwright-core');
const browser = await playwright[engine].launch({
  executablePath: engine === 'chromium' ? process.env.CHROME_PATH : undefined,
});
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4331';
const results = [];
const errors = [];

async function check(width, theme, slow) {
  const context = await browser.newContext({
    viewport: { width, height: 840 },
    colorScheme: theme,
    reducedMotion: theme === 'dark' ? 'reduce' : 'no-preference',
    hasTouch: width < 800,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error' || /NG05\d+/.test(m.text())) errors.push(m.text());
  });
  const path = theme === 'dark' ? '/en/' : '/';
  const start = base + path + '?ref=qa#inicio';
  if (slow) {
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    await session.send('Network.emulateNetworkConditions', {
      offline: false, latency: 120, downloadThroughput: 230000, uploadThroughput: 200000,
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(start);
  if (!slow) {
    // The second visit exercises a warm cache as well as a direct language URL.
    await page.reload();
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    return canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3];
  });
  let requests = 0;
  page.on('request', r => { if (r.resourceType() === 'document') requests++; });
  const place = async (selector, top) => {
    await page.locator(selector).first().evaluate((el, y) =>
      scrollBy({ top: el.getBoundingClientRect().top - y, behavior: 'instant' }), top);
    await page.waitForTimeout(160);
  };
  async function transition(selector, action) {
    const lang = await page.evaluate(sel => {
      const element = document.querySelector(sel);
      const canvas = document.querySelector('canvas');
      const root = document.querySelector('app-root');
      const frames = [];
      const top = element.getBoundingClientRect().top;
      const scheme = document.documentElement.dataset.theme;
      const background = getComputedStyle(document.body).backgroundColor;
      let frame;
      function sample() {
        const box = element.getBoundingClientRect();
        const english = document.documentElement.lang === 'en';
        const mismatch = document.querySelector('h1').textContent.includes('Developer') !== english ||
          !element.isConnected || canvas !== document.querySelector('canvas') ||
          root !== document.querySelector('app-root') || !root.innerText.trim() ||
          scheme !== document.documentElement.dataset.theme ||
          getComputedStyle(document.body).backgroundColor !== background ||
          !box.height || getComputedStyle(element).visibility !== 'visible' ||
          (sel === '#inicio' && !canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3]);
        frames.push([performance.now(), scrollY, box.top - top, document.documentElement.lang, !!mismatch]);
        frame = requestAnimationFrame(sample);
      }
      sample();
      window.finishTransition = () => {
        cancelAnimationFrame(frame);
        return frames;
      };
      return document.documentElement.lang;
    }, selector);
    if (action === 'switch') {
      const box = await page.locator('a.lang').boundingBox();
      if (width < 800) await page.touchscreen.tap(box.x + 8, box.y + 8);
      else await page.mouse.click(box.x + 8, box.y + 8);
    } else {
      await page.evaluate(direction => history[direction](), action);
    }
    await page.waitForFunction(prev => document.documentElement.lang !== prev, lang);
    await page.waitForTimeout(250);
    const frames = await page.evaluate(() => window.finishTransition());
    const delta = Math.max(...frames.map(f => Math.abs(f[2])));
    const row = { width, theme, slow, selector, action, lang, delta, samples: frames.length };
    results.push({ ...row, frames });
    assert.equal(requests, 0);
    assert.ok(frames.length >= 2 && frames.every(f => !f[4]), JSON.stringify(row));
    assert.ok(delta <= 24, JSON.stringify(row));
    const en = lang === 'es';
    const dest = en ? '/en/' : '/';
    assert.equal(page.url(), base + dest + '?ref=qa#inicio');
    const metadata = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel=canonical]').href,
      description: document.querySelector('meta[name=description]').content,
      og: document.querySelector('meta[property="og:description"]').content,
      alternate: document.querySelectorAll('link[hreflang]').length,
      title: document.title,
      locale: document.querySelector('meta[property="og:locale"]').content,
    }));
    assert.equal(metadata.canonical, 'https://aprogramador.netlify.app' + dest);
    assert.equal(metadata.alternate, 3);
    assert.equal(metadata.locale, en ? 'en_US' : 'es_MX');
    assert.equal(metadata.description, metadata.og);
    assert.ok(metadata.title.includes(en ? 'Full Stack Developer' : 'Desarrollador Full Stack'));
    assert.ok(metadata.description.includes(en ? 'relocation' : 'reubicación'));
  }

  for (const section of ['#inicio', '#perfil', '#experiencia', '#tecnologias', '#proyectos', '#contacto']) {
    if (section !== '#inicio') await place(section, 105);
    await transition(section, 'switch');
    await transition(section, 'switch');
  }
  await place('.all', 605);
  await page.locator('.all').click();
  await page.waitForFunction(() => document.querySelectorAll('.grid article').length === 14);
  const card = '.grid article:nth-child(11)';
  await place(card, 145);
  for (const action of ['switch', 'back', 'forward', 'switch']) await transition(card, action);
  await place('.all', 510);
  const toggle = page.locator('.all');
  assert.match(await toggle.innerText(), /Ver menos|View less/);
  const before = await toggle.evaluate(el => el.getBoundingClientRect().top);
  await toggle.press('Enter');
  await page.waitForFunction(() => document.querySelectorAll('.grid article').length === 4);
  await page.waitForTimeout(220);
  const after = await toggle.evaluate(el => el.getBoundingClientRect().top);
  assert.ok(Math.abs(before - after) <= 2, 'collapse ' + before + ' to ' + after);
  assert.ok(await toggle.evaluate(el => document.activeElement === el));
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  console.log(engine, width, theme, slow, 'OK');
  await context.close();
}

try {
  for (const width of [390, 1280]) {
    for (const theme of ['dark', 'light']) {
      await check(width, theme, false);
      if (engine === 'chromium') await check(width, theme, true);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  console.log(browser.version(), results.length, results.reduce((n, r) => n + r.samples, 0), errors);
  if (process.env.FRAME_REPORT) writeFileSync(process.env.FRAME_REPORT, JSON.stringify(results));
  await browser.close();
}
