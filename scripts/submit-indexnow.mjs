import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_VERIFY_ATTEMPTS = 8;
const VERIFY_RETRY_DELAY_MS = 15_000;

function readSiteConfig() {
  const src = readFileSync(resolve(ROOT, 'src/config/site.ts'), 'utf8');
  const siteUrl = src.match(/export\s+const\s+SITE_URL\s*=\s*['"]([^'"]+)['"]/)?.[1];
  const key = src.match(/export\s+const\s+INDEXNOW_KEY\s*=\s*['"]([^'"]+)['"]/)?.[1];
  if (!siteUrl) throw new Error('SITE_URL not found in src/config/site.ts');
  if (!key || !/^[0-9a-f]{32}$/.test(key)) {
    throw new Error(`Invalid or missing INDEXNOW_KEY in src/config/site.ts: ${key ?? '(missing)'}`);
  }
  return { siteUrl, key };
}

async function loadSitemapUrls(siteUrl) {
  const localDistPath = resolve(ROOT, 'dist/sitemap.xml');
  const localPublicPath = resolve(ROOT, 'public/sitemap.xml');
  let xml = '';

  if (existsSync(localDistPath)) {
    xml = readFileSync(localDistPath, 'utf8');
    console.log(`Read URLs from ${localDistPath}`);
  } else if (existsSync(localPublicPath)) {
    xml = readFileSync(localPublicPath, 'utf8');
    console.log(`Read URLs from ${localPublicPath}`);
  } else {
    const remoteSitemap = new URL('/sitemap.xml', siteUrl).toString();
    console.log(`Local sitemap.xml not found; fetching ${remoteSitemap}`);
    const res = await fetch(remoteSitemap);
    if (!res.ok) throw new Error(`Failed to fetch ${remoteSitemap}: HTTP ${res.status}`);
    xml = await res.text();
  }

  const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()))];
  if (urls.length === 0) throw new Error('No <loc> URLs found in sitemap.xml');
  return urls;
}

async function verifyKeyLocation(keyLocation, expectedKey) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_VERIFY_ATTEMPTS; attempt += 1) {
    try {
      const res = await fetch(keyLocation, {
        redirect: 'follow',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const body = (await res.text()).trim();
      if (body !== expectedKey) {
        throw new Error(`key mismatch: expected ${expectedKey}, got "${body.slice(0, 64)}"`);
      }
      console.log(`Verified key file at ${keyLocation} (HTTP ${res.status}, attempt ${attempt}/${MAX_VERIFY_ATTEMPTS})`);
      return;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < MAX_VERIFY_ATTEMPTS) {
        console.log(
          `Key file not ready at ${keyLocation} (${lastError.message}); retrying in ${VERIFY_RETRY_DELAY_MS / 1000}s (${attempt}/${MAX_VERIFY_ATTEMPTS})...`,
        );
        await delay(VERIFY_RETRY_DELAY_MS);
      }
    }
  }

  throw new Error(
    `IndexNow key verification file unreachable or invalid at ${keyLocation} after ${MAX_VERIFY_ATTEMPTS} attempts: ${lastError?.message ?? 'unknown error'}`,
  );
}

async function submitBatch(host, key, keyLocation, urlList) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });

  const text = (await res.text()).trim();
  console.log(`IndexNow response: HTTP ${res.status}${text ? ` — ${text}` : ''}`);
  console.log(`Total URLs submitted: ${urlList.length}`);

  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow submission failed with HTTP ${res.status}`);
  }
}

async function main() {
  const { siteUrl, key } = readSiteConfig();
  const host = new URL(siteUrl).hostname;
  const keyLocation = new URL(`/${key}.txt`, siteUrl).toString();

  const urlList = await loadSitemapUrls(siteUrl);
  await verifyKeyLocation(keyLocation, key);
  await submitBatch(host, key, keyLocation, urlList);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
