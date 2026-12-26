/**
 * Escapes a value for RFC 4180 CSV output and neutralizes spreadsheet formula injection
 * (`=`, `+`, `-`, `@`, tab, carriage return) by prefixing a leading single quote.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
