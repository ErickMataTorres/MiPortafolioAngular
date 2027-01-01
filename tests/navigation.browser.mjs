// Uses the external Playwright runtime configured for transitions.browser.mjs.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const playwright = createRequire(import.meta.url)('playwright-core');
const engine = process.env.ENGINE || 'chromium';
const browser = await playwright[engine].launch({
  executablePath: engine === 'chromium' ? process.env.CHROME_PATH : undefined,
});
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4331';
const output = process.env.REVIEW_PATH;
const results = [];
const errors = [];
const sections = ['perfil', 'experiencia', 'proyectos', 'contacto'];
const suffix = '?ref=qa&tag=a%20b&tag=c#tecnologias';

async function check(width, lang, colorScheme) {
  const mobile = width <= 990;
  const path = lang === 'es' ? '/' : '/en/';
  const other = lang === 'es' ? '/en/' : '/';
  const page = await browser.newPage({
    viewport: { width, height: 844 }, colorScheme, reducedMotion: 'reduce', hasTouch: mobile,
  });
  page.setDefaultTimeout(5000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error' || /NG05\d+/.test(msg.text())) errors.push(msg.text());
  });
  const links = page.locator('nav a');
  const menu = page.locator('.menu');
  const current = page.locator('nav [aria-current="location"]');
  const active = id => page.waitForFunction(key =>
    document.querySelector('nav [aria-current]')?.hash === '#' + key, id);
  const focused = selector => page.waitForFunction(s => document.activeElement.matches(s), selector);
  const capture = async name => {
    if (output && engine === 'chromium' && [390, 1440].includes(width)) {
      await page.screenshot({ path: output + '/' + lang + '-' + colorScheme + '-' + width + '-' + name + '.png' });
    }
  };

  try {
    await page.goto(base + path + suffix);
    await page.evaluate(() => document.fonts.ready);
    await active('perfil');
    assert.equal(await menu.isVisible(), mobile);
    assert.equal(await page.locator('nav').isVisible(), !mobile);
    assert.deepEqual(await links.evaluateAll(nodes => nodes.map(a => a.hash)), sections.map(id => '#' + id));
    assert.deepEqual((await links.allTextContents()).map(s => s.trim()), lang === 'es'
      ? ['Sobre mí', 'Experiencia', 'Proyectos', 'Contacto']
      : ['About me', 'Experience', 'Projects', 'Contact']);
    assert.equal(await page.locator('#perfil #tecnologias h3').innerText(), lang === 'es' ? 'Tecnologías' : 'Technologies');
    assert.equal(await page.locator('#tecnologias .skill h4').count(), 6);
    await page.waitForFunction(() => Math.abs(document.getElementById('tecnologias').getBoundingClientRect().top - 78) <= 2);
    await capture('skills');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.skills')).gridTemplateColumns.split(' ').length), width <= 790 ? 1 : 2);
    const card = page.locator('.skill').nth(2);
    await card.evaluate(el => scrollBy({top: el.getBoundingClientRect().top - 160, behavior: 'instant'}));
    await active('perfil');
    const record = await page.evaluateHandle(() => ({
      root: document, canvas: document.querySelector('canvas'), item: document.querySelectorAll('.skill')[2],
    }));
    let max = 0;
    for (const [index, to] of [other, path, other, path].entries()) {
      await page.evaluate(ref => {
        const top = ref.item.getBoundingClientRect().top;
        const theme = document.documentElement.dataset.theme;
        window.samples = [];
        function sample() {
          const delta = Math.abs(ref.item.getBoundingClientRect().top - top);
          const valid = document === ref.root && ref.item.isConnected && ref.canvas === document.querySelector('canvas')
            && document.documentElement.dataset.theme === theme && document.body.innerText.length > 100;
          window.samples.push(valid ? delta : Infinity);
          window.frame = requestAnimationFrame(sample);
        }
        sample();
      }, record);
      if (index % 2) {
        await page.locator('.lang').evaluate(el => el.focus({ preventScroll: true }));
        await page.keyboard.press('Enter');
      } else {
        const box = await page.locator('.lang').boundingBox();
        if (mobile) await page.touchscreen.tap(box.x + 8, box.y + 8);
        else await page.mouse.click(box.x + 8, box.y + 8);
      }
      await page.waitForURL(base + to + suffix);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const delta = await page.evaluate(() => {
        cancelAnimationFrame(window.frame);
        return Math.max(...window.samples);
      });
      max = Math.max(max, delta);
      assert.ok(max <= 2, 'Reading position drift ' + max);
      await active('perfil');
      if (index % 2) await focused('.lang');
    }
    const beforeHistory = (await card.boundingBox()).y;
    await page.goBack();
    await page.waitForURL(base + other + suffix);
    assert.ok(Math.abs((await card.boundingBox()).y - beforeHistory) <= 2);
    await page.goForward();
    await page.waitForURL(base + path + suffix);
    await active('perfil');
    assert.ok(Math.abs((await card.boundingBox()).y - beforeHistory) <= 2);
    if (mobile) {
      await menu.evaluate(el => el.focus({ preventScroll: true }));
      await page.keyboard.press('Enter');
      await focused('nav a:first-child');
      await capture('menu');
      await page.keyboard.press('Escape');
      await focused('.menu');
    }
    for (const id of sections) {
      if (mobile) {
        await menu.focus();
        await page.keyboard.press('Enter');
        await focused('nav a:first-child');
      }
      const link = page.locator('nav a[href="#' + id + '"]');
      await link.focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(base + path + suffix.replace('tecnologias', id));
      await active(id);
      await focused('#' + id);
      assert.equal(await current.count(), 1);
      await page.locator('nav').waitFor({state: mobile ? 'hidden' : 'visible'});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('.skip').evaluate(el => el.focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    await focused('#content');
    await page.goBack();
    await page.waitForURL(base + path + suffix.replace('tecnologias', 'contacto'));
    await active('contacto');
    await page.goForward();
    await page.waitForFunction(() => scrollY < 2);
    await current.waitFor({ state: 'detached' });
    results.push({ width, lang, colorScheme, max });
  } finally {
    await page.close();
  }
}

try {
  if (output) mkdirSync(output, { recursive: true });
  console.log(engine, browser.version());
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920, 2560]) {
    for (const lang of ['es', 'en']) {
      for (const theme of ['light', 'dark']) await check(width, lang, theme);
    }
    console.log(width, results.length);
  }
  assert.deepEqual(errors, []);
} finally {
  if (output) writeFileSync(output + '/' + engine + '.json', JSON.stringify({ results, errors }));
  await browser.close();
}
