export const DOCUMENT_KINDS = [
  {
    value: "aadhaar",
    label: "Aadhaar card",
    hint: "Front and back — photo or PDF",
    required: true,
  },
  {
    value: "marksheet_10",
    label: "Class 10 marksheet",
    hint: "Photo or PDF",
    required: true,
  },
  {
    value: "marksheet_12",
    label: "Class 12 marksheet",
    hint: "Photo or PDF",
    required: true,
  },
  {
    value: "degree",
    label: "Graduation / PG degree or marksheet",
    hint: "Highest qualification you have completed (if any)",
    required: false,
  },
  {
    value: "other",
    label: "Other documents",
    hint: "Resume, experience letter, certificates (optional)",
    required: false,
  },
] as const;

export type DocumentKind = (typeof DOCUMENT_KINDS)[number]["value"];

export function documentKindLabel(kind: string) {
  return DOCUMENT_KINDS.find((k) => k.value === kind)?.label || kind;
}

export function isDocumentKind(kind: string): kind is DocumentKind {
  return DOCUMENT_KINDS.some((k) => k.value === kind);
}
