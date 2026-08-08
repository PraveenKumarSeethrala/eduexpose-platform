// Generates a human-readable Lead Code like EDX-20260806-A3F9
// (date + short random suffix). The DB primary key is a UUID;
// this is what admins actually read and search by.
export function generateLeadCode(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `EDX-${y}${m}${d}-${suffix}`;
}
