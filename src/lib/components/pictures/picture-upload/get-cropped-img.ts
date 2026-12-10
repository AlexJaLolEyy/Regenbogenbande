export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);
    if (!url.startsWith("blob:")) {
      image.crossOrigin = "anonymous";
    }
    image.src = url;
  });
}

export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: PixelCrop,
  fileName: string,
  mimeType = "image/jpeg",
  outputSize?: { width: number; height: number }
): Promise<File> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  const outW = outputSize?.width ?? pixelCrop.width;
  const outH = outputSize?.height ?? pixelCrop.height;
  canvas.width = outW;
  canvas.height = outH;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outW,
    outH
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to create cropped image"));
          return;
        }
        const baseName = fileName.replace(/\.[^/.]+$/, "");
        const ext =
          mimeType === "image/webp" ? "webp" : mimeType === "image/png" ? "png" : "jpg";
        resolve(new File([blob], `${baseName}-cropped.${ext}`, { type: mimeType }));
      },
      mimeType,
      mimeType === "image/webp" ? 0.9 : 0.92
    );
  });
}
