const ALLOWED_URL_SCHEMES = ["http:", "https:"];

export function isValidUrl(value: string | null | undefined): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ALLOWED_URL_SCHEMES.includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateUrls(fields: Record<string, string | null | undefined>): string | null {
  for (const [name, value] of Object.entries(fields)) {
    if (value && !isValidUrl(value)) {
      return `${name} must be a valid http or https URL`;
    }
  }
  return null;
}
