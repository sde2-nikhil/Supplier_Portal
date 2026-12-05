import type { SquareImageOptions } from "@/types/image.utils.types";
import { loadImageSize } from "@/utils/file.utils";

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file isn't a valid image."));
    };
    img.src = url;
  });

export async function toSquareDataUrl(
  file: File,
  { size = 256, quality = 0.86, maxLength = 400_000 }: SquareImageOptions = {},
): Promise<string> {
  await loadImageSize(file);
  const img = await loadImage(file);

  const side = Math.min(img.naturalWidth, img.naturalHeight);
  if (!side) throw new Error("This file isn't a valid image.");

  const output = Math.min(size, side);
  const canvas = document.createElement("canvas");
  canvas.width = output;
  canvas.height = output;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process images.");

  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    img,
    (img.naturalWidth - side) / 2,
    (img.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    output,
    output,
  );

  let dataUrl = canvas.toDataURL("image/webp", quality);

  if (!dataUrl.startsWith("data:image/webp")) {
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, output, output);
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }

  if (dataUrl.length > maxLength) {
    throw new Error(
      "This image is too detailed. Try a simpler or smaller one.",
    );
  }

  return dataUrl;
}

export const isImageDataUrl = (value: unknown): value is string =>
  typeof value === "string" &&
  /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
