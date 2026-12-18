/**
 * ============================================================================
 * IMAGE COMPRESSION & VALIDATION HELPERS
 * ============================================================================
 * Resizes and compresses user-uploaded images on an offscreen <canvas> so
 * uploaded photos stay lightweight and fit comfortably inside Firestore limits.
 */

const MAX_IMAGE_WIDTH = 900;
const MAX_DATA_URL_BYTES = 180_000; // ~180 KB per image slot

/**
 * Compresses an uploaded image File into a lightweight JPEG data URL.
 * Rejects non-image files or files that cannot be compressed below the limit.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);

    // Scale proportionally down to MAX_IMAGE_WIDTH if larger
    const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
    const targetWidth = Math.round(img.width * scale);
    const targetHeight = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to prepare image canvas in this browser.');
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    // Try progressive quality levels until under MAX_DATA_URL_BYTES
    for (const quality of [0.8, 0.65, 0.5]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_DATA_URL_BYTES) {
        return dataUrl;
      }
    }

    throw new Error('Image is still too large after compression. Please pick a smaller photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Loads an image element asynchronously from an object URL.
 */
function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the selected image file.'));
    img.src = src;
  });
}

/**
 * Checks whether an externally pasted URL is safe and reasonably sized.
 */
export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > MAX_DATA_URL_BYTES) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/src/assets/')
  );
}
