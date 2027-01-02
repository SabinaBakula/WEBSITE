import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'esbuild';

// Run with node scripts/verify-contact.mjs. Add --built only after a fresh build.
// Every submission injects a mock fetcher; the global guard prevents real email requests.
const root = fileURLToPath(new URL('../', import.meta.url));
const originalFetch = globalThis.fetch;
let unexpectedRequests = 0;
let passed = 0;
const failures = [];

globalThis.fetch = async () => {
  unexpectedRequests += 1;
  throw new Error('Verification must never use the network. Inject a mock fetcher.');
};

async function test(label, run) {
  try {
    await run();
    passed += 1;
    console.log(`PASS ${label}`);
  } catch (error) {
    failures.push({ label, error });
    console.error(`FAIL ${label}: ${error instanceof Error ? error.message : error}`);
  }
}

async function within(promise, label) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label}: did not settle within 1 second`)), 1000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

const rawFields = Object.freeze({
  name: '  Zoë Morgan  ',
  email: '  zoe+docs@example.com  ',
  interest: '  Docs & AI / café? #100% +  ',
  message: '  First line & details?\nSecond line: 50% + #1 = useful.  ',
});
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json' },
});

// A real AbortSignal-aware mock: neither timeouts nor external aborts can resolve successfully.
function waitForAbort(_url, options) {
  return new Promise((_, reject) => {
    const signal = options?.signal;
    assert(signal instanceof AbortSignal, 'Requests provide an AbortSignal');
    const abort = () => reject(new DOMException('Mock request aborted', 'AbortError'));
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
  });
}

try {
  const bundled = await build({
    absWorkingDir: root,
    entryPoints: ['client/src/lib/contact.ts'],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    logLevel: 'silent',
  });
  assert.equal(bundled.outputFiles.length, 1, 'Contact module bundles without disk output');
  const contact = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);
  const {
    CONTACT_RECIPIENT, CONTACT_ENDPOINT, CONTACT_ACCESS_KEY, CONTACT_LIMITS,
    ContactSubmissionError, getContactFormConfig, prepareContactInquiry, submitContactInquiry,
  } = contact;

  async function rejectsSubmission(label, {
    fields = rawFields,
    consent = true,
    botcheck = false,
    responder = () => jsonResponse({ success: true }),
    options = {},
    kind = 'uncertain',
    expectedCalls = 1,
    checkError = () => {},
    afterStart = () => {},
  } = {}) {
    await test(label, async () => {
      const input = Object.freeze({ ...fields });
      const snapshot = { ...input };
      const calls = [];
      const fetcher = (...args) => {
        calls.push(args);
        return responder(...args);
      };
      try {
        const submission = submitContactInquiry(input, consent, botcheck, { ...options, fetcher });
        afterStart();
        await assert.rejects(within(submission, label), error => {
          assert(error instanceof ContactSubmissionError, `${label}: submission failures use ContactSubmissionError`);
          assert.equal(error.kind, kind, `${label}: correct failure classification`);
          checkError(error);
          return true;
        });
      } finally {
        assert.deepEqual(input, snapshot, `${label}: input remains unchanged`);
        assert.equal(calls.length, expectedCalls, `${label}: no extra requests or automatic retries`);
      }
    });
  }

  await test('public recipient, endpoint, access key, limits and native form configuration', () => {
    assert.equal(CONTACT_RECIPIENT, 'info@tech-docs-pro.com');
    assert.equal(CONTACT_ENDPOINT, 'https://api.web3forms.com/submit');
    assert.equal(new URL(CONTACT_ENDPOINT).protocol, 'https:');
    assert.equal(CONTACT_ACCESS_KEY, '01e47380-ee8c-4cc1-8525-d12bbddddfe5', 'Changing the dashboard recipient does not require replacing this form');
    assert.match(CONTACT_ACCESS_KEY, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, 'Access key is a public UUID');
    assert.deepEqual(CONTACT_LIMITS, { name: 120, email: 254, message: 4000 });
    assert.deepEqual(getContactFormConfig(), {
      action: CONTACT_ENDPOINT,
      hiddenFields: { access_key: CONTACT_ACCESS_KEY, from_name: 'TechDocs website' },
    });
    assert.equal(typeof ContactSubmissionError, 'function');
    assert.equal(typeof submitContactInquiry, 'function');
  });

  await test('pure preparation trims fields, preserves content and does not mutate input', () => {
    const snapshot = { ...rawFields };
    const inquiry = prepareContactInquiry(rawFields);
    assert.deepEqual(inquiry.fields, {
      name: 'Zoë Morgan',
      email: 'zoe+docs@example.com',
      interest: 'Docs & AI / café? #100% +',
      message: 'First line & details?\nSecond line: 50% + #1 = useful.',
    });
    assert.equal(inquiry.recipient, CONTACT_RECIPIENT);
    assert.equal(inquiry.subject, `TechDocs inquiry — ${inquiry.fields.interest}`);
    assert.equal(inquiry.draft, `Hello TechDocs,\n\n${inquiry.fields.message}\n\nArea of interest: ${inquiry.fields.interest}\n\nBest regards,\n${inquiry.fields.name}\nReply to: ${inquiry.fields.email}`);
    assert.deepEqual(rawFields, snapshot);
    assert.notEqual(inquiry.fields, rawFields);
  });

  await test('blank interest receives the existing default', () => {
    for (const interest of ['', '  \n\t ']) {
      const inquiry = prepareContactInquiry({ ...rawFields, interest });
      assert.equal(inquiry.fields.interest, 'A first conversation');
      assert.equal(inquiry.subject, 'TechDocs inquiry — A first conversation');
    }
  });

  await test('mailto subject and body are URL-encoded exactly once', () => {
    const inquiry = prepareContactInquiry(rawFields);
    assert.equal(inquiry.mailto, `mailto:${CONTACT_RECIPIENT}?subject=${encodeURIComponent(inquiry.subject)}&body=${encodeURIComponent(inquiry.draft)}`);
    const mailto = new URL(inquiry.mailto);
    assert.equal(mailto.protocol, 'mailto:');
    assert.equal(mailto.pathname, CONTACT_RECIPIENT);
    assert.equal(mailto.searchParams.get('subject'), inquiry.subject);
    assert.equal(mailto.searchParams.get('body'), inquiry.draft);
    assert.deepEqual([...mailto.searchParams.keys()].sort(), ['body', 'subject']);
  });

  const boundaryEmail = `${'a'.repeat(CONTACT_LIMITS.email - '@example.com'.length)}@example.com`;
  await test('exact name, email and message limits are accepted after trimming', () => {
    const fields = { name: 'n'.repeat(120), email: boundaryEmail, interest: '', message: 'm'.repeat(4000) };
    const inquiry = prepareContactInquiry(Object.freeze(Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, `  ${value}  `]))));
    assert.equal(inquiry.fields.name.length, 120);
    assert.equal(inquiry.fields.email.length, 254);
    assert.equal(inquiry.fields.message.length, 4000);
  });

  const invalidFields = [
    ['blank name', { name: ' \n\t ' }],
    ['blank message', { message: ' \n\t ' }],
    ['blank email', { email: ' ' }],
    ['email without an at sign', { email: 'not-an-email' }],
    ['email with two at signs', { email: 'two@@example.com' }],
    ['email with whitespace', { email: 'has space@example.com' }],
    ['email without a domain suffix', { email: 'person@example' }],
    ['email without a local part', { email: '@example.com' }],
    ['name above its limit', { name: 'n'.repeat(121) }],
    ['email above its limit', { email: `a${boundaryEmail}` }],
    ['message above its limit', { message: 'm'.repeat(4001) }],
  ];
  for (const [label, override] of invalidFields) {
    const fields = { ...rawFields, ...override };
    await test(`pure validation rejects ${label}`, () => {
      const input = Object.freeze(fields);
      const snapshot = { ...input };
      assert.throws(() => prepareContactInquiry(input), Error);
      assert.deepEqual(input, snapshot);
    });
    await rejectsSubmission(`submission rejects ${label} without a request`, {
      fields, kind: 'validation', expectedCalls: 0,
    });
  }

  await rejectsSubmission('field validation precedes consent and honeypot validation', {
    fields: { ...rawFields, name: '' }, consent: false, botcheck: true,
    kind: 'validation', expectedCalls: 0,
    checkError: error => assert.match(error.message, /name/i),
  });
  await rejectsSubmission('missing consent makes no request and is checked before the honeypot', {
    consent: false, botcheck: true, kind: 'validation', expectedCalls: 0,
    checkError: error => assert.match(error.message, /agree|consent/i),
  });
  await rejectsSubmission('checked honeypot makes no request', {
    botcheck: true, kind: 'validation', expectedCalls: 0,
  });

  await test('success sends exactly one allowlisted JSON POST and returns the prepared inquiry', async () => {
    const input = Object.freeze({
      ...rawFields,
      access_key: 'must-not-override', subject: 'must-not-override', from_name: 'must-not-override',
      replyto: 'must-not-override@example.com', consent: 'must-not-override', botcheck: true,
      recipient: 'must-not-forward@example.com', _next: 'https://example.com/unwanted',
      unexpected: 'must-not-be-forwarded',
    });
    const snapshot = { ...input };
    const expected = prepareContactInquiry(input);
    const calls = [];
    const result = await within(submitContactInquiry(input, true, false, {
      fetcher: async (url, options) => {
        calls.push({ url, options });
        return jsonResponse({ success: true, message: 'Submission accepted' });
      },
    }), 'successful submission');
    assert.deepEqual(result, expected);
    assert.deepEqual(input, snapshot);
    assert.equal(calls.length, 1, 'Success is not retried');
    const [{ url, options }] = calls;
    assert.equal(String(url), CONTACT_ENDPOINT);
    assert.equal(options.method, 'POST');
    assert.equal(new Headers(options.headers).get('Content-Type'), 'application/json');
    assert.equal(new Headers(options.headers).get('Accept'), 'application/json');
    assert.equal(options.credentials, 'omit', 'No cross-origin cookies are sent');
    assert(options.signal instanceof AbortSignal);
    assert.equal(typeof options.body, 'string');
    assert.deepEqual(JSON.parse(options.body), {
      ...expected.fields,
      access_key: CONTACT_ACCESS_KEY,
      from_name: 'TechDocs website',
      subject: expected.subject,
      replyto: expected.fields.email,
      consent: 'Agreed to share inquiry with Web3Forms and Gmail for a response',
      botcheck: false,
    });
  });

  for (const status of [400, 429, 500]) {
    for (const success of [false, true]) {
      await rejectsSubmission(`HTTP ${status} with success=${success} is rejected and never retried`, {
        responder: () => jsonResponse({ success }, status), kind: 'rejected',
      });
    }
  }
  await rejectsSubmission('HTTP 200 with explicit success=false is rejected', {
    responder: () => jsonResponse({ success: false }), kind: 'rejected',
  });
  await rejectsSubmission('malformed JSON is uncertain, not success', {
    responder: () => new Response('<html>not JSON</html>', { status: 200 }),
  });
  for (const [label, body] of [
    ['missing success', {}], ['null result', null], ['array result', []],
    ['string true', { success: 'true' }], ['numeric success', { success: 1 }],
    ['null success', { success: null }],
  ]) {
    await rejectsSubmission(`${label} is uncertain, not success`, { responder: () => jsonResponse(body) });
  }
  await rejectsSubmission('network rejection is uncertain and never retried', {
    responder: async () => { throw new TypeError('Mock network failure'); },
  });
  await rejectsSubmission('JSON body read failure is uncertain and never retried', {
    responder: async () => ({ ok: true, status: 200, json: async () => { throw new Error('Mock interrupted response'); } }),
  });
  await rejectsSubmission('request timeout aborts the mock and is uncertain', {
    responder: waitForAbort, options: { timeoutMs: 15 },
  });

  const external = new AbortController();
  await rejectsSubmission('external abort cancels the mock and is uncertain', {
    responder: waitForAbort, options: { signal: external.signal },
    afterStart: () => external.abort(),
  });
  const preAborted = new AbortController();
  preAborted.abort();
  await rejectsSubmission('already-aborted signal sends no request', {
    options: { signal: preAborted.signal }, expectedCalls: 0,
  });

  await test('default timeout is 25 seconds without waiting 25 seconds', async () => {
    const originalSetTimeout = globalThis.setTimeout;
    const scheduled = [];
    globalThis.setTimeout = (callback, delay, ...args) => {
      scheduled.push(delay);
      return originalSetTimeout(callback, Math.min(delay, 100), ...args);
    };
    try {
      await submitContactInquiry(rawFields, true, false, { fetcher: async () => jsonResponse({ success: true }) });
      assert(scheduled.includes(25_000), 'Default timeout is exactly 25,000 ms');
    } finally {
      globalThis.setTimeout = originalSetTimeout;
    }
  });

  function checkCopy(text, label) {
    assert(!/formsubmit/i.test(text), `${label}: no stale FormSubmit references`);
    const visible = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert(!/\b(?:your (?:email|message|inquiry) (?:has been |was |is )?(?:successfully )?delivered|(?:email|message|inquiry) delivered successfully|delivery (?:is |was )?confirmed)\b/i.test(visible), `${label}: no unsupported inbox-delivery claim`);
  }

  for (const relative of ['client/src/pages/Home.tsx', 'client/src/components/ContactDialog.tsx', 'client/src/pages/ThankYou.tsx']) {
    await test(`${relative}: migrated provider and honest delivery wording`, async () => {
      const source = await readFile(resolve(root, relative), 'utf8');
      checkCopy(source, relative);
      if (relative.endsWith('Home.tsx') || relative.endsWith('ContactDialog.tsx')) {
        assert(/web3forms/i.test(source), `${relative}: provider is identified`);
      }
    });
  }
  if (process.argv.includes('--built')) {
    await test('fresh built home and thank-you pages have no stale provider or false delivery claims', async () => {
      for (const relative of ['dist/site/index.html', 'dist/site/thank-you/index.html']) {
        checkCopy(await readFile(resolve(root, relative), 'utf8'), relative);
      }
    });
  }
  await test('all checks used injected mocks and made zero real network requests', () => {
    assert.equal(unexpectedRequests, 0);
  });
} finally {
  globalThis.fetch = originalFetch;
}

console.log(`TechDocs contact verification: ${passed} passed, ${failures.length} failed. No real email was sent.`);
if (failures.length) {
  for (const { label, error } of failures) {
    console.error(`\n${label}\n${error instanceof Error ? error.stack : error}`);
  }
  process.exitCode = 1;
}
