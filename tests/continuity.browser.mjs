// Run against the static production preview with playwright-core available to Node.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4331';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];
const measurements = [];

async function check(width, language, colorScheme) {
  const mobile = width < 800;
  const page = await browser.newPage({
    viewport: { width, height: 840 }, colorScheme, hasTouch: mobile,
    reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => {
    if (msg.type() === 'error' || /NG05\d+/.test(msg.text())) errors.push(msg.text());
  });
  const path = language === 'es' ? '/' : '/en/';
  const other = language === 'es' ? '/en/' : '/';
  const locate = selector => page.locator(selector).first();
  const position = selector => page.evaluate(sel =>
    sel ? document.querySelector(sel).getBoundingClientRect().top : scrollY, selector);
  const place = (selector, top = 150) => locate(selector).evaluate((el, offset) =>
    window.scrollBy({ top: el.getBoundingClientRect().top - offset, behavior: 'instant' }), top);
  // Hit visible coordinates. Locator.click() may center a sticky header before pointerdown.
  async function click(selector) {
    const box = await locate(selector).boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    assert.ok(y > 0 && y < 840, selector);
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  }
  async function ready() {
    await page.waitForFunction(() => document.querySelector('app-root')?.hasAttribute('ng-version'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(180);
  }
  async function measure(label, action, selector = '', limit = 1) {
    const from = await position(selector);
    await action();
    await page.waitForTimeout(180);
    const to = await position(selector);
    const delta = Math.abs(from - to);
    measurements.push({ width, language, colorScheme, label, selector, from, to, delta });
    assert.ok(delta <= limit, JSON.stringify(measurements.at(-1)));
  }
  const switched = async dest => {
    await Promise.all([page.waitForURL(url => url.pathname === dest), click('.lang')]);
    await ready();
  };
  const count = () => page.locator('.grid article').count();
  const filter = value => '[data-filter="' + value + '"]';
  const checkAnchor = async selector => {
    await page.waitForFunction(s => Math.abs(document.querySelector(s).getBoundingClientRect().top - 78) <= 3 ||
      (scrollY === 0 && document.querySelector(s).getBoundingClientRect().top < 130), selector);
  };
  try {
    await page.goto(base + path + '?ref=qa');
    await ready();
    assert.equal(await position(), 0);
    assert.equal(await count(), 4);
    await place('.controls', 380);
    await measure('3d', async () => {
      const canvas = locate('canvas');
      await canvas.evaluate(el => el.focus({ preventScroll: true }));
      await page.keyboard.press('ArrowRight');
      for (const b of await page.locator('.controls button').all()) await b.click();
    }, '.controls', 1);
    await place('.hero a.primary', 300);
    await measure('hero', async () => {
      await locate('.hero a.primary').click();
      await checkAnchor('#proyectos');
    }, '#proyectos', Infinity);
    await place('.all', 600);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await measure('expand', async () => {
      await click('.all');
      await page.waitForFunction(() => document.querySelectorAll('.grid article').length === 14);
    });
    assert.ok(await page.locator('.grid article:nth-child(5) button').evaluate(b => b === document.activeElement));
    const project = '.grid article:nth-child(11)';
    const id = '#' + await locate(project).getAttribute('id');
    await place(project);
    const oldTheme = await locate('html').getAttribute('data-theme');
    await measure('theme', () => click('.actions button'));
    const theme = await locate('html').getAttribute('data-theme');
    assert.notEqual(theme, oldTheme);
    await measure('translation', () => switched(other), id, 12);
    assert.equal(new URL(page.url()).search, '?ref=qa');
    assert.equal(new URL(page.url()).hash, '#proyectos');
    assert.equal(await count(), 14);
    assert.equal(await locate('html').getAttribute('data-theme'), theme);
    await measure('back', async () => { await page.goBack(); await ready(); }, id, 12);
    await measure('forward', async () => { await page.goForward(); await ready(); }, id, 12);
    await measure('translation-return', () => switched(path), id, 12);

    for (let i = 0; i < 4; i++) {
      const trigger = page.locator('.grid h3 button').nth(i);
      await trigger.evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 280, behavior: 'instant' }));
      await measure('dialog-' + i, async () => {
        await trigger.click();
        const dialog = page.locator('dialog[open]');
        await dialog.waitFor();
        if (i < 2) await dialog.getByRole('slider').press('ArrowRight');
        if (i === 2) await dialog.locator('app-sample button').click();
        if (i === 3) await dialog.getByRole('checkbox').check();
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.ok(await trigger.evaluate(b => b === document.activeElement));
      });
    }

    await place('.filters', 135);
    for (const category of ['featured', 'web', 'desktop', 'automation', 'mobile']) {
      await measure(category, () => click(filter(category)));
      assert.equal(await locate(filter(category)).getAttribute('aria-pressed'), 'true');
    }
    const categoryCount = await count();
    assert.ok(categoryCount > 0 && categoryCount < 14);
    await measure('category-transfer', () => switched(other), '#proyectos', 12);
    assert.equal(await locate(filter('mobile')).getAttribute('aria-pressed'), 'true');

    assert.equal(await count(), categoryCount);
    for (const section of ['#perfil', '#experiencia', '#tecnologias', '#contacto']) {
      await place(section, 95);
      await measure(section, () => switched(path), section, 24);
      await measure(section, () => switched(other), section, 24);
    }
    await place('form button', 570);
    await measure('contact', () => click('form button'));
    await page.getByRole('alert').waitFor();
    await page.locator('[name=name]').fill(' X ');
    await page.locator('[name=email]').fill('a..b@example.com');
    await page.locator('[name=message]').fill('123456789 ');
    await click('form button');
    assert.equal(await page.getByRole('alert').count(), 1);
    await page.locator('[name=name]').fill('QA');
    await page.locator('[name=message]').fill('1234567890');
    assert.equal(await page.getByRole('alert').count(), 1);
    await page.locator('[name=email]').fill('qa@example.com');
    assert.equal(await page.getByRole('alert').count(), 0);
    if (mobile) {
      await measure('menu', async () => {
        await click('.menu');
        await page.keyboard.press('Escape');
        assert.ok(await locate('.menu').evaluate(b => b === document.activeElement));
      });
      await click('.menu');
    }
    await measure('nav', async () => {
      await locate('nav a[href="#experiencia"]').click();
      await checkAnchor('#experiencia');
    }, '#experiencia', Infinity);
    await locate('.brand').click();
    await page.waitForFunction(() => scrollY <= 2);
    await page.goto(base + path + '#tecnologias');
    await checkAnchor('#tecnologias');
    await ready();
    assert.equal(await count(), 4);
    await page.goto(base + other + '?lang=' + language + '&ref=old#perfil');
    await page.waitForURL(base + path + '?ref=old#perfil');
    await checkAnchor('#perfil');
    await page.goto(base + other);
    await ready();
    assert.equal(await position(), 0);
    assert.equal(await count(), 4);
    await page.keyboard.press('Tab');
    assert.ok(await locate('.skip').evaluate(a => a === document.activeElement));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'content');
    // Complete the intentional skip-link scroll before setting a keyboard reading position.
    await page.waitForFunction(() => scrollY <= 1);
    await place('#experiencia');
    await page.waitForTimeout(350);
    await locate('.lang').evaluate(el => el.focus({ preventScroll: true }));
    await measure('keyboard-language', async () => {
      await Promise.all([page.waitForURL(url => url.pathname === path), page.keyboard.press('Enter')]);
      await ready();
      assert.ok(await locate('.lang').evaluate(a => a === document.activeElement));
    }, '#experiencia', 24);
    await page.reload();
    await ready();
    assert.equal(await count(), 4);
    console.log('OK',width,language,colorScheme);
  } finally {
    await page.close();
  }
}

try {
  for (const width of [1280, 390]) {
    for (const language of ['es', 'en']) {
      await Promise.all(['light', 'dark'].map(theme => check(width, language, theme)));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  console.log('Console and hydration', errors);
  for (const label of new Set(measurements.map(m => m.label))) {
    const rows = measurements.filter(m => m.label === label);
    console.log(label, rows.length, Math.max(...rows.map(r => r.delta)).toFixed(2));
  }
  await browser.close();
}
