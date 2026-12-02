// Preloaded by every `npm run sweep:*` (node --import): the sweeps test our
// own pages, so the third-party services the app calls from the browser are
// answered here instead of over the network. Today that is the free
// machine-translation API the colour pages use for colour names: on a CI
// runner it can answer slowly or rate-limit, and a page still waiting on it
// never reaches "networkidle" (asset-status sweep, 2 Dec 2026).
//
// It is answered the way the service says its daily limit is used up, which
// the app already handles quietly (it keeps the name it has). Blocking the
// host instead would log a console error, which several sweeps count.
import { chromium } from "playwright";

const SERVICES = "**://api.mymemory.translated.net/**";
const QUOTA_USED = JSON.stringify({
  responseData: { translatedText: "" },
  responseDetails: "Sweep: translation daily limit reached",
  responseStatus: 429,
});

const answer = (target) =>
  target.route(SERVICES, (route) => route.fulfill({ status: 200, contentType: "application/json", body: QUOTA_USED }));

const launch = chromium.launch.bind(chromium);
chromium.launch = async (...args) => {
  const browser = await launch(...args);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...options) => {
    const context = await newContext(...options);
    await answer(context);
    return context;
  };
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (...options) => {
    const page = await newPage(...options);
    await answer(page);
    return page;
  };
  return browser;
};
