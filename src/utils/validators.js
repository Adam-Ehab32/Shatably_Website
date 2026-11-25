export function isRequired(value) {
  return Boolean(value && String(value).trim().length > 0);
}
