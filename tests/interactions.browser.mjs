// Uses the external Playwright runtime used for the transition suite.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4331';
const errors = [];

async function exercise(width, lang, colorScheme) {
  const page = await browser.newPage({ viewport: {width, height: 840}, colorScheme, reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const es = lang === 'es';
  await page.goto(base + (es ? '/' : '/en/'));
  await page.locator('[data-filter="all"]').click();
  const cards = page.locator('.grid article');
  await cards.nth(13).waitFor();
  assert.equal(await cards.count(), 14);
  const dialog = page.locator('dialog[open]');
  const demo = dialog.locator('app-sample');
  const slider = demo.getByRole('slider');

  async function setSlider(value) {
    await slider.evaluate((element, n) => {
      element.value = String(n);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }

  for (let index = 0; index < 14; index++) {
    await page.locator('dialog h2').waitFor({state: 'detached'});
    const trigger = cards.nth(index).locator('h3 button');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    assert.ok((await trigger.textContent()).includes(await dialog.locator('h2').innerText()));
    assert.ok(await dialog.evaluate(d => d.contains(document.activeElement)));
    if (index === 0) {
      for (const n of [0, 24, 25, 86, 87, 117, 118, 130, 0]) {
        await setSlider(n);
        const values = await demo.locator('.line em').allTextContents();
        assert.deepEqual(values.map(s => s.trim()), [117, 24, -11].map(days => {
          if (days < n) return es ? 'Vencida' : 'Expired';
          if (days - n <= 30) return es ? 'Por vencer' : 'Expiring';
          return es ? 'Vigente' : 'Valid';
        }));
      }
    }
    if (index === 1) {
      assert.equal(await slider.inputValue(), '10');
      for (let n = 0; n <= 16; n++) {
        await setSlider(n);
        assert.equal(await demo.locator('.metric strong').innerText(), (n + 2).toFixed(1) + '%');
        assert.deepEqual(await demo.locator('.bar i').evaluateAll(nodes => nodes.map(el => el.style.width)), [n * 2 + '%', '4%']);
      }
    }
    if (index === 2) {
      for (const [step, allowed] of [false, true, false].entries()) {
        const label = allowed ? (es ? 'Permitido' : 'Allowed') : (es ? 'Bloqueado' : 'Blocked');
        await demo.getByText(label, {exact:true}).waitFor();
        if (step < 2) {
          await demo.locator('button').press('Enter');
        }
      }
    }
    if (index === 3) {
      const favorites = demo.getByRole('checkbox');
      const posters = demo.locator('.poster');
      assert.equal(await posters.count(), 3);
      await favorites.check();
      await posters.nth(1).waitFor({state: 'hidden'});
      assert.equal(await posters.count(), 1);
      await posters.first().locator('button').press('Space');
      await demo.getByText(es ? 'Sin favoritos' : 'No favorites').waitFor();
      await favorites.uncheck();
      await posters.nth(2).waitFor();
      for (const button of await posters.locator('button').all()) await button.press('Space');
      await favorites.check();
      assert.equal(await posters.count(), 3);
      assert.equal(await posters.locator('button[aria-pressed=true]').count(), 3);
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.ok(await trigger.evaluate(el => document.activeElement === el));
    if (index < 4) {
      await page.locator('dialog h2').waitFor({state: 'detached'});
      await trigger.focus();
      await page.keyboard.press('Enter');
      await demo.waitFor();
      if (index < 2) assert.equal(await slider.inputValue(), index === 0 ? '0' : '10');
      if (index === 2) await demo.getByText(es ? 'Bloqueado' : 'Blocked', {exact:true}).waitFor();
      if (index === 3) assert.equal(await demo.locator('[aria-pressed=true]').count(), 1);
      await dialog.locator('button.close').click();
      await dialog.waitFor({state: 'hidden'});
    }
  }

  const form = page.locator('form');
  const name = form.locator('[name=name]');
  const email = form.locator('[name=email]');
  const message = form.locator('textarea');
  const alert = form.getByRole('alert');
  await form.locator('button').click();
  await alert.waitFor();
  await name.fill(' X ');
  await message.fill('012345678 ');
  await email.fill('test@example.com');
  await alert.waitFor();
  await name.fill('QA');
  await alert.waitFor();
  await message.fill('0123456789');
  await alert.waitFor({state: 'hidden'});
  for (const invalid of ['', 'invalid', '.a@example.com', 'a..b@example.com', 'a.@example.com',
                         'x'.repeat(65) + '@example.com', 'a@-bad.test', 'a@x.test,b@y.test']) {
    await email.fill(invalid);
    await alert.waitFor();
  }
  await email.fill('x'.repeat(64) + '@example.com');
  await alert.waitFor({state: 'hidden'});
  await name.fill('Á'.repeat(101));
  await message.fill('ñ'.repeat(901));
  assert.equal((await name.inputValue()).length, 100);
  assert.equal((await message.inputValue()).length, 900);
  await alert.waitFor({state:'hidden'});
  await message.fill('    ');
  await alert.waitFor();
  await message.fill('Hola & QA + #1\nPrueba de acentos');
  await alert.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  console.log('OK', width, lang, colorScheme);
  await page.close();
}

try {
  for (const width of [390, 1280]) {
    for (const language of ['es', 'en']) {
      await Promise.all(['light', 'dark'].map(theme => exercise(width, language, theme)));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
