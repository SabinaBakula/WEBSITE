import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { validateOrigin } from './origin.mjs';

const workflow = await readFile('.github/workflows/pages.yml', 'utf8');
const normalization = workflow.match(/^\s+(export SITE_URL=.*)$/m)?.[1];
assert(normalization, 'The Pages workflow explicitly normalizes its deployment URL');

function normalize(input) {
  return execFileSync('bash', ['-e', '-c', `${normalization}\nprintf '%s' "$SITE_URL"`], {
    env: { ...process.env, SITE_URL: input },
    encoding: 'utf8',
  });
}

for (const [input, expected] of [
  ['http://www.tech-docs-pro.com', 'https://www.tech-docs-pro.com'],
  ['https://www.tech-docs-pro.com', 'https://www.tech-docs-pro.com'],
  ['http://sabinabakula.github.io/WEBSITE/', 'https://sabinabakula.github.io/WEBSITE/'],
  ['https://sabinabakula.github.io/WEBSITE/', 'https://sabinabakula.github.io/WEBSITE/'],
]) {
  assert.equal(normalize(input), expected, `Preserve the hostname and base path for ${input}`);
  assert(validateOrigin(expected), 'The resulting public URL passes the unchanged HTTPS validation');
}

for (const invalid of [
  'ftp://www.tech-docs-pro.com',
  'http://localhost',
  'http://user:password@www.tech-docs-pro.com',
  'http://www.tech-docs-pro.com/?query=1',
]) {
  assert.throws(() => validateOrigin(normalize(invalid)), 'Normalization must not bypass origin validation');
}

console.log('Pages workflow: HTTP/HTTPS custom domains and repository base paths verified; unsafe origins remain rejected.');
