// Minimal classnames helper — no external dependency
type ClassValue = string | undefined | null | false | ClassValue[]

export function cn(...args: ClassValue[]): string {
  return args
    .flat(Infinity as 1)
    .filter(Boolean)
    .join(' ')
}
