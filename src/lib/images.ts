/** Accepts remote images and files uploaded through the dashboard. */
export function isValidImageUrl(value: string): boolean {
  return isValidHttpUrl(value) || /^\/(uploads|hero)\/[\w.-]+$/.test(value);
}
export function isValidHttpUrl(value: string): boolean {
  if (!/^https?:\/\/[^\s\\]+$/i.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}
