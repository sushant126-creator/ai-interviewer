const KEY = "interviews";

export function getInterviews() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

export function saveInterview(session) {
  const all = getInterviews();
  all.unshift({ id: crypto.randomUUID(), date: new Date().toISOString(), ...session });
  try {
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, 30)));
  } catch {
    // storage full or blocked: the interview still works
  }
}

export function clearInterviews() {
  localStorage.removeItem(KEY);
}