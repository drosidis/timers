/** `randomUUID` is missing over plain HTTP, e.g. the dev server opened on a phone. */
export function newId(): string {
  return (
    crypto.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  );
}
