/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — browser-level check of the voice-first issue flow.
//
// Needs: a local server on http://localhost:8123 (python3 -m http.server 8123)
//        and `npm install puppeteer-core` (not a runtime dependency of the app).
// Run:   node tools/browser-check.mjs
//
// It drives the real pages in demo mode (no Supabase): type a Gujarati problem
// on report.html → check the confirmation sheet → save → land on issue.html →
// confirm the outcome → see it in issues.html and records.html.

import puppeteer from 'puppeteer-core';

const BASE = process.env.BASE || 'http://localhost:8123';
const EXEC = process.env.CHROME || '/usr/local/bin/chromium';
const TEXT = 'AC ઠંડું નથી કરતું. ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે.';

const log = (...a) => console.log('•', ...a);
const fail = (m) => { console.error('FAIL:', m); process.exitCode = 1; };

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
});
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 900 });
page.on('pageerror', (e) => fail(`page error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') fail(`console error: ${m.text()}`); });

try {
  // 1) report a problem by typing (the same path a voice transcript takes)
  await page.goto(`${BASE}/report.html`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('#rp-text');
  await page.type('#rp-text', TEXT);
  await page.click('#rp-go');
  await page.waitForSelector('#rp-confirm', { timeout: 15000 });
  log('confirmation sheet rendered');

  const title = await page.$eval('#rp-title', (el) => el.value);
  const cat = await page.$eval('#rp-cat', (el) => el.value);
  const amounts = await page.$$eval('[data-amt] [data-f="amount"]', (els) => els.map((e) => Number(e.value)));
  const cmts = await page.$$eval('[data-cmt] [data-f="promise"]', (els) => els.length);
  log('understood:', JSON.stringify({ title: title.slice(0, 40), cat, amounts, cmts }));
  if (cat !== 'appliance') fail(`category was ${cat}, expected appliance`);
  if (amounts.length !== 2 || amounts[0] !== 1500 || amounts[1] !== 2500) fail(`amounts were ${amounts}`);
  if (cmts !== 1) fail(`expected 1 promise, saw ${cmts}`);

  await page.screenshot({ path: 'docs/assets/screenshots/report-confirm.png' });

  // 2) save → the issue page
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 }), page.click('#rp-save')]);
  if (!page.url().includes('issue.html?id=')) fail(`did not land on the issue page: ${page.url()}`);
  await page.waitForSelector('h1');
  log('issue saved, opened:', page.url());

  const h1 = await page.$eval('h1', (el) => el.textContent);
  if (!h1.includes('AC')) fail(`issue title was "${h1}"`);
  const delta = await page.evaluate(() => {
    const el = [...document.querySelectorAll('.stat')].find((s) => s.textContent.includes('ભાવમાં ફેરફાર'));
    return el ? el.querySelector('.stat-value').textContent.trim() : null;
  });
  log('quotation difference shown:', delta);
  if (!delta || !delta.includes('1,000')) fail(`quotation difference was ${delta}`);

  // 3) propose resolution → the user confirms → CLOSED
  await page.click('#iss-propose');
  await page.waitForSelector('#iss-close', { timeout: 10000 });
  log('resolution proposed, waiting for the user');
  await page.click('#iss-close');
  await page.waitForFunction(() => document.body.textContent.includes('ઉકેલાયું'), { timeout: 10000 });
  log('user confirmed the closure');
  await page.screenshot({ path: 'docs/assets/screenshots/issue-closed.png' });

  // 4) it shows up as resolved
  await page.goto(`${BASE}/issues.html`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('h2');
  const resolved = await page.evaluate(() => {
    const h = [...document.querySelectorAll('h2')].find((x) => x.textContent.includes('તાજેતરમાં'));
    return h ? h.parentElement.textContent : '';
  });
  if (!resolved.includes('AC')) fail('resolved issue not listed under "recently resolved"');
  log('listed under recently resolved');

  await page.goto(`${BASE}/records.html`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('#rec-download');
  const stat = await page.evaluate(() => document.querySelector('.stat-grid').textContent.replace(/\s+/g, ' ').trim());
  log('records:', stat);
} catch (err) {
  fail(err.message);
} finally {
  await browser.close();
}
