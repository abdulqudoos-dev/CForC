/* CForC extension popup.
 * Everything runs only on the tab you click the extension on (activeTab).
 * Nothing is ever submitted for you. */

const $ = (id) => document.getElementById(id);
const store = {
  get: (keys) => new Promise((r) => chrome.storage.local.get(keys, r)),
  set: (obj) => new Promise((r) => chrome.storage.local.set(obj, r)),
};

function status(msg, kind = "") {
  const el = $("status");
  el.textContent = msg;
  el.className = kind;
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function run(tab, func, args = []) {
  const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args });
  return res?.result;
}

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/* ------------------------- injected: read a job ------------------------- */
function extractJob() {
  const pick = (selectors) => {
    for (const s of selectors.split(",")) {
      const el = document.querySelector(s.trim());
      const t = el && (el.innerText || el.textContent || "").trim();
      if (t) return t;
    }
    return "";
  };
  const host = location.hostname;
  let title = "";
  let company = "";
  let where = "";
  let description = "";
  let source = "web";
  let url = location.href;

  if (host.includes("linkedin.com")) {
    source = "linkedin";
    title = pick(".job-details-jobs-unified-top-card__job-title, .jobs-unified-top-card__job-title, .top-card-layout__title, h1");
    company = pick(".job-details-jobs-unified-top-card__company-name, .jobs-unified-top-card__company-name, .topcard__org-name-link");
    where = pick(".job-details-jobs-unified-top-card__primary-description-container .tvm__text, .jobs-unified-top-card__bullet, .topcard__flavor--bullet");
    description = pick("#job-details, .jobs-description__content, .jobs-box__html-content, .show-more-less-html__markup, .description__text");
    const id = new URL(location.href).searchParams.get("currentJobId");
    if (id) url = `https://www.linkedin.com/jobs/view/${id}/`;
  } else if (host.includes("indeed.")) {
    source = "indeed";
    title = pick('[data-testid="jobsearch-JobInfoHeader-title"], .jobsearch-JobInfoHeader-title, h1');
    company = pick('[data-testid="inlineHeader-companyName"], [data-company-name="true"], .jobsearch-CompanyInfoContainer a');
    where = pick('[data-testid="inlineHeader-companyLocation"], [data-testid="job-location"]');
    description = pick("#jobDescriptionText, .jobsearch-jobDescriptionText");
  } else if (host.includes("myworkdayjobs.com") || host.includes("workday")) {
    source = "workday";
    title = pick('[data-automation-id="jobPostingHeader"], h2, h1');
    where = pick('[data-automation-id="locations"] dd, [data-automation-id="locations"]');
    description = pick('[data-automation-id="jobPostingDescription"]');
    company = (document.title.split(/[-|–]/).pop() || host.split(".")[0]).trim();
  } else if (host.includes("greenhouse.io")) {
    source = "greenhouse";
    title = pick(".job__title h1, .app-title, h1");
    company = pick(".company-name, .job__company") || (document.title.match(/at (.+)$/) || [])[1] || "";
    where = pick(".job__location, .location");
    description = pick(".job__description, #content");
  } else if (host.includes("lever.co")) {
    source = "lever";
    title = pick(".posting-headline h2, h2");
    where = pick(".posting-categories .location, .sort-by-time");
    description = pick('[data-qa="job-description"], .posting-page .content, .section-wrapper.page-full-width');
    company = (document.title.split(" - ")[0] || "").trim();
  } else if (host.includes("ashbyhq.com")) {
    source = "ashby";
    title = pick("h1");
    description = pick('[class*="descriptionText"], #overview');
    company = (document.title.split("@").pop() || "").trim();
  }

  if (!title) title = pick("h1");
  if (!description) {
    let best = null;
    let bestScore = 0;
    document.querySelectorAll("article, main, section, div").forEach((el) => {
      const text = el.innerText || "";
      if (text.length < 400 || text.length > 30000) return;
      const blocks = el.querySelectorAll("li, p").length;
      if (blocks < 3) return;
      const score = blocks * 40 + Math.min(text.length, 8000) - el.querySelectorAll("a").length * 40 - el.querySelectorAll("input, button").length * 80;
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });
    description = best ? best.innerText.trim() : "";
  }
  const selection = String(window.getSelection() || "").trim();
  if (selection.length > 200) description = selection;
  if (!company) company = document.querySelector('meta[property="og:site_name"]')?.content || "";

  return { title: title.slice(0, 160), company: company.slice(0, 120), location: where.slice(0, 120), description: description.slice(0, 20000), url, source };
}

/* --------------------- injected: read the CForC profile ------------------ */
function readProfile() {
  try {
    const raw = localStorage.getItem("cforc-store-v1");
    if (!raw) return null;
    const st = JSON.parse(raw).state || {};
    const p = st.profile || {};
    const resumes = st.resumes || [];
    const master = resumes.find((r) => r.id === p.defaultResumeId) || resumes[0];
    const exp = master && master.experience && master.experience[0];
    return {
      profile: p,
      currentTitle: (exp && exp.role) || p.headline || "",
      currentCompany: (exp && exp.company) || "",
      origin: location.origin,
    };
  } catch {
    return null;
  }
}

/* ------------------------- injected: fill a form ------------------------- */
function fillForm(d) {
  const p = d.profile || {};
  const parts = (p.name || "").trim().split(/\s+/);
  const first = parts[0] || "";
  const last = parts.slice(1).join(" ");
  const rules = [
    [/first.?name|given.?name|fname|forename/, first],
    [/last.?name|family.?name|surname|lname/, last],
    [/e-?mail/, p.email],
    [/phone|mobile|telephone|\btel\b/, p.phone],
    [/linkedin/, p.linkedin],
    [/github/, p.github],
    [/portfolio|behance|dribbble/, p.portfolio || p.website],
    [/website|personal.?site|\burl\b|blog/, p.website || p.portfolio],
    [/\b(full.?name|your.?name|legal.?name|candidate.?name|name)\b/, p.name],
    [/\bcity\b|location|where.*based/, p.location],
    [/current.?(company|employer)|most.?recent.?employer/, d.currentCompany],
    [/current.?(title|role|position)|job.?title|headline/, d.currentTitle],
    [/salary|compensation|pay.?expect/, p.salaryExpectation],
    [/notice|start.?date|availability|when.*start/, p.noticePeriod],
    [/authori[sz]|visa|sponsor|right.?to.?work|work.?permit/, p.workAuthorization],
    [/relocat/, p.relocation],
    [/years.?(of)?.?experience/, p.yearsExperience],
  ];
  const skipName = /company|employer|school|university|college|reference|manager|user.?name|file|referr/;

  const describe = (el) => {
    const bits = [el.name, el.id, el.placeholder, el.getAttribute("aria-label"), el.getAttribute("autocomplete"), el.getAttribute("data-automation-id"), el.getAttribute("data-qa")];
    if (el.id) {
      const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (l) bits.push(l.innerText);
    }
    const wrap = el.closest("label");
    if (wrap) bits.push(wrap.innerText);
    const by = el.getAttribute("aria-labelledby");
    if (by) by.split(/\s+/).forEach((i) => bits.push(document.getElementById(i)?.innerText));
    if (bits.filter(Boolean).join("").length < 3) {
      const near = el.closest("div, li, fieldset")?.querySelector("label, legend");
      if (near) bits.push(near.innerText);
    }
    return bits.filter(Boolean).join(" ").toLowerCase();
  };

  const setValue = (el, v) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  };

  const fields = document.querySelectorAll(
    'input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=password]):not([type=search]), textarea',
  );
  let filled = 0;
  fields.forEach((el) => {
    if (el.disabled || el.readOnly || el.value.trim() || !el.offsetParent) return;
    const label = describe(el);
    if (!label) return;
    for (const [re, val] of rules) {
      if (!val || !re.test(label)) continue;
      if (re.source.includes("full.?name") && skipName.test(label)) continue;
      if (el.type === "email" && !/@/.test(val)) continue;
      setValue(el, val);
      el.style.outline = "2px solid #4f46e5";
      el.style.outlineOffset = "1px";
      el.style.background = "#f6f5ff";
      filled++;
      break;
    }
  });
  return { filled, total: fields.length };
}

/* --------------------------------- UI ----------------------------------- */

async function renderQuick() {
  const { synced } = await store.get("synced");
  const list = $("quick-list");
  const p = synced?.profile;
  if (!p) return;
  const items = [
    ["Full name", p.name],
    ["Email", p.email],
    ["Phone", p.phone],
    ["Location", p.location],
    ["LinkedIn", p.linkedin],
    ["GitHub", p.github],
    ["Portfolio", p.portfolio],
    ["Website", p.website],
    ...(p.links || []).map((l) => [l.label || "Link", l.url]),
    ["Work authorization", p.workAuthorization],
    ["Notice period", p.noticePeriod],
    ["Salary", p.salaryExpectation],
  ].filter(([, v]) => v && String(v).trim());
  if (!items.length) return;
  list.textContent = "";
  for (const [k, v] of items) {
    const b = document.createElement("button");
    b.className = "q";
    const ks = document.createElement("span");
    ks.className = "k";
    ks.textContent = k;
    const vs = document.createElement("span");
    vs.className = "v";
    vs.textContent = v;
    b.append(ks, vs);
    b.addEventListener("click", async () => {
      await navigator.clipboard.writeText(v);
      b.classList.add("copied");
      setTimeout(() => b.classList.remove("copied"), 1200);
    });
    list.appendChild(b);
  }
  if (synced.at) $("sync-sub").textContent = `Last synced ${new Date(synced.at).toLocaleString()}`;
}

async function appUrl() {
  const { appUrl } = await store.get("appUrl");
  return appUrl || "";
}

async function sync(silent = false) {
  const tab = await activeTab();
  let data = null;
  try {
    data = await run(tab, readProfile);
  } catch {
    data = null;
  }
  if (!data) {
    if (silent) return false;
    const url = await appUrl();
    if (url) {
      status("Open your CForC tab and click “Sync my profile” there. Opening it now…");
      chrome.tabs.create({ url: `${url}/app/profile` });
    } else {
      status("Open your CForC site, then click “Sync my profile” on that tab.", "error");
    }
    return false;
  }
  await store.set({ synced: { ...data, at: Date.now() }, appUrl: data.origin });
  $("app-url").value = data.origin;
  await renderQuick();
  if (!silent) status(`Profile synced${data.profile.name ? ` — hi ${data.profile.name.split(" ")[0]}` : ""}.`, "ok");
  return true;
}

async function saveJob() {
  const url = await appUrl();
  if (!url) {
    $("settings").hidden = false;
    return status("First, sync your profile on your CForC tab (or enter its address in settings).", "error");
  }
  const tab = await activeTab();
  if (originOf(tab.url) === url) return status("Open a job posting first, then click “Save this job”.", "error");
  status("Reading the job…");
  let job;
  try {
    job = await run(tab, extractJob);
  } catch {
    return status("Chrome doesn't allow reading this page. Try the job's own page.", "error");
  }
  if (!job || job.description.length < 80) {
    return status("Couldn't find the job description. Select the job text on the page, then try again.", "error");
  }
  chrome.tabs.create({ url: `${url}/app/capture#${toBase64Url(JSON.stringify(job))}` });
  window.close();
}

async function fill() {
  const { synced } = await store.get("synced");
  if (!synced?.profile) return status("Sync your profile first (on your CForC tab).", "error");
  const tab = await activeTab();
  try {
    const res = await run(tab, fillForm, [synced]);
    if (!res?.filled) return status("No empty fields we recognise on this page. Use “Click to copy” below.", "error");
    status(`Filled ${res.filled} field${res.filled === 1 ? "" : "s"} (highlighted). Check everything, upload your CV, then submit yourself.`, "ok");
  } catch {
    status("Chrome doesn't allow filling this page.", "error");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  $("app-url").value = await appUrl();
  await renderQuick();
  $("toggle-settings").addEventListener("click", () => ($("settings").hidden = !$("settings").hidden));
  $("save-url").addEventListener("click", async () => {
    const origin = originOf($("app-url").value.trim());
    if (!origin) return status("That doesn't look like a web address.", "error");
    await store.set({ appUrl: origin });
    $("app-url").value = origin;
    status("Saved.", "ok");
  });
  $("save-job").addEventListener("click", saveJob);
  $("fill-form").addEventListener("click", fill);
  $("sync").addEventListener("click", () => sync(false));

  // On the CForC tab itself, sync quietly every time the popup opens.
  const tab = await activeTab();
  const url = await appUrl();
  if (tab?.url && (!url || originOf(tab.url) === url)) await sync(true);
});
