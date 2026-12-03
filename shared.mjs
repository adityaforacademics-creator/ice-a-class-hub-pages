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
  { id: "s1", label: "Slot 1", time: "8:30–9:20 am" },
  { id: "s2", label: "Slot 2", time: "9:20–10:10 am" },
  { id: "s3", label: "Slot 3", time: "10:30–11:20 am" },
  { id: "s4", label: "Slot 4", time: "11:20 am–12:10 pm" },
  { id: "pm", label: "Afternoon lab", time: "1:30–5:10 pm" }
];

export const ENGLISH_LAB_TIME = "10:30 am–12:10 pm";
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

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
