// Import this module in the running website's browser and call runContactBrowserChecks().
// All contact requests are mocked. No real email is sent by these checks.
export async function runContactBrowserChecks() {
  const originalFetch = window.fetch;
  const endpoint = "https://api.web3forms.com/submit";
  const checks = [];
  const calls = [];
  let mode = "rejected";
  let releasePending;
  const pause = () => new Promise(resolve => setTimeout(resolve, 40));
  const assert = (condition, message) => { if (!condition) throw new Error(message); checks.push(message); };
  const form = () => document.querySelector("form.contact-form");
  const dialog = () => document.querySelector('[role="dialog"]');
  const button = text => [...dialog().querySelectorAll("button")].find(item => item.textContent.trim() === text);
  const fill = (name, value) => {
    const input = form().elements.namedItem(name);
    const prototype = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : input instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, "value").set.call(input, value);
    input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
  };
  const message = "Browser-only QA draft: preserve this text. No real message is sent.";
  window.fetch = async (url, options) => {
    if (String(url) !== endpoint) return originalFetch.call(window, url, options);
    calls.push(JSON.parse(options.body));
    if (mode === "pending") return new Promise(resolve => { releasePending = resolve; });
    if (mode === "network") throw new TypeError("Simulated network failure");
    return new Response(JSON.stringify({ success: false }), { status: 400, headers: { "Content-Type": "application/json" } });
  };
  try {
    assert(Boolean(form()), "Contact form is open");
    form().requestSubmit();
    await pause();
    assert(calls.length === 0, "Empty input makes no request");
    assert(document.activeElement?.id === "contact-form-error", "Validation error receives keyboard focus");
    fill("name", "QA Reviewer");
    fill("email", "qa@example.com");
    fill("interest", "White Papers");
    fill("message", message);
    await pause();
    form().requestSubmit();
    await pause();
    assert(calls.length === 0, "Missing consent makes no request");
    assert(document.querySelector(".form-error")?.textContent.includes("agree"), "Missing consent is explained");
    form().elements.namedItem("consent").click();
    form().requestSubmit();
    await pause();
    assert(calls.length === 1, "One request is attempted after valid input and consent");
    assert(form().elements.namedItem("message").value === message, "Provider rejection preserves message");
    assert(form().elements.namedItem("interest").value === "White Papers", "Provider rejection preserves selected service");
    assert(!form().querySelector('[type="submit"]').disabled, "Provider rejection re-enables submission");
    mode = "pending";
    form().requestSubmit();
    form().requestSubmit();
    await pause();
    assert(calls.length === 2, "Pending request blocks a second simultaneous submission");
    assert(form().querySelector('[type="submit"]').disabled, "Pending submission has a disabled send button");
    dialog().querySelector('[aria-label="Close dialog"]')?.click();
    await pause();
    assert(Boolean(form()), "Pending inquiry cannot be accidentally closed");
    releasePending(new Response(JSON.stringify({ success: false }), { status: 400 }));
    await pause();
    mode = "network";
    form().requestSubmit();
    await pause();
    assert(document.querySelector(".form-error")?.textContent.includes("couldn’t confirm"), "Network failure explains delivery uncertainty");
    assert(form().elements.namedItem("message").value === message, "Network failure preserves message");
    button("Prepare email fallback").click();
    await pause();
    assert(dialog().querySelector("pre")?.textContent.includes(message), "Email fallback contains the original draft");
    const mailto = dialog().querySelector('a[href^="mailto:"][class*="button"]');
    assert(Boolean(mailto) && new URL(mailto.href).searchParams.get("body").includes(message), "Email fallback link contains the correct encoded body");
    button("Edit inquiry").click();
    await pause();
    assert(form().elements.namedItem("message").value === message, "Editing the fallback restores the message");
    assert(form().elements.namedItem("email").value === "qa@example.com", "Editing the fallback restores the email");
    form().elements.namedItem("consent").click();
    window.fetch = async (url, options) => {
      if (String(url) !== endpoint) return originalFetch.call(window, url, options);
      calls.push(JSON.parse(options.body));
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    form().requestSubmit();
    await pause();
    assert(!form(), "API acceptance replaces the form with confirmation");
    assert(dialog().querySelector('[role="status"]')?.textContent.includes("accepted your message"), "Confirmation states provider acceptance, not inbox delivery");
    assert(document.activeElement?.textContent.includes("Your inquiry has been submitted"), "Success heading receives keyboard focus");
    button("Done").click();
    await pause();
    assert(!dialog(), "Done closes the confirmation");
    return { passed: checks.length, checks, requestsMocked: calls.length, realEmailsSent: 0 };
  } finally {
    releasePending?.(new Response(JSON.stringify({ success: false }), { status: 400 }));
    window.fetch = originalFetch;
  }
}
