type ClassValue = string | false | null | undefined;

export function cn(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}

// export function cn(...parts: Array<string | false | null | undefined>): string {
//   return parts.filter(Boolean).join(" ");
// }
