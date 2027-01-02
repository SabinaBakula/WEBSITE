import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile('dist/site/index.html', 'utf8');
const section = html.match(/<section class="references-section"[\s\S]*?<\/section>/)?.[0];
assert(section, 'Client references are present in prerendered home-page HTML');
assert.equal((section.match(/class="reference-card"/g) || []).length, 6, 'Exactly six client recommendations are visible');
assert.equal((section.match(/<blockquote\b/g) || []).length, 6, 'Every recommendation is a semantic quotation');
assert.equal((section.match(/<figcaption\b/g) || []).length, 6, 'Every quotation has an attribution');

for (const author of ['Uršula Grošelj', 'Uroš Valant', 'Robert Vilhar', 'Bojan Mohorič', 'Marko Kemal Puc, Ph.D.', 'Theodoros Galiandras (Theo)']) {
  assert(section.includes(author), `Correct author: ${author}`);
}
for (const domain of ['https://nil.com/en/', 'https://creaplus.com/', 'https://aviatnetworks.com/', 'https://kontron-slovenia.com/', 'https://www.morela.si/', 'https://www.nspa.nato.int/']) {
  assert(section.includes(`href="${domain}"`), `Official company link: ${domain}`);
}
const excerptChecks = [
  'She always delivers her documents on time and she is a very responsive person.',
  'I would definitely recommend Mrs. Bakula’s services',
  'Sabina is a disciplined and creative person',
  'Her Reference Manuals, Troubleshooting Guides, Installation Guides and other documents have always been delivered on time.',
  'exceptional linguistic skills, cultural understanding, and attention to details.',
  'Always honest, accurate, enthusiastic, professional meeting planned targets and deadlines.',
];
for (const excerpt of excerptChecks) assert(section.includes(excerpt), 'Source-faithful English excerpt: ' + excerpt);
assert(section.includes('Formerly Iskratel'), 'Historical Iskratel affiliation remains clear');
assert(section.includes('Collaboration at Telsima, 2006–2008'), 'Telsima relationship is not falsely presented as a simple rename');
assert(section.includes('Personal recommendation · NATO project'), 'NSPA reference is attributed personally, not as institutional endorsement');
assert(section.includes('Roles reflect the time of the recommendation.'), 'Historical roles are not asserted to be current');
assert(!section.includes('mailto:') && !section.includes('tel:'), 'No personal contact details are exposed');
assert(!section.includes('<img'), 'No original scans, signatures or profile photos are published');
for (const privateFragment of ['robert.vilhar@', 'bojan.mohoric@', '32119514', '272186']) assert(!section.includes(privateFragment), 'Private source details excluded');
for (const tag of section.matchAll(/<a\b[^>]+>/g)) {
  assert(tag[0].includes('target="_blank"'), 'External link opens separately');
  assert(tag[0].includes('rel="noopener noreferrer"'), 'External link has safe relationship flags');
  assert(tag[0].includes('aria-label='), 'External link has an accessible descriptive name');
}
const declaredBase = html.match(/data-base-path="([^"]+)"/)?.[1];
assert(declaredBase, 'The page declares its deployment base path');
const navigationBase = declaredBase === 'auto' ? './' : declaredBase;
const referenceLinks = [...html.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map(match => match[1]);
assert(referenceLinks.filter(href => href === '#references' || href === `${navigationBase}#references`).length >= 2, 'References can be reached from navigation and footer at the configured base path');
assert(html.includes('id="podcast-episodes"'), 'Existing podcast library is preserved');
assert(html.includes('id="meet-sabina"'), 'Personal introduction is preserved');
console.log('TechDocs references: six sourced English quotations, correct authors, historical affiliations, official websites, privacy and navigation verified.');

const linkedinProfiles = [
  'https://www.linkedin.com/in/ursula-groselj',
  'https://www.linkedin.com/in/uro%C5%A1-valant-0107848',
  'https://www.linkedin.com/in/robert-vilhar-626bb29',
  'https://www.linkedin.com/in/bojan-mohori%C4%8D-aa15962b',
  'https://www.linkedin.com/in/theodoros-galiandras-theo-5b87b2128',
];
for (const profile of linkedinProfiles) assert(section.includes(`href="${profile}"`), 'Verified personal profile: ' + profile);
assert.equal((section.match(/> LinkedIn profile /g) || []).length, 5, 'Exactly five links are labelled as verified personal profiles');
assert.equal((section.match(/> Find on LinkedIn /g) || []).length, 1, 'Unverified profile uses one clearly labelled search link');
assert(section.includes('Personal profile not yet verified'), 'Search fallback is explicitly explained');
assert(section.includes('keywords=Marko%20Kemal%20Puc%20Morela'), 'Marko search includes his identifying name and employer');
assert(!section.includes('marko-puc-87a666a2'), 'Different same-named professional is never linked');
console.log('LinkedIn: five verified personal profile URLs and one clearly labelled Marko Kemal Puc search verified.');
