import type { ElementorData } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateElementorData(data: ElementorData): ValidationResult {
  if (!Array.isArray(data) || data.length === 0) {
    return { valid: false, errors: ['Template has no sections'] };
  }

  // Check that top-level elements look like Elementor sections/containers
  const invalidTop = data.filter(
    (el) => el.elType !== 'section' && el.elType !== 'container' && el.elType !== 'column',
  );
  if (invalidTop.length === data.length) {
    return { valid: false, errors: ['Aucun élément de type section/container trouvé'] };
  }

  return { valid: true, errors: [] };
}
