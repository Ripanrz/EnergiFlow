export function formatDate(value: string | Date | null | undefined) { return value ? new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value)) : "—"; }
export function formatDateTime(value: string | Date | null | undefined) { return value ? new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value)) : "—"; }
export function labelize(value: string) { return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }
