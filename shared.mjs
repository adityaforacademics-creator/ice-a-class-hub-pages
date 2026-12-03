export const COURSES = [
  { id: "english", name: "English", type: "Lecture", icon: "book", color: "mint" },
  { id: "english-lab", name: "English Lab", type: "Lab", icon: "headphones", color: "violet" },
  { id: "chemistry", name: "Chemistry", type: "Lecture", icon: "flask", color: "blue" },
  { id: "chemistry-lab", name: "Chemistry Lab", type: "Lab", icon: "flask", color: "orange" },
  { id: "maths", name: "Maths", type: "Lecture", icon: "sigma", color: "violet" },
  { id: "intro", name: "Introduction to ICE", type: "Lecture", icon: "chip", color: "mint" },
  { id: "graphics", name: "Engineering Graphics Lab", type: "Lab", icon: "ruler", color: "blue" },
  { id: "circuits", name: "Circuit Theory", type: "Lecture", icon: "bolt", color: "orange" }
];

export const SLOTS = [
  { id: "s1", start: "08:30", end: "09:20", label: "Slot 1", time: "8:30–9:20 am" },
  { id: "s2", start: "09:20", end: "10:10", label: "Slot 2", time: "9:20–10:10 am" },
  { id: "s3", start: "10:30", end: "11:20", label: "Slot 3", time: "10:30–11:20 am" },
  { id: "s4", start: "11:20", end: "12:10", label: "Slot 4", time: "11:20 am–12:10 pm" },
  { id: "pm", start: "13:30", end: "17:10", label: "Afternoon lab", time: "1:30–5:10 pm" }
];

export const ENGLISH_LAB_TIME = "10:30 am–12:10 pm";
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const ROLL_PATTERN = /^[A-Z0-9]{4,20}$/;
export const CODE_PATTERN = /^[A-F0-9]{16}$/;
export const SHORT_CODE_PATTERN = /^[A-Z]{4}[0-9]{2}$/;
export const WORD_CODE_PATTERN = /^[A-Z]{12,20}[0-9]{2}$/;
export const SETUP_TOKEN_PATTERN = /^[A-Za-z0-9_-]{24}$/;

export function attendanceGuidance(present, total) {
  if (!total) return null;
  // At 75%, four times the attended count must be at least three times the total.
  const balance = 4 * present - 3 * total;
  return {
    safeToMiss: Math.max(0, Math.floor(balance / 3)),
    toRecover: Math.max(0, -balance),
    atThreshold: balance === 0
  };
}

export function normalizeCode(code) {
  return String(code ?? "").toUpperCase().replace(/[\s-]/g, "");
}

export function parseRolls(value) {
  return [...new Set(String(value ?? "").toUpperCase().split(/[\s,;]+/).filter(Boolean))].sort();
}

export function coursesForSlot(slot) {
  if (CUSTOM_ID.test(slot)) return COURSES;
  if (slot === "pm") return COURSES.filter(({ id }) => id === "chemistry-lab" || id === "graphics");
  return COURSES.filter(({ id, type }) => type === "Lecture" || (slot === "s3" && id === "english-lab"));
}

// A typed-in subject is stored as "custom:<name>" and is only allowed in custom slots.
export const CUSTOM_PREFIX = "custom:";
export const CUSTOM_NAME_MAX = 60;

export function customName(subject) {
  if (typeof subject !== "string" || !subject.startsWith(CUSTOM_PREFIX)) return "";
  const name = subject.slice(CUSTOM_PREFIX.length);
  const clean = name.replace(/[\p{C}\s]+/gu, " ").trim();
  return name && name === clean && name.length <= CUSTOM_NAME_MAX &&
    !COURSES.some(course => course.name.toLowerCase() === name.toLowerCase()) ? name : "";
}

export function subjectName(subject) {
  return COURSES.find(course => course.id === subject)?.name ?? customName(subject);
}

export const CUSTOM_ID = /^x-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const CLOCK = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function daySlots(day = {}, records = {}, includeFree = false) {
  const custom = new Map((day.custom || []).map(slot => [slot.id,slot]));
  for (const [id,record] of Object.entries(records)) {
    if (CUSTOM_ID.test(id) && record.timing) custom.set(id,{...record.timing,id,subject:record.subject});
  }
  const rows = SLOTS.map(slot => {
    const subject = records[slot.id]?.subject || day[slot.id] || "";
    if (slot.id === "s3" && subject === "english-lab") return {...slot,subject,end:"12:10",time:ENGLISH_LAB_TIME};
    return {...slot,subject};
  }).filter(slot => slot.subject || includeFree && (slot.id !== "s4" || (records.s3?.subject || day.s3) !== "english-lab"));
  for (const slot of custom.values()) {
    rows.push({...slot,label:"Custom slot",time:slot.start+"–"+slot.end});
  }
  return rows.sort((a,b) => a.start.localeCompare(b.start));
}

export function todayIST() {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
  });
  return date.format(new Date());
}

export function dayIndex(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return -2;
  const parsed = new Date(date + "T12:00:00Z");
  if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== date) return -2;
  return parsed.getUTCDay() - 1;
}
