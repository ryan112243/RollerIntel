const STORAGE_KEY = "rollerintel_admin_authed";

export function isAdminAuthed() {
  return sessionStorage.getItem(STORAGE_KEY) === "1";
}

export function setAdminAuthed(value: boolean) {
  sessionStorage.setItem(STORAGE_KEY, value ? "1" : "0");
}

export function clearAdminAuthed() {
  sessionStorage.removeItem(STORAGE_KEY);
}
