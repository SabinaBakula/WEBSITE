import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const ids = ['ai-agents-identities', 'runaway-agents', 'cyber-snacks', 'supply-chain-security', 'ciso-supply-chain-risk'];
const expectedDurations = ['20:53', '24:04', '13:55', '7:06', '7:20'];
const html = await readFile(resolve('dist/site/index.html'), 'utf8');
assert(html.includes('id="podcast-episodes"'), 'Podcast library is prerendered on the home page');
assert.equal((html.match(/id="episode-/g) || []).length, 5, 'All five episodes are visible');
assert(html.includes('I interview Jakob Premrn, an experienced cybersecurity analyst'), 'Podcast introduction identifies Sabina’s interview partner');
for (const url of ['https://www.linkedin.com/in/jakob-premrn-594842121', 'https://www.premrn-security.com/']) {
  const link = [...html.matchAll(/<a\b[^>]*>/g)].map(match => match[0]).find(tag => tag.includes(`href="${url}"`));
  assert(link, `${url}: guest link is prerendered`);
  assert(link.includes('target="_blank"') && link.includes('rel="noopener noreferrer"'), `${url}: external link opens safely`);
  assert(link.includes('aria-label=') && link.includes('Jakob Premrn'), `${url}: link has a descriptive accessible name`);
}
assert.equal((html.match(/class="podcast-cover"/g) || []).length, 5, 'Every episode has an accessible play button');
assert.equal((html.match(/>Play episode /g) || []).length, 5, 'Every episode has a play action');
const declaredBase = html.match(/data-base-path="([^"]+)"/)?.[1];
assert(declaredBase, 'The page declares its deployment base path');
const navigationBase = declaredBase === 'auto' ? './' : declaredBase;
assert(html.includes(`href="${navigationBase}#podcast-episodes"`), 'Podcast navigation matches the configured custom domain or GitHub Pages base');
assert(!html.includes('class="podcast-video"'), 'No podcast video is mounted or requested before visitor interaction');
for (const [index, id] of ids.entries()) {
  assert(html.includes(`id="episode-${id}"`), `${id}: card is present`);
  assert(html.includes(expectedDurations[index]), `${id}: duration is accurate`);
  for (const ext of ['mp4', 'jpg']) {
    const file = resolve(`dist/site/media/podcasts/${id}.${ext}`);
    const info = await stat(file);
    assert(info.size > 0, `${id}: ${ext} is nonempty`);
    assert(info.size < 100 * 1024 * 1024, `${id}: ${ext} is within GitHub's file limit`);
    assert(html.includes(`media/podcasts/${id}.${ext}`), `${id}: ${ext} link exists in HTML`);
  }
}
const source = await readFile(resolve('client/src/components/PodcastEpisodes.tsx'), 'utf8');
assert(source.includes('preload="none"'), 'Media is not eagerly preloaded');
assert(source.includes('controls playsInline'), 'Native controls and mobile playback are enabled');
assert(source.includes('onError='), 'A media failure has a visible fallback');
assert(source.includes('selectedEpisode &&'), 'The shared player is mounted only after selecting an episode');
console.log('TechDocs podcasts: all five cards, durations, posters, MP4s, lazy player and GitHub Pages navigation verified.');
