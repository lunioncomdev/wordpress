/** Generates an 8-character hex ID as required by Elementor element IDs */
export function generateId(): string {
  return Math.random().toString(16).slice(2, 10).padEnd(8, '0');
}
