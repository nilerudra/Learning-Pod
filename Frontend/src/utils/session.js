export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function logOut() {
  localStorage.removeItem("user");
  localStorage.removeItem("userId");
  window.location.href = "/";
}
