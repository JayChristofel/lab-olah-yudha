/** Akun simulasi — semua memakai password "latihan" */
export const ACCOUNTS = {
  pimpinan: { href: "/ringkasan", role: "Pimpinan Latihan" },
  operator: { href: "/operator", role: "Operator" },
  evaluator: { href: "/evaluator", role: "Evaluator" },
} as const;

export type Username = keyof typeof ACCOUNTS;
export const isUsername = (v: string): v is Username => Object.hasOwn(ACCOUNTS, v);
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
