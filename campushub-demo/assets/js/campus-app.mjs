import {
  announcements, courses, events, faq, icons, languages, libraryBooks,
  locations, resources, rooms, settings, shortcuts, threads,
} from "./wireframe-data.mjs?v=campus-rewards";
import {
  activities, campusWeek, careerTopics, catalog, degrees, discussions, earnedPoints, hrTopics,
  points, readProgress, shufflePick, taskComplete, weeklyBonus, weekRule,
} from "./campus-life.mjs?v=weekly-preview";
import { mapDestinations, mapIllustration, mapStarts, walkingRoute } from "./campus-map.mjs?v=map-preview";

const KEY = "campushub_mobile_demo_v1";
const LEGACY_KEY = "campushub_recruiter_demo_v3";
const laundrySeconds = 20;
const defaults = () => ({
  bookings: [], rsvps: [], balance: 5215, unlocked: false, cycleEnd: null, laundryAlert: false,
  extraCard: false, language: "en", preferences: { push: true, "notice-announcements": true, "notice-messages": true },
  counseling: "", progress: readProgress(),
});
const counselingSlots = { morning: "Next campus weekday · 10:00 AM", afternoon: "Next campus weekday · 2:30 PM" };
const assignedSlots = rooms.flatMap(([room, , slots]) => slots.map(([id, time, taken]) => ({ room, id, time, taken })));
const readLocal = (key) => JSON.parse(localStorage.getItem(key) || "null");
function progressFor(value, hasBooking, hasRSVP) {
  const progress = readProgress(value);
  if (hasBooking && !progress.completed.includes("room")) progress.completed.push("room");
  if (hasRSVP && !progress.completed.includes("event")) progress.completed.push("event");
  return progress;
}
function load() {
  try {
    const saved = readLocal(KEY) || readLocal(LEGACY_KEY);
    if (!saved || typeof saved !== "object") return defaults();
    const bookings = (Array.isArray(saved.bookings) ? saved.bookings : []).flatMap((record) => {
      const slot = assignedSlots.find(({ id, taken }) => !taken && id === (record?.id || record?.slotId));
      return slot ? [{ id: slot.id, purpose: String(record.purpose || "Group Study Session").slice(0, 60) }] : [];
    });
    const rsvps = Array.isArray(saved.rsvps) ? events.filter(([id]) => saved.rsvps.includes(id)).map(([id]) => id) : [];
    return {
      ...defaults(), bookings: [...new Map(bookings.map((row) => [row.id, row])).values()], rsvps,
      balance: Number.isSafeInteger(saved.balance) && saved.balance >= 0 ? saved.balance : defaults().balance,
      ...Object.fromEntries(["unlocked", "laundryAlert", "extraCard"].map((key) => [key, saved[key] === true])),
      cycleEnd: Number.isSafeInteger(saved.cycleEnd) && saved.cycleEnd > 0 ? saved.cycleEnd : null,
      language: Object.hasOwn(languages, saved.language) ? saved.language : "en",
      preferences: { ...defaults().preferences, ...saved.preferences },
      counseling: Object.hasOwn(counselingSlots, saved.counseling) ? saved.counseling : "",
      progress: progressFor(saved.progress, bookings.length > 0, rsvps.length > 0),
    };
  } catch {
    return defaults();
  }
}

let state = load();
const main = document.querySelector("#screen");
const nav = document.querySelector("#app-tabs");
const backLink = document.querySelector("#app-back");
const modal = document.querySelector("#app-dialog");
const modalContent = document.querySelector("#dialog-content");
const toast = document.querySelector("#status");
let toastTimer;
let confirmAction;
let activeRoute = "home";
let parentRoute = "home";
let renderedLocation;
let renderedDay;
let renderedWeek;
let practicePick;
let memoryOnly = false;
let eventFilter = "all";
let mapQuery = "";
let mapStart = "student-center";
let mapDestination = "library";
let libraryQuery = "";
const mapLocations = [...locations, ["laundry", "Laundry", "Maple Hall · Northeast walk"]];

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.info}</svg>`;
const link = (to, label, style = "", accessibleName = "") => `<a class="button ${style}" href="#${to}"${accessibleName ?
  ` aria-label="${esc(accessibleName)}"` : ""}>${esc(label)}</a>`;
const button = (label, action, style = "", extra = "") => `<button type="button" class="button ${style}"
  data-action="${esc(action)}" ${extra}>${esc(label)}</button>`;
const activityButton = (id, label) => state.progress.completed.includes(id) ? pill("Completed") :
  button(label, `complete:${id}`, "primary");
const submit = (label) => `<button type="submit" class="button primary">${esc(label)}</button>`;
const card = (markup, extra = "") => `<div class="card stack ${extra}">${markup}</div>`;
const pill = (text, busy = false) => `<span class="pill${busy ? " busy" : ""}">${esc(text)}</span>`;
const head = (title, intro = "", back = "home") => {
  parentRoute = back;
  return `<div class="screen-head"><h1 tabindex="-1">${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ""}</div>`;
};
const grid = (items) => `<div class="tile-grid">${items.map(([to, label, glyph, hint], i) => `
  <a class="tile tone-${i % 5}" href="#${to}">${icon(glyph)}<strong>${esc(label)}</strong>
  ${hint ? `<small>${esc(hint)}</small>` : ""}</a>`).join("")}</div>`;
const row = (label, hint, glyph, { to, action } = {}) => {
  const inside = `${icon(glyph)}<span><strong>${esc(label)}</strong>${hint ? `<small>${esc(hint)}</small>` : ""}</span>
    <span class="chevron" aria-hidden="true">${icon("chevron")}</span>`;
  return to ? `<a class="row" href="#${to}">${inside}</a>` :
    `<button type="button" class="row" data-action="${esc(action)}">${inside}</button>`;
};
const rows = (items) => items.map(([to, label, glyph, hint]) => row(label, hint, glyph, { to })).join("");
const segments = (options) => `<nav class="segmented" aria-label="Screen sections">${options.map(([to, label]) =>
  `<a href="#${to}"${activeRoute === to ? ' aria-current="true"' : ""}>${esc(label)}</a>`).join("")}</nav>`;
const empty = (text) => `<p class="empty">${esc(text)}</p>`;
const dollars = (cents) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const balance = () => `<div class="cluster between"><span>Campus balance: <strong>${dollars(state.balance)}</strong></span>${button("Add Funds", "add-funds")}</div>`;
const dateLabel = (daysAhead = 0, withWeekday = false) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", ...(withWeekday ? { weekday: "long", year: "numeric" } : {}),
  }).format(date);
};
const textField = (label, value, type = "text") => `<label class="field">${esc(label)}
  <input type="${type}" value="${esc(value)}" readonly></label>`;
const choice = (label, key) => button(label, `pref:${key}`, "chip", `aria-pressed="${state.preferences[key] === true}"`);

function announce(message) {
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 4200);
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    memoryOnly = false;
    return true;
  } catch {
    memoryOnly = true;
    return false;
  }
}

// Read the latest state inside a same-origin lock so two tabs cannot both
// spend the same balance or overwrite a weekly result.
function withLatestState(operation) {
  const run = () => {
    if (!memoryOnly) state = load();
    operation();
  };
  if (navigator.locks) void navigator.locks.request(KEY, run);
  else run();
}

function dialog(title, markup, callback) {
  document.querySelector("#dialog-title").textContent = title;
  modalContent.innerHTML = markup;
  confirmAction = callback;
  if (!modal.open) modal.showModal();
  else (modalContent.querySelector("input, button, a") || modal.querySelector(".dialog-close")).focus();
}

function info(title, text, to, label) {
  dialog(title, `<div class="stack"><p>${esc(text)}</p>${to ? `<div>${link(to, label, "primary")}</div>` : ""}</div>`);
}

function confirm(title, text, label, callback) {
  dialog(title, `<form class="stack" data-form="dialog"><p>${esc(text)}</p>
    <div class="cluster">${submit(label)}${button("Cancel", "close-dialog")}</div></form>`, callback);
}

function tabGroup(route) {
  const top = route.split("/")[0];
  if (["messages", "groups", "announcements", "community", "points", "rewards"].includes(top)) return "messages";
  if (["resources", "housing", "laundry", "dining", "library", "rooms", "parking", "recreation", "support", "career", "counseling", "hr", "degrees"].includes(top)) return "resources";
  if (["settings", "accessibility", "language", "notifications", "payments", "help", "about"].includes(top)) return "settings";
  return "home";
}

function render(focus = false) {
  const hash = location.hash.slice(1);
  // Keep old discussion deep links from the previous release working.
  const canonical = hash.replace(/^owl-nest(?=\/|$)/, "community");
  if (canonical !== hash) history.replaceState(history.state, "", `#${canonical}`);
  renderedLocation = location.href;
  renderedDay = dateLabel(0, true);
  renderedWeek = campusWeek().key;
  activeRoute = canonical || "home";
  const screen = Object.hasOwn(screens, activeRoute) ? screens[activeRoute] : screens.home;
  if (!Object.hasOwn(screens, activeRoute)) activeRoute = "home";
  parentRoute = "home";
  main.innerHTML = screen();
  backLink.href = activeRoute === "home" ? "../projects/campushub-mobile-design.html" : `#${parentRoute}`;
  const activeTab = tabGroup(activeRoute);
  nav.hidden = /^(signin|mfa|verify|register)/.test(activeRoute);
  nav.innerHTML = [["home", "home"], ["messages", "message"], ["resources", "campus"], ["settings", "settings"]]
    .map(([to, glyph], i) => `<a href="#${to}" lang="${state.language}"${activeTab === to ? ' aria-current="page"' : ""}>
    ${icon(glyph)}<span>${esc(languages[state.language][i + 1])}</span></a>`).join("");
  document.documentElement.classList.toggle("large-text", !!state.preferences.large);
  document.documentElement.classList.toggle("contrast", !!state.preferences.contrast);
  document.documentElement.classList.toggle("color-friendly", !!state.preferences.colors);
  document.documentElement.classList.toggle("reduce-motion", !!state.preferences.motion);
  if (focus) {
    window.scrollTo(0, 0);
    main.querySelector("h1")?.focus({ preventScroll: true });
  }
}

function go(route, replace = false) {
  if (!Object.hasOwn(screens, route) || (route === activeRoute && !replace)) return;
  const depth = history.state?.campusDepth || 0;
  const stateEntry = { campusDepth: replace ? depth : depth + 1 };
  if (replace) history.replaceState(stateEntry, "", `#${route}`);
  else history.pushState(stateEntry, "", `#${route}`);
  routeChanged();
}

function routeChanged() {
  if (modal.open) modal.close();
  practicePick = undefined;
  render(true);
  if (state.preferences.reader && !toast.textContent) announce(`${main.querySelector("h1").textContent} screen`);
}

function update(message, returnAction) {
  if (modal.open) modal.close();
  save();
  render();
  const control = [...main.querySelectorAll("[data-action]")].find((item) => item.dataset.action === returnAction);
  (control || main.querySelector("h1"))?.focus({ preventScroll: true });
  announce(message);
}

const screens = {
  home: () => `<div class="hero"><p class="eyebrow">${esc(dateLabel(0, true))}</p>
    <h1 tabindex="-1">Welcome, Mya!</h1><p>Your campus, connected.</p>
    <div class="cluster hero-actions">${link("community", "Campus Community", "hero-link")}
    ${link("points", `${points(state.progress)} Campus Points`, "hero-link secondary")}</div></div>
    <section class="stack space-top" aria-labelledby="daily-title"><h2 id="daily-title">Campus essentials</h2>${grid([
      ["rooms", "Book a room", "desk"], ["laundry", "Check laundry", "laundry"], ["dining/menu", "See today’s menu", "dining"],
    ])}</section>
    <section class="stack space-top" aria-labelledby="quick-title"><h2 id="quick-title">Quick Access</h2>${grid(shortcuts)}</section>
    <section class="stack space-top" aria-labelledby="today-title"><h2 id="today-title">On your campus</h2>
    ${row("Reserve a Study Room", "Check availability at the library", "desk", { to: "rooms" })}
    ${row("Campus Events", "Find something to do this week", "calendar", { to: "events" })}</section>`,

  courses: () => head("Courses", "My Courses · Sample 2026–27 schedule", "home") + `<div class="stack">${courses.map(([code, title, time, room, professor]) =>
    card(`<div class="cluster between"><h2>${esc(title)}</h2>${pill(code)}</div><p>${esc(time)} · Room ${esc(room)}</p><p>${esc(professor)}</p>`)).join("")}
    <div>${button("Upcoming Courses", "upcoming")}</div></div>`,

  grades: () => head("Grades", "Sample academic record · 2026–27", "home") + `<div class="stack">${courses.map(([code, title, , , , grade]) =>
    card(`<div class="cluster between"><h2>${esc(title)}</h2>${pill(grade)}</div><p>${esc(code)} · Sample grade</p>`)).join("")}
    <div>${button("View Academic History", "history")}</div></div>`,

  messages: () => messagesScreen("inbox"),
  groups: () => messagesScreen("groups"),
  announcements: () => messagesScreen("announcements"),
  resources: () => head("Campus Resources", "Services and spaces for student life.", "home") +
    `<div class="stack">${grid(resources)}
    ${rows([
      ["support", "Student Support", "help", "Advising, tutoring, counseling & financial aid"],
      ["career", "Career Resources", "card", "Internships, career fairs, and interview prep"],
      ["counseling", "Counseling & Wellness", "access", "Support options and a sample appointment"],
      ["hr", "Campus HR", "campus", "Student employment, payroll, and onboarding"],
      ["degrees", "Degree Explorer", "book", "Browse example upcoming programs"],
    ])}</div>`,

  community: () => head("Campus Community", "A sample campus discussion board. Likes and replies stay in this browser.", "home") +
    `<div class="stack">${card(`<div class="cluster between"><h2>Campus Points</h2>${pill(`${points(state.progress)} points`)}</div>
    <p>Earn points for campus activities and trade them for demo rewards.</p>
    <div class="cluster">${link("points", "Earn Points", "primary")}${link("rewards", "Browse Rewards")}</div>`, "community-card")}
    <h2>Campus Discussions</h2>${discussions.map(discussionCard).join("")}</div>`,
  ...Object.fromEntries(discussions.map((thread) => [`community/${thread.id}`, () => discussionScreen(thread)])),
  points: () => pointsScreen(),
  rewards: () => rewardsScreen(),
  degrees: () => head("Degree Explorer", "Example upcoming programs for this demo. These are not university announcements.", "resources") +
    `<div class="stack">${degrees.map(({ id, title, badge, description }) =>
      card(`<div class="cluster between"><h2>${esc(title)}</h2>${pill(badge)}</div><p>${esc(description)}</p>
      <div>${link(`degrees/${id}`, `Explore ${title}`, "primary")}</div>`)).join("")}</div>`,
  ...Object.fromEntries(degrees.map((degree) => [`degrees/${degree.id}`, () => degreeScreen(degree)])),
  career: () => head("Career Resources", "Get ready for your next internship, interview, or campus job.", "resources") +
    `<div class="stack">${Object.entries(careerTopics).map(([id, [label]]) =>
      row(label, "View sample career guidance", "card", { to: `career/${id}` })).join("")}
    ${row("Career Fair", "See the event and save a sample RSVP", "calendar", { to: "events/career" })}
    ${row("Find a Degree Path", "Compare sample programs in Degree Explorer", "book", { to: "degrees" })}</div>`,
  ...Object.fromEntries(Object.entries(careerTopics).map(([id, [title, description]]) =>
    [`career/${id}`, () => head(title, "Career Resources", "career") + card(`<p>${esc(description)}</p>${id === "resume" ?
      `<h2>Before Your Review</h2><ul class="topic-list"><li>Choose a role or internship.</li><li>Tailor your résumé to the posting.</li>
      <li>Pick two projects and prepare to explain what you did.</li></ul><div>${activityButton("career", "Mark Checklist Reviewed")}</div>` : ""}`)])),
  counseling: () => counselingScreen(),
  hr: () => head("Campus HR", "Sample resources for students working on campus.", "resources") +
    `<div class="stack">${Object.entries(hrTopics).map(([id, [label]]) =>
      row(label, "Open sample HR guidance", "campus", { to: `hr/${id}` })).join("")}
    ${row("Find Student Jobs", "See examples in Career Resources", "card", { to: "career/internships" })}</div>`,
  ...Object.fromEntries(Object.entries(hrTopics).map(([id, [title, description]]) =>
    [`hr/${id}`, () => head(title, "Campus HR", "hr") + card(`<p>${esc(description)}</p>`) ])),

  housing: () => head("Housing", "University Commons · Room 105A", "resources") + `<div class="stack">
    ${card(`<h2>My Apartment</h2>${row("Call Housing Office", "Sample contact", "help", { action: "housing-call" })}`)}
    ${card(`<div class="cluster between"><h2>Door Access</h2>${pill(state.unlocked ? "Door is unlocked" : "Door is locked")}</div>
      <p>Bluetooth connected · Simulated device</p><p>Last unlocked: ${state.unlocked ? "Just now in this demo" : "Today, 8:40 AM (sample)"}</p>
      <div>${button(state.unlocked ? "Lock Door" : "Tap to Unlock", "door", "primary")}</div>`)}
    </div>`,

  library: () => head("Library", "Today’s hours: 8:00 AM to 10:00 PM", "resources") + `<div class="stack">
    ${card(`<h2>Library Checkout</h2><p>Try presenting a sample library pass at the help desk.</p>
      <div>${button("Tap to Use NFC", "library-nfc", "primary")}</div>`)}
    ${rows([
      ["library/search", "Search Library", "book", "Find physical books and available copies"],
      ["library/online", "Online Library", "globe", "Browse sample digital resources"],
      ["library/checked", "My Checked Out Items", "book", "Review due dates and renew a sample book"],
      ["support/library", "Library Help", "help", "Get help from a librarian"],
    ])}</div>`,

  "library/search": () => head("Search Library", "Search the demo catalog.", "library") + `<div class="stack">
    <label class="field">Search books<input type="search" data-input="library" value="${esc(libraryQuery)}"></label>
    <div class="stack" id="book-results">${books()}</div></div>`,
  "library/online": () => head("Online Library", "Sample digital collections.", "library") + `<div class="stack">
    ${["Articles and databases", "eBooks", "Research guides"].map((name, i) => row(name, "See what’s in this collection", "book", { action: `collection:${i}` })).join("")}</div>`,
  "library/checked": () => head("My Checked Out Items", "Sample library account.", "library") +
    card(`<h2>The Pragmatic Programmer</h2><p>Due ${esc(dateLabel(state.preferences.renewed ? 28 : 14))}${state.preferences.renewed ? " · Renewed" : ""}</p><div>
    ${button(state.preferences.renewed ? "Renewed" : "Renew Book", "renew", "", state.preferences.renewed ? "disabled" : "")}</div>`),
  "support/library": () => head("Library Help", "Ask about research, borrowing, or library access.", "library") +
    card(`<h2>Library Help Desk</h2><p>Sample hours: Monday to Friday, 9 AM to 5 PM.</p><div>${button("Contact the Library", "support:library")}</div>`),

  rooms: () => roomsScreen(false),
  "rooms/mine": () => roomsScreen(true),

  laundry: () => laundryScreen(),

  dining: () => head("Dining Hall", "Today’s hours: 7:00 AM to 9:00 PM", "resources") + `<div class="stack">
    ${card(`<h2>Campus dining</h2><p>See sample meals and practice checking in at the counter.</p>
      <div>${link("dining/menu", "View Menu", "primary")}</div>`)}
    ${card(`<h2>Student Pass</h2>${balance()}<div class="cluster">
      ${button("Scan Student ID Card", "dining-scan")}${button("Tap to Pay with NFC", "dining-pay")}</div>`)}
    </div>`,
  "dining/menu": () => head("Dining Menu", "Today’s sample menu", "dining") + `<div class="stack">${[
    ["Campus Bowl", "Rice, roasted vegetables, and lemon dressing · $5.00"], ["Grilled Chicken Sandwich", "With fruit or a side salad · $6.75"],
    ["Garden Wrap", "Hummus, greens, and cucumber · $5.50"],
  ].map(([label, hint]) => card(`<h2>${esc(label)}</h2><p>${esc(hint)}</p>`)).join("")}</div>`,

  recreation: () => head("Games & Recreation", "Student Center · Sample occupancy, not live sensor data", "resources") +
    `<div class="stack">${["Pool Table 1", "Pool Table 2", "Ping Pong Table 1", "Ping Pong Table 2", "Foosball Table", "Air Hockey Table 1", "Air Hockey Table 2"]
      .map((label, i) => card(`<div class="cluster between"><h2>${esc(label)}</h2>${pill(i % 3 === 1 ? "In use" : "Open", i % 3 === 1)}</div>`)).join("")}</div>`,

  parking: () => head("Parking Access", "Student Semester Pass · Expires May 18, 2027 (sample)", "resources") +
    `<div class="stack">${card(`<h2>Linked Vehicle</h2><p>Black 2021 Tesla Model 3 · Sample vehicle</p>`)}
    ${card(`<h2>Parking Pass</h2><div class="cluster">${button("Scan at the Gate", "parking-scan")}
    ${button("Tap to Use NFC", "parking-nfc", "primary")}</div>`)}
    ${row("Parking History", "Review sample garage activity", "car", { action: "parking-history" })}</div>`,

  support: () => head("Student Support", "Find campus services and sample contact information.", "resources") +
    `<div class="stack">${["Advising", "Tutoring", "Counseling", "Financial Aid"].map((label, i) =>
      row(label, "View service details", "help", i === 2 ? { to: "counseling" } : { action: `student-support:${i}` })).join("")}
      ${row("Career Resources", "Plan an internship or job search", "card", { to: "career" })}
      ${row("Help & Support", "CampusHub support and FAQs", "help", { to: "help" })}</div>`,

  map: () => mapScreen(),
  ...Object.fromEntries(mapLocations.map(([to, label, hint]) => [`map/${to}`, () => mapLocation(to, label, hint)])),

  events: () => eventsScreen(false),
  "events/career": () => eventsScreen(true),

  settings: () => head("Settings") + `<div class="stack">${card(`<h2>Mingling Mya</h2><p>Demo student account</p>`)}
    ${rows(settings)}<div class="cluster">${button("Logout", "logout")}${button("Reset Demo", "reset")}</div></div>`,

  accessibility: () => head("Accessibility", "Personalize how the practice app looks and behaves.", "settings") +
    `<div class="stack">${[
      ["Text Size", "large", "Toggle larger app text."],
      ["High Contrast Mode", "contrast", "Increase contrast for text and borders."],
      ["Screen Reader Support", "reader", "Use your device’s screen reader; this adds navigation announcements."],
      ["Reduce Motion", "motion", "Disable app animations and transitions."],
      ["Color Blind Friendly", "colors", "Use an alternate palette. Labels always identify status."],
    ].map(([label, key, description]) => card(`<h2>${esc(label)}</h2><p>${esc(description)}</p><div>${choice(label, key)}</div>`)).join("")}</div>`,

  language: () => head("Language", "Preview translated navigation tabs. Sample content stays in English.", "settings") +
    `<div class="stack">${Object.entries(languages).map(([key, [label]]) =>
      button(label, `language:${key}`, "chip", `lang="${key}" aria-pressed="${state.language === key}"`)).join("")}</div>`,

  notifications: () => noticeSettings(false),
  "notifications/email": () => noticeSettings(true),
  payments: () => head("Payment Methods", "Sample cards only. No real payment details are accepted.", "settings") + `<div class="stack">
    ${card(`<h2>Saved Payment Methods</h2><p>Visa •••• 5128 · Expires 5/27</p><p>Mastercard •••• 1234 · Expires 6/28</p>
      ${state.extraCard ? "<p>Demo card •••• 0042</p>" : ""}<div>${button(state.extraCard ? "Remove Demo Card" : "Add New Card", "add-card", "primary")}</div>`)}
    ${card(balance())}</div>`,

  help: () => head("Help & Support", "Practice with sample support options.", "settings") + `<div class="stack">
    ${card(`<h2>CampusHub Assistant</h2><p>Ask a campus question or pick an example. Answers are scripted and stay on this page.</p>
      <form class="stack" data-form="help"><label class="field">Your question
      <input name="question" placeholder="Type your message…" required maxlength="160"></label><div>${submit("Send")}</div></form>
      <p id="help-answer" role="status">Hi, Mya! How can I help?</p>
      ${faq.map(([question], i) => button(question, `faq:${i}`)).join("")}`)}
    ${row("FAQs", "Open the help topics", "help", { to: "help/faq" })}
    ${row("Email Support", "Preview a sample support request", "message", { action: "support:email" })}
    ${row("Call Support", "View the sample help desk contact", "help", { action: "support:call" })}</div>`,
  "help/faq": () => head("FAQs", "Answers for common demo tasks.", "help") +
    `<div class="stack">${faq.map(([q, a]) => card(`<h2>${esc(q)}</h2><p>${esc(a)}</p>`)).join("")}</div>`,
  about: () => head("About CampusHub", "Your Campus, Connected.", "settings") + `<div class="stack">
    ${card(`<h2>CampusHub</h2><p>A browser simulation based on the original college mobile-app wireframe.</p>
    <a href="../assets/project-artifacts/CampusHub_Clickable_Prototype.pdf" target="_blank" rel="noopener">Open original clickable PDF</a>`)}
    ${row("Terms & Policies", "Demo use and limitations", "book", { action: "terms" })}
    ${row("Privacy Policy", "What this simulation stores locally", "info", { action: "privacy" })}</div>`,

  signin: () => head("Sign In", "Try the wireframe’s sample sign-in flow. No real account is needed.") +
    card(`<div class="stack">${textField("Email", "student@example.test", "email")}${textField("Password", "demo-only", "password")}
      ${link("mfa", "Sign In", "primary")}${button("Forgot Password?", "forgot")}${link("register", "Create New Account")}
      ${link("home", "Skip to Demo Home")}</div>`),
  register: () => head("Create Your Account", "These sample details are read-only.", "signin") +
    card(`<div class="stack">${textField("First Name", "Mya")}${textField("Last Name", "Mingling")}
      ${textField("Student Email", "student@example.test", "email")}${textField("Student ID", "DEMO-105")}
      ${textField("Password", "demo-only", "password")}${textField("Confirm Password", "demo-only", "password")}
      ${textField("Phone #", "555-0100", "tel")}${link("verify/register", "Create Account", "primary")}
      <div class="cluster">${button("Terms of Use", "terms")}${button("Privacy Policy", "privacy")}</div></div>`),
  mfa: () => head("Multi-Factor Authentication", "Choose a simulated way to receive your verification code.", "signin") +
    `<div class="stack">${row("Email", "student@example.test", "message", { to: "verify/email" })}
    ${row("Phone (SMS)", "Sample number ending in 0100", "help", { to: "verify/sms" })}
    ${row("Need Help? Contact Support", "Open the support screen", "help", { to: "help" })}</div>`,
  "verify/email": () => verifyScreen("email", "mfa"),
  "verify/sms": () => verifyScreen("SMS", "mfa"),
  "verify/register": () => verifyScreen("email", "register"),
};

function messagesScreen(section) {
  const opts = [["messages", "Inbox"], ["groups", "Groups"], ["announcements", "Announcements"]];
  const items = section === "announcements" ? announcements.map(([title, text, offset, to]) =>
    row(title, `${dateLabel(offset)} · ${text}`, "bell", { to })) :
    threads.flatMap(([title, text, date, type], i) => section === "groups" && type !== "groups" ? [] :
      [row(title, `${date} · ${text}`, "message", { action: `thread:${i}` })]);
  return head("Messages", "Inbox, groups, and campus announcements.") + `<div class="stack">${segments(opts)}
    ${row("Campus Community", "Discussions and Campus Points", "message", { to: "community" })}${items.join("")}
    ${section === "announcements" ? `<div>${button("All Announcements", "all-announcements")}</div>` : ""}</div>`;
}

function roomsScreen(mine) {
  const reserved = state.bookings.map(({ id, purpose }) => {
    const slot = assignedSlots.find((item) => item.id === id);
    return card(`<div class="cluster between"><h2>Room ${esc(slot.room)} · ${esc(slot.time)}</h2>${pill("Reserved")}</div>
      <p>${esc(purpose)}</p><div>${button("Cancel Reservation", `cancel:${id}`)}</div>`);
  }).join("");
  return head("Study Rooms", "Library study rooms · 90-minute sample reservations", "resources") +
    `<div class="stack">${segments([["rooms", "Reserve a Room"], ["rooms/mine", `My Reservations (${state.bookings.length})`]])}
    ${mine ? reserved || empty("No reservations yet. Choose a room to make one.") : rooms.map(([room, seats, slots]) => {
      const available = slots.filter(([id, , taken]) => !taken && !state.bookings.some((item) => item.id === id)).length;
      return card(`<div class="cluster between"><h2>Room ${esc(room)}</h2>${pill(`Seats ${seats}`)}</div>
        <div class="cluster between"><small>${available} available time slots</small>${button(`Reserve Room ${room}`, `room:${room}`, "primary")}</div>`);
    }).join("")}
    ${row("Contact Student Support", "Need a larger space or have questions?", "help", { to: "support" })}</div>`;
}

function eventsScreen(careerOnly) {
  const filters = careerOnly ? `<div>${link("events", "Browse All Events")}</div>` :
    `<label class="field">Filter events<select data-input="events">${["all", "Career", "Sports & Rec", "Workshops"].map((filter) =>
    `<option value="${esc(filter)}"${eventFilter === filter ? " selected" : ""}>${esc(filter === "all" ? "All Events" : filter)}</option>`).join("")}</select></label>`;
  return head(careerOnly ? "Career Fair" : "Campus Events", "Explore a sample week of activities and save a demo RSVP.", careerOnly ? "career" : "home") +
    `<div class="stack">${filters}<div class="stack" id="event-results">${eventCards(careerOnly ? "Career" : eventFilter)}</div></div>`;
}

function eventCards(filter = eventFilter) {
  return events.filter(([, , , kind]) => filter === "all" || kind === filter).map(([id, title, daysAhead, kind, description]) => {
    const saved = state.rsvps.includes(id);
    return card(`<div class="cluster between"><h2>${esc(title)}</h2>${pill(dateLabel(daysAhead))}</div><p>${esc(description)}</p>
      <div class="cluster between"><small>${esc(kind)}</small>${button(saved ? "Interested / RSVP Saved" : "RSVP", `rsvp:${id}`,
        saved ? "chip" : "", `aria-label="${esc(`${saved ? "Interested / RSVP Saved" : "RSVP"}: ${title}`)}" aria-pressed="${saved}"`)}</div>`);
  }).join("");
}

function discussionCard(thread, open = false) {
  const liked = state.progress.likes.includes(thread.id);
  const replyCount = thread.replies.length + (state.progress.replies[thread.id]?.length || 0);
  return card(`<div class="cluster between">${pill(thread.topic)}<small>${esc(thread.author)}</small></div>
    ${open ? "" : `<h2>${esc(thread.title)}</h2>`}<p>${esc(thread.body)}</p>
    <div class="cluster">
      ${button(`${liked ? "Liked" : "Like"} · ${thread.likes + Number(liked)}`, `like:${thread.id}`, "chip",
        `aria-pressed="${liked}" aria-label="${esc(`Like: ${thread.title}`)}"`)}
      ${open ? `<small>${replyCount} ${replyCount === 1 ? "reply" : "replies"}</small>` :
    link(`community/${thread.id}`, `Read Discussion (${replyCount})`, "", `Read Discussion: ${thread.title}`)}
    </div>`);
}

function discussionScreen(thread) {
  const replies = `${thread.replies.map(([author, body]) =>
    card(`<h3>${esc(author)} · Sample reply</h3><p>${esc(body)}</p>`)).join("")}
    ${(state.progress.replies[thread.id] || []).map((reply, index) =>
      card(`<h3>Your Reply</h3><p>${esc(reply)}</p><div>${button("Remove Reply", `remove-reply:${thread.id}/${index}`, "",
        `aria-label="Remove your reply ${index + 1}"`)}</div>`)).join("")}`;
  return head(thread.title, "Campus Community · Local discussion simulation", "community") +
    `<div class="stack">${discussionCard(thread, true)}<h2>Replies</h2>${replies}
    ${card(`<form class="stack" data-form="reply" data-thread="${thread.id}">
      <label class="field">Write a Reply<textarea name="reply" required maxlength="300" rows="3" placeholder="Share a helpful tip…"></textarea></label>
      <small>Only saved in this browser. Don’t include personal or sensitive information.</small>
      <div>${submit("Post Reply")}</div></form>`)}</div>`;
}

function degreeScreen({ id, title, badge, description, topics, project }) {
  const completed = state.progress.explored.includes(id);
  return head(title, badge, "degrees") + `<div class="stack">${card(`<p>${esc(description)}</p>
    <h2>What You’d Study</h2><ul class="topic-list">${topics.map((topic) => `<li>${esc(topic)}</li>`).join("")}</ul>
    <h2>Example Class Project</h2><p>${esc(project)}</p>
    <div class="cluster">${button(completed ? "Explored" : "Mark as Explored", `explore:${id}`, "primary", completed ? "disabled" : "")}
    ${link("points", "View Campus Points")}</div>`)}</div>`;
}

function pointsScreen() {
  const items = activities.map(({ id, title, detail, points: value, to }) => {
    const claimed = state.progress.claimed.includes(id);
    const complete = taskComplete(state.progress, id);
    return card(`<div class="cluster between"><h2>${esc(title)}</h2>${pill(`+${value} points`)}</div>
      <p>${esc(detail)}</p><div class="cluster">${claimed ? pill("Claimed") : complete ?
      button(`Claim ${value} Points`, `claim:${id}`, "primary", `aria-label="${esc(`Claim ${value} Points: ${title}`)}"`) :
      link(to, "Go to Activity", "", `Go to Activity: ${title}`)}</div>`);
  }).join("");
  return head("Campus Points", "Nine one-time tasks are worth 110 points total. No daily check-in needed.", "community") +
    `<div class="stack">${segments([["points", "Earn Points"], ["rewards", "Redeem Rewards"]])}
      ${card(`<div class="cluster between"><h2>${points(state.progress)} points available</h2>${pill(`${earnedPoints(state.progress)} earned`)}</div>
      <label class="reward-progress">Activities claimed: ${state.progress.claimed.length} of ${activities.length}
      <progress value="${state.progress.claimed.length}" max="${activities.length}"></progress></label>
      <p>Points stay in this browser and have no cash value.</p>`, "community-card")}
      ${weeklyActivity()}
      <h2>One-time tasks</h2>${items}</div>`;
}

function weeklyActivity() {
  const week = campusWeek();
  const completed = Boolean(state.progress.weeks[week.key]);
  return card(`<div class="cluster between"><h2>Weekly activity</h2>${pill(`+${weeklyBonus} points`)}</div>
    <p>${esc(week.title)}. ${completed ? "Completed this week." : "Points are added automatically the first time you do it this week."}</p>
    <small>${weekRule}</small>
    <div>${completed ? pill("Points earned") : link(week.to, "Go to weekly activity")}</div>`);
}

function pickCards(mode, { deck, pick }, key = "", locked = false) {
  return `<div class="pick-cards" role="group" aria-label="${mode === "weekly" ? "Weekly Campus Pick" : "Practice cards"}">
    ${["Library", "Quad", "Student Center"].map((label, index) => {
      const revealed = index === pick;
      const face = revealed ? `+${deck[index]}` : "✦";
      const name = revealed ? `${label}: ${deck[index]} ${mode === "practice" ? "practice " : ""}points` : `Flip ${label} ${mode === "practice" ? "practice " : ""}card`;
      return `<button type="button" class="pick-card${revealed ? " revealed" : ""}"
        data-action="pick-${mode}:${key}/${index}" aria-label="${name}" ${locked || pick !== null ? "disabled" : ""}>
        <span aria-hidden="true">${face}</span><small>${label}</small></button>`;
    }).join("")}</div>`;
}

function pickResult(mode, pick) {
  const award = pick.deck[pick.pick];
  return `<p id="${mode}-result" class="pick-result" tabindex="-1">${mode === "weekly" ?
    `Weekly pick: ${award ? `+${award} points added.` : "0 points. No points were spent."}` :
    `Practice result: +${award}. Your points balance and weekly pick are unchanged.`}</p>`;
}

function campusPick() {
  const { key } = campusWeek();
  const pick = state.progress.weeks[key];
  return card(`<div class="cluster between"><h2>Campus Pick</h2>${pill("Free weekly pick")}</div>
    <p>Complete this week’s activity to unlock one free pick. Each deck has +15, +5, and 0 points. No stakes or retries.</p>
    ${pick ? `${pickCards("weekly", pick, key)}${pick.pick !== null ? pickResult("weekly", pick) : ""}` :
      `${pickCards("weekly", { deck: [], pick: null }, key, true)}
      <p class="pick-locked">Weekly pick locked until you complete the activity above.</p>`}
    <div>${button(practicePick?.pick != null ? "Try another practice flip" : "Try a practice flip",
      "practice-start", "", 'aria-controls="practice-pick"')}</div>
    <div class="stack" id="practice-pick" ${practicePick ? "" : "hidden"}>${practicePick ?
      `<h3>Practice only</h3><p>This does not earn points or use your weekly pick.</p>${pickCards("practice", practicePick)}
      ${practicePick.pick !== null ? pickResult("practice", practicePick) : ""}` : ""}</div>`, "pick-panel");
}

function rewardsScreen() {
  const wallet = points(state.progress);
  return head("Campus Rewards", "Trade points for sample perks. Nothing is purchased, shipped, or issued.", "points") +
    `<div class="stack">${segments([["points", "Earn Points"], ["rewards", "Redeem Rewards"]])}
      ${card(`<div class="cluster between"><h2>${wallet} points available</h2>${pill("Demo catalog")}</div>
      <p>You can redeem each reward once. Product photos are illustrative.</p>`, "community-card")}
      ${weeklyActivity()}${campusPick()}
      ${catalog.map(({ id, image, alt, title, description, cost }) => {
        const redeemed = state.progress.redeemed.includes(id);
        const remaining = redeemed ? 0 : Math.max(cost - wallet, 0);
        return `<article class="card reward-card">
          <img src="./assets/img/${image}" width="288" height="454" alt="${esc(alt)}">
          <div class="stack"><div><h2>${esc(title)}</h2><p>${esc(description)}</p></div>
          <div class="cluster">${pill(`${cost} points`)}</div>
          <label class="reward-progress">${title}: ${remaining} points to go
          <progress value="${cost - remaining}" max="${cost}"></progress></label>
          ${redeemed ? `<div>${pill("Redeemed")}</div>` : remaining ? "" :
           `<div>${button("Redeem Reward", `redeem:${id}`, "primary", `aria-label="${esc(`Redeem Reward: ${title}`)}"`)}</div>`}</div></article>`;
      }).join("")}</div>`;
}

function laundryClock() {
  const seconds = state.cycleEnd ? Math.max(0, Math.ceil((state.cycleEnd - Date.now()) / 1000)) : 0;
  return {
    seconds,
    phase: seconds ? "Dryer 2 · Cycle running" : state.cycleEnd ? "Cycle complete" : "No demo cycle started",
    time: `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`,
  };
}

function laundryScreen() {
  const { seconds, phase, time } = laundryClock();
  return head("Laundry", "Maple Hall · Sample availability", "resources") + `<div class="stack">
    ${card(`<h2>Available machines</h2><p>Washers #1, #3, #5 · Dryers #1, #3, #5</p>
    <p>Washer $1.25 · Dryer $1.00</p>${balance()}`)}
    ${card(`<h2>My Laundry</h2><p>Try a ${laundrySeconds}-second demo dryer cycle for $1.00 from your shared demo wallet.</p>
      <p class="laundry-phase" role="status">${phase}</p>
      <p class="laundry-time" ${seconds ? "" : "hidden"}><span>${time}</span> remaining</p>
      <div class="cluster">${button(state.cycleEnd && !seconds ? "Restart demo cycle" : "Start demo cycle", "laundry-pay", "primary", seconds ? "disabled" : "")}
      ${button("Scan Student ID Card", "laundry-scan")}</div>
      <div>${button(state.laundryAlert ? "Turn Off Done Alert" : "Notify me When Done", "laundry-alert", "chip", `aria-pressed="${state.laundryAlert}"`)}</div>`)}</div>`;
}

function tickLaundry() {
  const clock = main.querySelector(".laundry-time");
  if (!clock) return;
  const { seconds, phase, time } = laundryClock();
  const status = main.querySelector(".laundry-phase");
  if (status.textContent !== phase) status.textContent = phase;
  const display = clock.firstElementChild;
  if (display.textContent !== time) display.textContent = time;
  clock.hidden = !seconds;
  const start = main.querySelector('[data-action="laundry-pay"]');
  start.disabled = Boolean(seconds);
  const label = state.cycleEnd && !seconds ? "Restart demo cycle" : "Start demo cycle";
  if (start.textContent !== label) start.textContent = label;
}

function counselingScreen() {
  const slot = counselingSlots[state.counseling];
  return head("Counseling & Wellness", "Explore support options. This is a sample service, not a way to contact a counselor.", "resources") +
    `<div class="stack">${card(`<h2>Schedule a Check-In</h2>
    <p>${slot ? `Sample appointment: ${esc(slot)}.` : "Choose a sample time. No personal or health details are collected."}</p>
    <div>${slot ? button("Cancel Sample Appointment", "counseling-cancel") :
    button("Book a Sample Appointment", "counseling-book", "primary")}</div>`)}
    ${card(`<h2>Wellness Resources</h2><p>Explore sample information about stress, academic balance, and talking with a campus counselor.</p>
    <div>${button("View Wellness Guide", "wellness-guide")}</div>`)}
    ${row("Student Support", "Advising, tutoring, and other services", "help", { to: "support" })}</div>`;
}

function books() {
  const query = libraryQuery.trim().toLowerCase();
  return libraryBooks.flatMap(([title, hint], i) => title.toLowerCase().includes(query) ?
    [row(title, hint, "book", { action: `book:${i}` })] : []).join("") || empty("No books match that search.");
}

function mapResults() {
  const query = mapQuery.trim().toLowerCase();
  return mapLocations.filter(([, label]) => label.toLowerCase().includes(query)).map(([to, label, hint]) =>
    row(label, hint, "map", { to: `map/${to}` })).join("") || empty("No campus locations match that search.");
}

function mapScreen() {
  const route = walkingRoute(mapStart, mapDestination);
  const { to, action } = mapDestinations[mapDestination];
  return head("Campus Map", "Illustrated campus routes with sample walking times. No device location is used.", "home") +
    `<div class="stack">
    ${card(`<div class="field"><label for="map-start">Demo location</label><select id="map-start" data-input="map-start">
    ${Object.entries(mapStarts).map(([id, { label }]) =>
      `<option value="${id}"${id === mapStart ? " selected" : ""}>${label}</option>`).join("")}</select></div>
    <figure class="campus-map">
      ${mapIllustration(route)}
      <div class="map-destinations" role="group" aria-label="Walking destinations">
        ${Object.entries(mapDestinations).map(([id, { label }]) =>
          button(label, `map-destination:${id}`, `map-pin map-pin-${id}`, `aria-pressed="${id === mapDestination}"`)).join("")}
      </div>
    </figure>
    <p class="map-legend"><span aria-hidden="true"></span>You are here: <strong id="map-origin-name">${mapStarts[mapStart].label}</strong></p>
    <div class="map-route" role="status" aria-atomic="true">
      <h2 id="map-overview">${route.overview}</h2><p id="map-directions">${route.directions}</p>
    </div>
    <div class="cluster">${link(to, action, "primary map-action")}${link(`map/${mapDestination}`, "Explore this location", "map-explore")}</div>`)}
    <h2>Featured Locations</h2>
    <label class="field">Search campus<input type="search" data-input="map" value="${esc(mapQuery)}" placeholder="Search…"></label>
    <div class="stack" id="map-results">${mapResults()}</div></div>`;
}

function updateMapRoute() {
  const { path, marker, overview, directions } = walkingRoute(mapStart, mapDestination);
  const { to, action } = mapDestinations[mapDestination];
  main.querySelector(".campus-walk").setAttribute("d", path);
  main.querySelector(".campus-origin").setAttribute("transform", marker);
  main.querySelector("#map-origin-name").textContent = mapStarts[mapStart].label;
  main.querySelector("#map-overview").textContent = overview;
  main.querySelector("#map-directions").textContent = directions;
  const actionLink = main.querySelector(".map-action");
  actionLink.href = `#${to}`;
  actionLink.textContent = action;
  main.querySelector(".map-explore").href = `#map/${mapDestination}`;
  main.querySelectorAll(".map-pin").forEach((pin) =>
    pin.setAttribute("aria-pressed", String(pin.dataset.action === `map-destination:${mapDestination}`)));
}

function mapLocation(id, label, hint) {
  const destination = mapDestinations[id];
  const route = destination && walkingRoute(mapStart, id);
  const resourceLink = id === "building" ? link("support", "Open Student Support") :
    id !== "laundry" ? link(id, `Open ${label}`) : "";
  return head(label, hint, "map") + card(`
    <h2>${route ? route.overview : "From the Main Quad"}</h2>
    <p>${route ? route.directions : `Follow the ${esc(hint.split(" · ").at(-1).toLowerCase())}.`} Directions are illustrative.</p>
    <div class="cluster">${destination ? link(destination.to, destination.action, "primary") : ""}${resourceLink}
    ${activityButton("map", "Mark Location Explored")}</div>`);
}

function noticeSettings(email) {
  const opts = [["announcements", "Announcements"], ["messages", "New Messages"], ["events", "Event Reminders"], ["deadlines", "Assignment Deadlines"]];
  return head("Notifications", "Preferences are saved in this browser. No notifications are sent.", "settings") +
    `<div class="stack">${segments([["notifications", "Push Notifications"], ["notifications/email", "Email Notifications"]])}
    ${email ? "" : card(`<h2>Push Notifications</h2><div>${choice("Enable Push Notifications", "push")}</div>`)}
    ${opts.map(([key, label]) => card(`<h2>${esc(label)}</h2><div>${choice(label, `${email ? "email" : "notice"}-${key}`)}</div>`)).join("")}</div>`;
}

function verifyScreen(channel, back) {
  return head("Enter Verification Code", `No ${channel} was sent. Use the sample code shown below.`, back) +
    card(`<form data-form="verify" class="stack"><label class="field">Demo verification code
      <input inputmode="numeric" name="code" required maxlength="6" pattern="123456" title="Enter the demo code 123456"></label>
      <p>Demo code: <strong>123456</strong></p><div class="cluster">${submit("Verify")}
      ${button("Resend Verification Code", "resend")}</div></form>`);
}

const supportDetails = {
  library: ["Library Help Desk", "This is a sample contact. In a campus deployment, the library help desk would receive your request."],
  email: ["Email Support", "Sample address: support@example.test. Nothing is sent from this demo."],
  call: ["Call Support", "Sample number: (555) 010-0100. This demo does not place calls."],
};
const supportServices = [
  ["Advising", "Talk through course planning, degree requirements, and registration."],
  ["Tutoring", "Find peer tutoring and academic skills support."],
  ["Counseling", "Find campus well-being services. This sample app cannot make appointments."],
  ["Financial Aid", "Get help with aid applications and enrollment questions."],
];
const collections = [
  ["Articles and databases", "Sample collection: research journals, conference papers, and newspapers."],
  ["eBooks", "Sample collection: course texts, reference books, and technology handbooks."],
  ["Research guides", "Sample guides: citing sources, starting a search, and evaluating evidence."],
];

function reserve(room) {
  const record = rooms.find(([letter]) => letter === room);
  if (!record) return;
  const [, seats, slots] = record;
  dialog(`Reserve Room ${room}`, `<form class="stack" data-form="dialog">
    <p>Seats ${seats} · 90-minute sample reservation</p>
    <label class="field">Start time<select name="slot" required>
      ${slots.map(([id, time, taken]) => {
        const unavailable = taken || state.bookings.some((item) => item.id === id);
        return `<option value="${id}"${unavailable ? " disabled" : ""}>${esc(time)}${unavailable ? " · Unavailable" : ""}</option>`;
      }).join("")}</select></label>
    <label class="field">Study purpose<input name="purpose" maxlength="60" placeholder="Group Study Session"></label>
    <div class="cluster">${submit("Confirm Reservation")}${button("Cancel", "close-dialog")}</div></form>`, (data) => {
    const id = data.get("slot");
    if (!slots.some(([slotId, , taken]) => slotId === id && !taken) || state.bookings.some((item) => item.id === id)) {
      announce("That time is unavailable. Choose another slot.");
      return;
    }
    state.bookings.push({ id, purpose: String(data.get("purpose") || "").trim() || "Group Study Session" });
    recordActivity("room");
    update(`Room ${room} reserved. See My Reservations.`, `room:${room}`);
  });
}

function campusPayment(service, price) {
  const laundry = service === "laundry";
  const previousCycle = state.cycleEnd;
  if (laundry && laundryClock().seconds) return;
  const label = laundry ? `${laundrySeconds}-second demo dryer cycle` : "Dining purchase";
  if (state.balance < price) {
    info("Not Enough Demo Funds", "Use Add Funds to increase the sample balance.");
    return;
  }
  confirm("Simulated NFC Payment", `${label}: ${dollars(price)}. No card reader or real money is used.`, "Confirm Demo Payment", () => {
    if (laundry && (state.cycleEnd !== previousCycle || laundryClock().seconds)) {
      update("The dryer cycle already changed. No second charge was made.");
      return;
    }
    if (state.balance < price) {
      update("Not enough demo funds.");
      return;
    }
    state.balance -= price;
    if (laundry) state.cycleEnd = Date.now() + laundrySeconds * 1000;
    update(`${laundry ? "Demo cycle started" : "Dining purchase recorded"}. Demo balance: ${dollars(state.balance)}.`, laundry ? undefined : "dining-pay");
  });
}

function recordActivity(id) {
  if (!state.progress.completed.includes(id)) state.progress.completed.push(id);
  recordWeeklyActivity(id);
}

function recordWeeklyActivity(id) {
  const week = campusWeek();
  if (id === week.id && !state.progress.weeks[week.key]) {
    state.progress.weeks[week.key] = { deck: shufflePick(), pick: null };
  }
}

function revealPick(mode, value) {
  const [key, rawIndex] = value.split("/");
  if (activeRoute !== "rewards" || !["0", "1", "2"].includes(rawIndex)) return;
  const index = Number(rawIndex);
  const weekly = mode === "weekly";
  if (weekly && key !== campusWeek().key) {
    render();
    return;
  }
  const record = weekly ? state.progress.weeks[key] : practicePick;
  if (!record || record.pick !== null) return;
  record.pick = index;
  // The chosen index is also the award record. Persist it as one write before
  // revealing the face; the balance is always derived from the same record.
  if (weekly && !save()) {
    record.pick = null;
    announce("Couldn’t save your weekly pick. No points were added.");
    return;
  }
  render();
  main.querySelector(`#${mode}-result`)?.focus({ preventScroll: true });
  main.querySelector(`[data-action="pick-${mode}:${value}"]`)?.classList.add("pick-flip");
  announce(weekly ? `Campus Pick: ${record.deck[index]} points.` : `Practice flip: ${record.deck[index]} points. Balance unchanged.`);
}

function action(command) {
  const [name, arg] = command.split(":");
  switch (name) {
    case "close-dialog": modal.close(); break;
    case "room": reserve(arg); break;
    case "cancel": {
      const item = assignedSlots.find(({ id }) => id === arg);
      if (!item) break;
      confirm("Cancel Reservation?", `Release Room ${item.room} at ${item.time}?`, "Cancel Reservation", () => {
        state.bookings = state.bookings.filter(({ id }) => id !== arg);
        update("Reservation canceled. The time slot is available again.");
      });
      break;
    }
    case "rsvp": {
      if (!events.some(([id]) => id === arg)) break;
      const saved = state.rsvps.includes(arg);
      state.rsvps = saved ? state.rsvps.filter((id) => id !== arg) : [...state.rsvps, arg];
      if (!saved) recordActivity("event");
      update(saved ? "RSVP removed." : "RSVP saved in this browser.", command);
      break;
    }
    case "claim": {
      const activity = activities.find(({ id }) => id === arg);
      if (!activity || state.progress.claimed.includes(arg) || !taskComplete(state.progress, arg)) {
        update("That activity isn’t available to claim.");
        break;
      }
      state.progress.claimed.push(arg);
      update(`Claimed ${activity.points} Campus Points.`);
      break;
    }
    case "redeem": {
      const reward = catalog.find(({ id }) => id === arg);
      if (!reward || state.progress.redeemed.includes(arg) || points(state.progress) < reward.cost) {
        update("This reward is already redeemed or you need more points.");
        break;
      }
      confirm(`Redeem ${reward.title}?`, `Spend ${reward.cost} demo points. You won't receive a real item.`, "Confirm Redemption", () => {
        if (state.progress.redeemed.includes(arg) || points(state.progress) < reward.cost) {
          update("This reward is no longer available to redeem.");
          return;
        }
        state.progress.redeemed.push(arg);
        state.progress.redemptionCosts[arg] = reward.cost;
        update(`Redeemed ${reward.title}. ${points(state.progress)} points remaining.`);
      });
      break;
    }
    case "practice-start":
      practicePick = { deck: shufflePick(), pick: null };
      render();
      main.querySelector("#practice-pick button")?.focus();
      break;
    case "pick-weekly": revealPick("weekly", arg); break;
    case "pick-practice": revealPick("practice", arg); break;
    case "complete":
      if (!["career", "map"].includes(arg)) break;
      recordActivity(arg);
      update("Activity completed. Visit Campus Points to claim it.");
      break;
    case "like": {
      if (!discussions.some(({ id }) => id === arg)) break;
      const liked = state.progress.likes.includes(arg);
      state.progress.likes = liked ? state.progress.likes.filter((id) => id !== arg) : [...state.progress.likes, arg];
      update(liked ? "Like removed." : "Discussion liked. Visit Campus Points to claim the task.", command);
      break;
    }
    case "remove-reply": {
      const [id, index] = arg.split("/");
      if (!discussions.some((thread) => thread.id === id)) break;
      const replies = state.progress.replies[id] || [];
      state.progress.replies[id] = replies.filter((_, position) => position !== Number(index));
      update("Your reply was removed.");
      break;
    }
    case "explore":
      if (!degrees.some(({ id }) => id === arg)) break;
      if (!state.progress.explored.includes(arg)) state.progress.explored.push(arg);
      update("Program marked as explored. Visit Campus Points to claim the task.");
      break;
    case "counseling-book":
      dialog("Choose a Sample Appointment", `<form class="stack" data-form="dialog">
        <p>No appointment is made with a real counselor. Please don’t enter personal details.</p>
        <label class="field">Sample time<select name="time">${Object.entries(counselingSlots).map(([id, label]) =>
          `<option value="${id}">${esc(label)}</option>`).join("")}</select></label>
        <div class="cluster">${submit("Confirm Sample Appointment")}${button("Cancel", "close-dialog")}</div></form>`, (data) => {
        const slot = data.get("time");
        if (!Object.hasOwn(counselingSlots, slot)) return;
        state.counseling = slot;
        update("Sample counseling appointment saved.");
      });
      break;
    case "counseling-cancel":
      confirm("Cancel Sample Appointment?", "This only removes the appointment from this browser.", "Cancel Sample Appointment", () => {
        state.counseling = "";
        update("Sample counseling appointment canceled.");
      });
      break;
    case "wellness-guide":
      info("Wellness Guide", "A campus counseling office can help you learn what support is available, how to make an appointment, and what to expect at a first visit.");
      break;
    case "thread": if (threads[arg]) info(threads[arg][0], threads[arg][1]); break;
    case "all-announcements":
      dialog("All Announcements", `<div class="stack">${announcements.map(([title, text, offset, to]) =>
        card(`<h3>${esc(title)}</h3><small>${esc(dateLabel(offset))}</small><p>${esc(text)}</p><div>${link(to, "Open Resource")}</div>`)).join("")}</div>`);
      break;
    case "upcoming": info("Upcoming Courses", "Sample plan: Cloud Security and Software Design in the next term."); break;
    case "history": info("Academic History", "Sample record: Intro to Networking (A), Programming Foundations (A), and Statistics (B)."); break;
    case "housing-call": info("Housing Office", "Sample number: (505) 123-4567. This demo does not place calls."); break;
    case "door":
      confirm(state.unlocked ? "Lock the Demo Door?" : "Unlock the Demo Door?", "This changes the on-screen status only. No real lock is controlled.",
        state.unlocked ? "Lock Door" : "Unlock Door", () => {
          state.unlocked = !state.unlocked;
          update(state.unlocked ? "Demo door unlocked." : "Demo door locked.", command);
        });
      break;
    case "library-nfc": info("Library Pass Ready", "Sample student pass presented at the library desk. Your device’s NFC was not used."); break;
    case "collection": if (collections[arg]) info(...collections[arg]); break;
    case "book":
      if (libraryBooks[arg]) {
        recordActivity("library");
        save();
        info(...libraryBooks[arg]);
      }
      break;
    case "renew":
      state.preferences.renewed = true;
      update(`Sample book renewed through ${dateLabel(28)}.`);
      break;
    case "add-funds":
      confirm("Add Demo Funds?", "Add $10.00 to your sample campus balance. No money or payment details are involved.", "Add $10.00", () => {
        state.balance += 1000;
        update(`Demo balance: ${dollars(state.balance)}.`, command);
      });
      break;
    case "laundry-scan": case "dining-scan":
      info("Student ID Ready", "Sample pass for Mya · Demo ID 105. This preview does not open your camera or scan a physical card.");
      break;
    case "laundry-pay": campusPayment("laundry", 100); break;
    case "dining-pay": campusPayment("dining", 500); break;
    case "laundry-alert":
      state.laundryAlert = !state.laundryAlert;
      update(state.laundryAlert ? "Done alert saved in this demo. No device notification will be sent." : "Done alert turned off.", command);
      break;
    case "parking-scan": case "parking-nfc":
      info("Sample Parking Pass Ready", "Demo pass 2525 is ready for the gate. No physical gate or device NFC is controlled.");
      break;
    case "parking-history":
      info("Parking History", `${dateLabel(0)} · East Garage entry at 8:42 AM. ${dateLabel(-1)} · East Garage exit at 4:18 PM. Sample activity only.`);
      break;
    case "student-support": if (supportServices[arg]) info(...supportServices[arg]); break;
    case "support": if (Object.hasOwn(supportDetails, arg)) info(...supportDetails[arg]); break;
    case "faq": if (faq[arg]) info(...faq[arg]); break;
    case "pref":
      state.preferences[arg] = !state.preferences[arg];
      update(state.preferences[arg] ? "Preference on." : "Preference off.", command);
      break;
    case "language":
      if (!Object.hasOwn(languages, arg)) break;
      state.language = arg;
      update("Navigation language updated.", command);
      break;
    case "add-card":
      confirm(state.extraCard ? "Remove Demo Card?" : "Add a Sample Card?",
        "CampusHub only uses preset sample cards. No card details are collected.",
        state.extraCard ? "Remove Demo Card" : "Add Demo Card", () => {
          state.extraCard = !state.extraCard;
          update(state.extraCard ? "Sample card added." : "Sample card removed.", command);
        });
      break;
    case "terms": info("Terms & Policies", "CampusHub is a portfolio simulation, not a university service. All transactions and access controls are simulated."); break;
    case "privacy": info("Privacy Policy", "Reservations, RSVPs, and preferences stay in your browser. Use Reset Demo to clear them. Don’t enter real account or payment details."); break;
    case "logout":
      confirm("Log Out of the Demo?", "This opens the sample sign-in screen. Your demo preferences and reservations stay saved.", "Logout", () => {
        modal.close();
        go("signin");
      });
      break;
    case "reset":
      confirm("Reset Demo?", "Clear this browser’s sample bookings, RSVPs, appointments, community progress, rewards, balance changes, and preferences.", "Reset Demo", () => {
        state = defaults();
        practicePick = undefined;
        mapQuery = libraryQuery = "";
        mapStart = "student-center";
        mapDestination = "library";
        eventFilter = "all";
        update("Demo reset.", command);
      });
      break;
    case "forgot":
      info("Forgot Password?", "No account or email is required. Use the sample sign-in and demo verification code to continue.", "mfa", "Continue to Demo Sign In");
      break;
    case "resend": announce("Demo code: 123456. No message was sent."); break;
  }
}

document.addEventListener("click", (event) => {
  if (event.target.closest(".skip")) {
    event.preventDefault();
    main.focus();
    return;
  }
  const control = event.target.closest("button[data-action]");
  if (control) {
    if (control.classList.contains("map-pin")) {
      const destination = control.dataset.action.split(":")[1];
      if (destination !== mapDestination && Object.hasOwn(mapDestinations, destination)) {
        mapDestination = destination;
        updateMapRoute();
      }
      return;
    }
    withLatestState(() => {
      if (control.isConnected && !control.disabled) action(control.dataset.action);
    });
    return;
  }
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = event.target.closest("a[href]");
  if (!anchor) return;
  if (anchor === backLink) {
    if (history.state?.campusDepth > 0) {
      event.preventDefault();
      history.back();
    } else if (anchor.getAttribute("href").startsWith("#")) {
      event.preventDefault();
      go(parentRoute, true);
    }
    return;
  }
  if (anchor.getAttribute("href").startsWith("#")) {
    event.preventDefault();
    go(anchor.hash.slice(1));
  }
});

// Touch browsers don't always apply :active for the duration of a finger press.
let touchPress;
function releaseTouchPress(event) {
  if (!touchPress || (event && touchPress.id !== event.pointerId)) return;
  touchPress.control.classList.remove("is-pressed");
  touchPress = undefined;
}
document.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch" || !event.isPrimary) return;
  const control = event.target.closest(".tile, .button:not(:disabled), .app-tabs a");
  if (!control) return;
  releaseTouchPress();
  touchPress = { id: event.pointerId, control };
  control.classList.add("is-pressed");
}, { passive: true });
window.addEventListener("pointerup", releaseTouchPress);
window.addEventListener("pointercancel", releaseTouchPress);
window.addEventListener("blur", () => releaseTouchPress());

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form.matches("form[data-form]")) return;
  event.preventDefault();
  const data = new FormData(form);
  withLatestState(() => {
    if (form.isConnected) handleSubmit(form, data);
  });
});

function handleSubmit(form, data) {
  if (form.dataset.form === "dialog" && modal.open) confirmAction?.(data);
  if (form.dataset.form === "verify" && data.get("code") === "123456") {
    go("home");
    announce("Demo verification complete. Welcome back!");
  }
  if (form.dataset.form === "help") {
    const question = String(data.get("question")).toLowerCase();
    const topic = [/room|book|reserv/, /laundry|wash|dry/, /pay|card|fund/].findIndex((pattern) => pattern.test(question));
    document.querySelector("#help-answer").textContent = faq[topic]?.[1] ||
      "I can help with study rooms, laundry, and sample payments. For other topics, try FAQs or Student Support.";
    form.reset();
  }
  if (form.dataset.form === "reply") {
    const id = form.dataset.thread;
    const reply = String(data.get("reply") || "").trim().slice(0, 300);
    if (!reply || !discussions.some((thread) => thread.id === id)) {
      announce("Write a reply before posting.");
      return;
    }
    state.progress.replies[id] = [...(state.progress.replies[id] || []), reply].slice(-20);
    recordWeeklyActivity("reply");
    update("Reply posted locally. Visit Campus Points to claim the task.");
  }
}

document.addEventListener("input", (event) => {
  if (event.target.dataset.input === "library") {
    libraryQuery = event.target.value;
    document.querySelector("#book-results").innerHTML = books();
  }
  if (event.target.dataset.input === "map") {
    mapQuery = event.target.value;
    document.querySelector("#map-results").innerHTML = mapResults();
  }
});

document.addEventListener("change", (event) => {
  if (event.target.dataset.input === "map-start" && Object.hasOwn(mapStarts, event.target.value)) {
    mapStart = event.target.value;
    updateMapRoute();
  }
  if (event.target.dataset.input === "events") {
    eventFilter = event.target.value;
    document.querySelector("#event-results").innerHTML = eventCards();
  }
});

function syncLocation() {
  if (renderedLocation !== location.href) routeChanged();
}
window.addEventListener("popstate", syncLocation);
window.addEventListener("hashchange", syncLocation);
function refreshClock() {
  if (document.hidden) return;
  tickLaundry();
  if (modal.open) return;
  if ((activeRoute === "home" && renderedDay !== dateLabel(0, true)) ||
    (["points", "rewards"].includes(activeRoute) && renderedWeek !== campusWeek().key)) render();
}
window.setInterval(refreshClock, 250);
document.addEventListener("visibilitychange", refreshClock);
window.addEventListener("pageshow", refreshClock);
window.addEventListener("storage", (event) => {
  if (event.key !== KEY && event.key !== null) return;
  if (!memoryOnly) state = load();
  if (!modal.open && ["home", "points", "rewards", "dining", "laundry"].includes(activeRoute)) render();
});

// Chrome's Desktop site mode can ignore the viewport tag on a phone. Keep its
// phone-sized design readable without changing pinch zoom or real desktop layouts.
const phoneInput = matchMedia("(hover: none) and (pointer: coarse)");
function fitPhoneDesktopMode() {
  const width = screen.width;
  const ratio = innerWidth / width;
  const forced = phoneInput.matches && width > 0 && width <= 600 && ratio >= 1.5;
  document.documentElement.classList.toggle("desktop-site-phone", forced);
  if (forced) document.documentElement.style.setProperty("--phone-scale", ratio);
  else document.documentElement.style.removeProperty("--phone-scale");
}
window.addEventListener("resize", fitPhoneDesktopMode);
phoneInput.addEventListener("change", fitPhoneDesktopMode);
fitPhoneDesktopMode();
render();
