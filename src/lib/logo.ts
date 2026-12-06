export const MAX_LOGO_BYTES = 1024 * 1024;

export function validateLogo(value: unknown): string | null {
  if (value === undefined || value === "") return null;
  if (
    typeof value !== "string" ||
    value.length > Math.ceil(MAX_LOGO_BYTES / 3) * 4 + 32 ||
    !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
  ) {
    return "Choose a PNG or JPG logo up to 1 MB.";
  }
  return null;
}
