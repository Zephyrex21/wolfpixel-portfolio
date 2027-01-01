/** Gmail-only format validation. This does not verify account existence or ownership. */
export function isGmailAddress(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 254) return false;
  // Match the entire address, not a suffix or substring. Gmail aliases remain valid.
  const address = value.trim();
  return /^[a-z0-9]+(?:\.[a-z0-9]+)*(?:\+[a-z0-9._+-]+)?@gmail\.com$/i.test(address);
}
