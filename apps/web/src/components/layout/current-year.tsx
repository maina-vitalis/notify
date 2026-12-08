/** Cached so the page can still prerender; Next refuses a raw `new Date()` in the static shell. */
export async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
