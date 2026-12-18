/**
 * ============================================================================
 * TEMPLATE PLACEHOLDER RENDERER
 * ============================================================================
 * Compiles a standalone HTML/CSS/JS invitation template by replacing
 * {{placeholder}} tokens with user-provided text and images.
 *
 * The output is rendered inside a sandboxed <iframe> (`srcDoc`) so template CSS
 * and JavaScript stay completely isolated from the main marketplace UI.
 */

import type { InvitationTemplate } from '../types/invitation';

/**
 * Escapes HTML special characters in user-entered text to prevent XSS while
 * preserving multi-language Unicode characters (Sinhala, Tamil, English, etc.).
 */
function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br />');
}

/**
 * Validates and sanitizes an image URL or compressed data URL before injecting
 * it into an <img src="..."> attribute.
 */
function sanitizeImageSource(src: string | undefined, fallback: string): string {
  if (!src) return fallback;
  const trimmed = src.trim();
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed.replace(/"/g, '&quot;');
  }
  return fallback;
}

/**
 * Extracts the default text field map from a template's field definitions.
 */
export function getDefaultDetails(template: InvitationTemplate): Record<string, string> {
  const defaults: Record<string, string> = {};
  for (const field of template.fields) {
    defaults[field.key] = field.defaultValue;
  }
  return defaults;
}

/**
 * Extracts the default image slot map from a template's image definitions.
 */
export function getDefaultImages(template: InvitationTemplate): Record<string, string> {
  const defaults: Record<string, string> = {};
  for (const slot of template.imageSlots) {
    defaults[slot.key] = slot.defaultUrl;
  }
  return defaults;
}

/**
 * Compiles the template HTML, CSS, and JS with provided text & image maps
 * into a complete standalone HTML document string ready for an iframe `srcDoc`.
 */
export function compileInvitationDocument(
  template: InvitationTemplate,
  details?: Record<string, string>,
  images?: Record<string, string>
): string {
  let compiledHtml = template.html;

  // 1. Replace every text placeholder {{key}} with escaped user text (or default)
  for (const field of template.fields) {
    const rawValue = details?.[field.key] ?? field.defaultValue;
    const safeValue = escapeHtmlText(rawValue);
    const token = new RegExp(`{{\\s*${field.key}\\s*}}`, 'g');
    compiledHtml = compiledHtml.replace(token, safeValue);
  }

  // 2. Replace every image slot placeholder {{key}} with sanitized image source
  for (const slot of template.imageSlots) {
    const rawSrc = images?.[slot.key];
    const safeSrc = sanitizeImageSource(rawSrc, slot.defaultUrl);
    const token = new RegExp(`{{\\s*${slot.key}\\s*}}`, 'g');
    compiledHtml = compiledHtml.replace(token, safeSrc);
  }

  // 3. Wrap into a self-contained HTML5 document supporting Unicode & mobile viewports
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Noto+Sans+Sinhala:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; padding: 0; }
      ${template.css}
    </style>
  </head>
  <body>
    ${compiledHtml}
    <script>
      try {
        ${template.js}
      } catch (err) {
        console.error('Template script error:', err);
      }
    </script>
  </body>
</html>`;
}
