// Formatting rules ported from the old IMS_Admin EmployeeProfile/ProductPage/
// ViewOrder/ViewWarehouse pages, which each re-implemented this same
// Object.entries reflection logic almost verbatim.

export function formatLabel(key: string): string {
  const spaced = key.replace(/_/g, " ");
  const capitalized = spaced.charAt(0).toUpperCase() + spaced.slice(1);
  return capitalized.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "N/A";
  if (value !== null && typeof value === "object") return JSON.stringify(value);

  if (
    value === null ||
    value === undefined ||
    value === "" ||
    value === "null" ||
    value === "undefined"
  ) {
    return "N/A";
  }

  return String(value);
}
