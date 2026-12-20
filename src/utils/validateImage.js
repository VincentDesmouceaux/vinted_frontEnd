const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export function validateImage(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Format non autorisé. Utilisez JPEG, PNG, WebP ou GIF.";
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    return "La photo doit avoir une taille comprise entre 1 octet et 10 Mio.";
  }

  return null;
}
