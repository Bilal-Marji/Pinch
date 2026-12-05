/**
 * Makes the reduced copy that goes to /api/check: longest side 1024px, JPEG.
 * Redrawing on a canvas drops all photo metadata, including location.
 */
export async function reducePhoto(file: File, maxSide = 1024): Promise<string> {
  const bitmap = await createImageBitmap(file); // applies the photo's rotation
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
