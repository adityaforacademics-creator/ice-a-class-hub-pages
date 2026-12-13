import { subjectName, COURSES, DAYS, daySlots, dayIndex, todayIST } from "./shared.mjs?v=custom-subject";

const backend = new URL(document.querySelector("#cr-nav").href).origin;

const sections = {
  overview: ["Overview"],
  syllabus: ["Syllabus"],
  assignments: ["Assignments", "assignment"],
  notes: ["Notes", "note"],
  papers: ["Question papers", "paper"],
  notices: ["Notice board", "notice"],
  timetable: ["Weekly timetable"]
};
const names = Object.fromEntries(COURSES.map(course => [course.id, course.name]));
const params = new URLSearchParams(location.search);
const requested = params.get("section");
const section = Object.hasOwn(sections, requested) ? requested : "overview";
const root = document.querySelector("#main");
const pretty = (stamp, options) => new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", ...options
}).format(new Date(stamp));
const dateOptions = { day: "numeric", month: "short", year: "numeric" };
const deadline = item => Date.parse(item.due + ":00+05:30");
const dueOptions = { ...dateOptions, hour: "numeric", minute: "2-digit" };

function escape(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, char => entities[char]);
}

function linkTo(page, subject) {
  const query = new URLSearchParams({ section: page });
  if (subject) query.set("subject", subject);
  return "?" + escape(query.toString());
}

function pdfUrl(item) {
  if (item.filename && /^[a-f0-9-]{36}$/.test(item.id)) return backend + "/api/pdf/" + item.id;
  return "";
}

function submissionUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return escape(url.href);
  } catch {
    // This assignment may use offline submission.
  }
  return "";
}

function validItem(item) {
  return item && typeof item.title === "string" && (
    item.kind === "notice" && Number.isFinite(Date.parse(item.created)) ||
    Object.hasOwn(names, item.subject) && (
      item.kind === "assignment" && Number.isFinite(deadline(item)) ||
      ["note", "paper"].includes(item.kind) && pdfUrl(item) && Number.isFinite(Date.parse(item.created))
    )
  );
}

function noticeFiles(item) {
  if (item.kind !== "notice" || !Array.isArray(item.attachments) || !/^[a-f0-9-]{36}$/.test(item.id)) return "";
  return item.attachments.map(file => {
    if (!file || !/^[a-f0-9-]{36}$/.test(file.id) || !file.name) return "";
    const url = backend + "/api/notices/" + item.id + "/" + file.id;
    const label = file.type === "application/pdf" ? "View PDF" : "View image";
    const name = escape(file.name);
    return `<div class="item-actions">
      <a href="${url}" target="_blank" rel="noopener noreferrer">${label} · ${name}</a>
      <a href="${url}?download" download aria-label="Download ${name}">Download</a>
    </div>`;
  }).join("");
}

// Notices kept in this repository (notices.json), with their PDFs under files/.
function repoAttachments(item) {
  const files = (item.files ?? []).filter(file => /^files\/[a-z0-9\/-]+\.pdf$/.test(file.path)).map(file =>
    `<div class="item-actions"><a href="./${file.path}" target="_blank" rel="noopener">View PDF · ${escape(file.name)}</a>
      <a href="./${file.path}" download aria-label="Download ${escape(file.name)}">Download</a></div>`);
  const links = (item.links ?? []).map(link => {
    const url = submissionUrl(link.url);
    return url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${escape(link.label)}</a>` : "";
  }).join("");
  return files.join("") + (links ? `<div class="item-actions">${links}</div>` : "");
}

async function repoNotices() {
  try {
    const response = await fetch("./notices.json", { cache: "no-store" });
    return response.ok ? (await response.json()).filter(item => item.kind === "notice" && validItem(item)) : [];
  } catch {
    return [];
  }
}

// Notice text stays folded until the reader asks for it.
function itemText(item) {
  const body = item.summary || item.instructions;
  if (!body) return "";
  const text = `<p class="item-text">${escape(body)}</p>`;
  return item.kind === "notice" ? `<details class="summary"><summary>View summary</summary>${text}</details>` : text;
}

function card(item) {
  const title = names[item.subject] || "Class notice";
  const when = item.kind === "assignment" ? "Due " + pretty(deadline(item), dueOptions) + " IST" : pretty(item.created, dateOptions);
  const pdf = pdfUrl(item);
  const submission = item.kind === "assignment" ? submissionUrl(item.submission) : "";
  return `<article class="hub-item">
    <header><div class="hub-meta">${escape(title)} <span>·</span> ${escape(when)}</div><h3>${escape(item.title)}</h3></header>
    ${itemText(item)}
    ${noticeFiles(item)}
    ${repoAttachments(item)}
    <div class="item-actions">
      ${pdf ? `<a href="${pdf}" target="_blank" rel="noopener">View PDF</a><a href="${pdf}?download" download>Download PDF</a>` : ""}
      ${submission ? `<a href="${submission}" target="_blank" rel="noopener noreferrer">Submission link</a>` : ""}
    </div>
  </article>`;
}

const blank = message => `<p class="hub-empty">${message}</p>`;
const cards = (items, empty) => items.length ? items.map(card).join("") : blank(empty);

function schedule(timetable, day) {
  return daySlots(timetable[day]).map(slot => ({name:escape(subjectName(slot.subject)),time:slot.time}));
}

function overview(timetable, current, notices) {
  const day = dayIndex(todayIST());
  const today = schedule(timetable, day);
  const date = pretty(Date.now(), { weekday: "long", day: "numeric", month: "long" });
  return `<section class="hub-hero">
    <div class="hero-type"><p class="register-term">NIT Trichy &nbsp; / &nbsp; Semester 2</p>
      <h1>ICE-A <em>Class Hub</em></h1><p>Instrumentation and Control Engineering<br>Class of 2026–2030</p></div>
    <div class="today-panel">
      <div class="signal" aria-hidden="true"><i></i></div>
      <div class="hub-meta">${escape(date)}</div><h2>Today's classes</h2>
      ${today.length ? `<ul class="today-list">${today.map(({ name, time }) => `<li>${name}<small>${time}</small></li>`).join("")}</ul>` :
        `<p>${day < 0 || day > 4 ? "Weekend · no classes scheduled." : "No classes posted for today."}</p>`}
      <a href="${linkTo("timetable")}">View timetable</a>
    </div>
  </section>
  <div class="hub-columns">
    <section class="hub-board"><div class="board-heading"><h2>Upcoming assignments</h2><a href="${linkTo("assignments")}">View all</a></div>
      ${cards(current.slice(0, 3), "No upcoming assignments.")}</section>
    <section class="hub-board"><div class="board-heading"><h2>Notice board</h2><a href="${linkTo("notices")}">View all</a></div>
      ${cards(notices.slice(0, 3), "No notices posted yet.")}</section>
  </div>
  <section class="library-strip"><h2>Course library</h2><div>
    <a href="${linkTo("syllabus")}"><strong>Syllabus</strong></a>
    <a href="${linkTo("notes")}"><strong>Notes</strong></a>
    <a href="${linkTo("papers")}"><strong>Question papers</strong></a>
    <a href="${backend}/attendance"><strong>My attendance</strong></a>
  </div></section>`;
}

function folders(items) {
  const selected = params.get("subject");
  if (Object.hasOwn(names, selected)) {
    const matches = items.filter(item => item.subject === selected);
    return `<a class="hub-back" href="${linkTo(section)}">All subject folders</a>
      <div class="board-heading"><h2>${names[selected]}</h2></div>${cards(matches, "This folder is empty.")}`;
  }
  return `<div class="folder-grid">${COURSES.map(course => {
    const count = items.filter(item => item.subject === course.id).length;
    return `<a class="folder-card" href="${linkTo(section, course.id)}">
      <span><small>${course.type}</small><strong>${course.name}</strong></span>
      <span class="file-count">${count} PDF${count === 1 ? "" : "s"}</span>
    </a>`;
  }).join("")}</div>`;
}

function week(timetable) {
  return `<div class="week-grid">${DAYS.map((day, index) => {
    const slots = schedule(timetable, index);
    const rows = slots.map(({ name, time }) => `<div class="time-row"><small>${time}</small><strong>${name}</strong></div>`);
    return `<section><h2>${day}</h2>${rows.join("") || blank("No classes posted.")}</section>`;
  }).join("")}</div><p class="help">All times are IST. Saturday and Sunday are off.</p>`;
}

function render({ items, timetable }) {
  const all = items.filter(validItem).sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
  const assignments = all.filter(item => item.kind === "assignment").sort((a, b) => deadline(a) - deadline(b));
  const now = Date.now();
  const current = assignments.filter(item => deadline(item) >= now);
  const previous = assignments.filter(item => deadline(item) < now).reverse();
  const notices = all.filter(item => item.kind === "notice");
  if (section === "overview") {
    root.innerHTML = overview(timetable, current, notices);
    return;
  }
  const [title, kind] = sections[section];
  const views = {
    assignments: () => `<section class="hub-group"><h2>Current assignments</h2>${cards(current, "No upcoming assignments.")}</section>
      <section class="hub-group"><h2>Previous assignments</h2>${cards(previous, "Assignments appear here after their deadline.")}</section>`,
    notices: () => cards(notices, "No notices posted yet."),
    notes: () => folders(all.filter(item => item.kind === kind)),
    papers: () => folders(all.filter(item => item.kind === kind)),
    timetable: () => week(timetable)
  };
  document.title = title + " · ICE-A Class Hub";
  root.innerHTML = `<div class="hub-title"><div><p class="register-term">ICE-A &nbsp; / &nbsp; Semester 2</p><h1>${title}</h1></div></div>${views[section]()}`;
}

document.querySelector(`[data-section="${section}"]`).setAttribute("aria-current", "page");
if (section === "syllabus") {
  try {
    const {renderSyllabus} = await import("./syllabus.mjs");
    renderSyllabus(root,(page,id)=>"?"+new URLSearchParams({section:page,subject:id}));
  } catch {
    root.innerHTML = `<p class="hub-empty" role="alert">The syllabus could not load. <a href="${backend}/syllabus">Open the class hub syllabus</a></p>`;
  }
} else {
  const stored = repoNotices();
  try {
    const response = await fetch(backend + "/api/hub", { cache: "no-store", credentials: "omit" });
    if (!response.ok) throw new Error("Class data unavailable");
    const data = await response.json();
    // A notice published by the CR hub uses its live text and attachments.
    // Keep repository copies for feed outages and preserve their reference links.
    const local = await stored;
    const mirrors = new Map(local.filter(n => n.hubId).map(n => [n.hubId, n]));
    const items = data.items.map(item => {
      const mirror = mirrors.get(item.id);
      return mirror ? { ...item, links: mirror.links, summary: mirror.summary } : item;
    });
    render({ ...data, items: [...items, ...local.filter(n => !n.hubId)] });
  } catch {
    // Notices stored in this repository stay readable when the class feed is down.
    const notices = ["overview", "notices"].includes(section) ? await stored : [];
    root.innerHTML = `<p class="hub-empty" role="alert">Class updates could not load. <a href="${backend}/${section === "overview" ? "" : section}">Open the live class hub</a></p>` +
      notices.sort((a, b) => Date.parse(b.created) - Date.parse(a.created)).map(card).join("");
  }
}
