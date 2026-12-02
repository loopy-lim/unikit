/**
 * scriptcable core — compiled by scriptc into a native library (default).
 *
 * Every exported function with ABI-mappable types (number, string, boolean,
 * Uint8Array, bigint, or aliases like `type UserId = u32`) becomes a native
 * export automatically. JSDoc comments flow into generated clients.
 */

/** Adds two numbers. */
export function add(a: number, b: number): number {
  return a + b;
}

/** Multiplies two numbers. */
export function mul(a: number, b: number): number {
  return a * b;
}

/** Greets someone by name. */
export function greet(name: string): string {
  return `hello, ${name}`;
}
