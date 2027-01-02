# Contact form: provider and delivery verification

## Observed FormSubmit failure — 2 January 2027

The public site https://sabinabakula.github.io/WEBSITE/ used a native POST to `https://formsubmit.co/sabina.bakula@gmail.com`. A single clearly labelled troubleshooting test reached Chrome's `DNS_PROBE_FINISHED_NXDOMAIN` page, not a provider acknowledgement. The sandbox system resolver also failed to resolve formsubmit.co. Google DNS (`https://dns.google/resolve?name=formsubmit.co&type=A`) and Cloudflare DNS (`https://cloudflare-dns.com/dns-query?name=formsubmit.co&type=A`, Accept application/dns-json) both returned DNS Status 3 with no A answer. The form's method and absolute return URL were otherwise present and correct. No retry was made.

FormSubmit's official documentation was available through the text extraction service, but that did not establish live DNS availability in the browser. Historical documentation: https://formsubmit.co/help and https://formsubmit.co/documentation.

## Replacement approved through user-provided public form key

The owner supplied a Web3Forms public Access Key after the proposed switch. This key is intended for a client-side send-only form, not a private submissions/history/account key. It is configured in client/src/lib/contact.ts. At the initial rollout, the intended recipient was the owner's personal Gmail. The later business-recipient change is documented separately below; the original test record is historical, not evidence of delivery to the business inbox.

Official sources reviewed:

- https://web3forms.com/ — free plan stated as 250 submissions/month; client-side static forms supported.
- https://docs.web3forms.com/getting-started/api-reference — JSON POST to https://api.web3forms.com/submit; access_key required, email/replyto, subject, botcheck, optional redirect. A successful HTTP response with success=true acknowledges submission.
- https://docs.web3forms.com/getting-started/faq — Access Key is public/send-only; submissions stored three years by default, adjustable down to seven days in form settings; technical metadata can be stored. Web3Creative is based in India with US infrastructure and other service providers.
- https://docs.web3forms.com/how-to-guides/js-frameworks/react-js/react-js — browser fetch with application/json and acceptance based on JSON success.
- https://web3forms.com/privacy and https://web3forms.com/dpa — owner should review before public launch. No retention-setting change was made to the owner's account.

No paid plan was purchased, no server was added, and no private API key was requested or embedded.

## One real browser test — API acceptance confirmed

Exactly one real Web3Forms test was submitted through the repaired website form in the managed preview. All other request-path tests inject mocks.

- Test identity: `TechDocs test 2027-01-02T13:18:52.037Z`.
- Email subject: `TechDocs inquiry — A first conversation`.
- Body clearly marked TECHNICAL TEST, not a customer inquiry.
- Submitted email/reply address: the owner's existing sabina.bakula@gmail.com.
- API HTTP status: 200.
- Response: `success: true`, message `Form submitted successfully!`.
- Website displayed its inline submission acknowledgement and did not navigate away.
- Inbox receipt is NOT independently confirmed; the owner must verify arrival (including Spam/Promotions). An API acknowledgement is not proof of mailbox delivery.

The original public GitHub site has not been modified. The repaired source is saved in the managed workspace and synchronized to the prepared existing-repository working copy without overwriting its local podcast media paths.

## Business recipient change — 2 January 2027

The owner confirmed her business email is info@tech-docs-pro.com (without www). Her Web3Forms screenshot at 15:00 local time shows this as the sole Recipient Emails entry on the same existing form. She was instructed to save that section and then asked to continue. The form ID/public Access Key remains unchanged. The account login may remain the personal Gmail; it is separate from the selected notification recipient.

The website's displayed recipient, manual email draft, footer, privacy contact and Organization/Person contact metadata now use info@tech-docs-pro.com. The browser payload does not select a destination address; Web3Forms dashboard settings control actual routing. No business-inbox receipt has yet been independently confirmed, and no additional real email test was sent during this address-only update.

The owner also set www.tech-docs-pro.com as the GitHub Pages custom domain and changed Squarespace A/www CNAME records to GitHub while preserving Google's MX record. The existing GitHub workflow derives SITE_URL from configure-pages, so rebuilding is required to remove the old /WEBSITE asset base. A fresh check at 15:02 local time still found no valid HTTPS hostname certificate for www; public launch is not confirmed. Neither GitHub repository source nor domain settings were changed by the agent during this update.

At 15:06 local time the owner approved enabling GitHub access. Authenticated read-only API calls confirmed account SabinaBakula and admin/push access to SabinaBakula/WEBSITE. Pages reports build_type=workflow, cname=www.tech-docs-pro.com, https_enforced=false and no issued https_certificate in the response. The latest completed successful workflow was run 52978579956 at existing main commit 709e64892b998290676cb5788139fdf7ec72845f. The agent fetched that branch and confirmed the prepared local source is based on the same commit, with no intervening remote changes. No public source push has been made; approval for the prepared public update is separate from connecting the account.

## Repeatable checks

`node scripts/verify-contact.mjs` uses injected fetch mocks and blocks accidental global network calls. `--built` also verifies fresh prerendered pages. `scripts/verify-contact-browser.js` exports runContactBrowserChecks() for the running website's browser; it intercepts all contact requests and sends no real messages. It verifies validation, consent, preserved fields, duplicate suppression, pending-state protection, uncertainty, email draft round-trip and success focus/acknowledgement. Do not repeat the real test merely to rerun these checks.
