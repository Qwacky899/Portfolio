import { statSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page = new URL('./index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const portfolioStyle = new URL('./take-two/styles.css', page);
const css = readFileSync(portfolioStyle, 'utf8');
const games = ['my-fidget-shop', 'boho-salon', 'the-lab', 'farm-soy', 'style-up', 'makeup-mayhem'];
const systems = ['trading', 'inventory', 'hatching', 'breakables', 'vehicle-handling', 'construction'];
const websites = ['tart-riot', 'late-cut', 'tin-tide', 'soundings'];
const problems = [];

function checkReferences(source, document) {
  const references = [...source.matchAll(/(?:\b(?:src|href|poster|data-src|data-poster)="([^"]+)"|url\(["']?([^'")]+)["']?\))/g)]
    .map(([, attr, url]) => attr ?? url)
    .filter(value => !/^(#|[\w-]+:)/.test(value));
  for (const reference of new Set(references)) {
    if (reference.startsWith('/')) problems.push(`Root-relative reference: ${reference}`);
    const resource = new URL(reference, document);
    const location = fileURLToPath(resource.pathname.endsWith('/') ? new URL('index.html', resource) : resource);
    if (!statSync(location, { throwIfNoEntry: false })?.isFile()) problems.push(`Missing asset: ${location}`);
  }
  return new Set(references).size;
}

let references = checkReferences(html, page) + checkReferences(css, portfolioStyle);
for (const name of websites) {
  const demo = new URL(`./demos/${name}/index.html`, page);
  references += checkReferences(readFileSync(demo, 'utf8'), demo);
  const style = new URL('./styles.css', demo);
  references += checkReferences(readFileSync(style, 'utf8'), style);
}

for (const id of [...games, ...systems, ...websites]) {
  const project = html.match(new RegExp(`<article[^>]+id="${id}"[^>]*>[\\s\\S]+?</article>`))?.[0];
  if (!project || !/data-(?:video|inline-play)\b/.test(project)) problems.push(`Missing playable highlight: ${id}`);
}

const firstExperience = html.match(/<article[^>]+id="([^"]+)"/)?.[1];
if (firstExperience !== 'my-fidget-shop') problems.push('My Fidget Shop must be the featured experience');
if (/>\s*Slime Game\s*</i.test(html)) problems.push('The early footage belongs to My Fidget Shop');

const sections = [...html.matchAll(/<section[^>]*\bid="(work|systems|websites|contact)"/g)].map(match => match[1]);
if (sections.join() !== 'work,systems,websites,contact') problems.push('Unexpected section order');
if (/<video[^>]*\s(?:autoplay|src)\b/i.test(html)) problems.push('Video must load on demand');
if (!/<video[^>]+preload="none"/i.test(html)) problems.push('Video player must opt out of preloading');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Verified ${references} asset references across the portfolio and demos, ${games.length} games, ${systems.length} systems, and on-demand video markup.`);
}
