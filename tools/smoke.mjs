import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isAllowedPreviewFile } from './preview.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];

  try {
    for (const vp of [
      { name: 'desktop', width: 1280, height: 800 },
      { name: 'mobile', width: 390, height: 844 }
    ]) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      const visible = await page.isVisible('#btnModeTape') && await page.isVisible('#btnShare') && await page.isVisible('#help');
      if (!visible) failures.push(`[${vp.name}] primary controls not visible`);
      await page.close();
    }

    // Core interaction + persistence + help shortcut + offline single-file check
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('console', msg => { if (msg.type() === 'error') failures.push(`[flow] console.error: ${msg.text()}`); });
    page.on('pageerror', err => failures.push(`[flow] pageerror: ${err.message}`));
    await page.goto(url, { waitUntil: 'networkidle' });

    // Corrupted JSON resilience
    await page.evaluate(() => { localStorage.setItem('mask-study.tapes.bio', '{bad-json'); });
    await page.reload({ waitUntil: 'networkidle' });
    const tapeCount = await page.locator('.tape-item').count();
    if (tapeCount < 1) failures.push('[flow] corrupted JSON did not fall back to preset tapes');

    // Reveal & grade tape, verify reload persistence
    await page.locator('.tape-item').first().click();
    await page.locator('.grade-btn.ok').click();
    await page.reload({ waitUntil: 'networkidle' });
    const knownCount = await page.locator('#statKnown').textContent();
    if (knownCount !== '1') failures.push(`[flow] persistence failed: statKnown=${knownCount}`);

    // Red sheet mode switch
    await page.click('#btnModeRed');
    const redHidden = await page.locator('#redSheetLayer').evaluate(n => n.classList.contains('hidden'));
    if (redHidden) failures.push('[flow] red sheet layer stayed hidden');

    // '?' opens help dialog, Escape closes it
    await page.keyboard.press('?');
    if (!(await page.locator('#helpDialog').evaluate(d => d.open))) failures.push('[flow] ? shortcut did not open help dialog');
    await page.keyboard.press('Escape');
    if (await page.locator('#helpDialog').evaluate(d => d.open)) failures.push('[flow] Escape did not close help dialog');

    // Offline single-file check
    const offlineUrl = pathToFileURL(new URL('../offline.html', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')).href;
    await page.goto(offlineUrl, { waitUntil: 'load' });
    const offlineTapes = await page.locator('.tape-item').count();
    if (offlineTapes < 1) failures.push('[offline] no tapes rendered from file:// offline.html');
    await page.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), flow + corrupt JSON + ?/Esc + offline file://');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
