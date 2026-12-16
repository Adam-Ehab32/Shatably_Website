export function getInitials(firstName = "", lastName = "", fallback = "SH") {
  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.trim().toUpperCase();
  return initials || fallback;
}
