export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "That file type is not supported. Choose a JPG, PNG or WEBP image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "That image is larger than 12 MB. Please choose a smaller photo.";
  }
  if (file.size === 0) {
    return "That file appears to be empty.";
  }
  return null;
}

/**
 * Resize and compress an image for LocalStorage. Returns a JPEG data URL.
 * Keeps the herbarium well inside the usual 5 MB browser quota.
 */
export async function blobToStoredDataUrl(blob: Blob, maxSize = 1100, quality = 0.82): Promise<string> {
  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" } as ImageBitmapOptions);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    // Fallback for browsers without createImageBitmap support
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          URL.revokeObjectURL(url);
          reject(new Error("Canvas unavailable"));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read the image."));
      };
      image.src = url;
    });
  }
}

export async function fetchImageAsFile(url: string, filename: string): Promise<File> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load the sample photograph.");
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type || "image/jpeg" });
}
