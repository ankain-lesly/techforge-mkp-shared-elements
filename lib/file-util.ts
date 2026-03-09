import {
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";

/**
 * Mobile-native image optimization using expo-image-manipulator.
 * Uses the current API: manipulate() → resize() → renderAsync() → saveAsync().
 * @see https://docs.expo.dev/versions/latest/sdk/imagemanipulator/
 */

export interface ResizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  /** 0–1, default 0.8. Higher = better quality, larger file. */
  compress?: number;
  format?: "jpeg" | "png" | "webp";
}

export interface OptimizedImageResult {
  uri: string;
  width: number;
  height: number;
  name: string;
  type: string;
}

const DEFAULT_MAX_WIDTH = 1200;
const DEFAULT_COMPRESS = 0.8;

function toSaveFormat(format: ResizeOptions["format"]): SaveFormat {
  switch (format) {
    case "png":
      return SaveFormat.PNG;
    case "webp":
      return SaveFormat.WEBP;
    default:
      return SaveFormat.JPEG;
  }
}

function toMimeType(format: ResizeOptions["format"]): string {
  switch (format) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

/**
 * Resize and compress a single image from a local URI.
 * Uses ImageManipulator.manipulate() → resize() → renderAsync() → saveAsync().
 * Only width is set to preserve aspect ratio (other dimension auto-calculated).
 */
async function optimizeImageAsync(
  uri: string,
  options?: ResizeOptions
): Promise<OptimizedImageResult> {
  const maxWidth = options?.maxWidth ?? DEFAULT_MAX_WIDTH;
  const compress = options?.compress ?? DEFAULT_COMPRESS;
  const format = options?.format ?? "jpeg";
  const saveFormat = toSaveFormat(format);

  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: maxWidth });
  const renderedImage = await context.renderAsync();
  const result = await renderedImage.saveAsync({
    compress,
    format: saveFormat,
  });

  const baseName = uri.split("/").pop()?.split(".")[0] ?? "image";
  const ext = format === "png" ? "png" : "jpg";

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
    name: `${baseName}_opt.${ext}`,
    type: toMimeType(format),
  };
}

/**
 * Resize and compress one or more images from local URIs.
 * Returns a single result or array to match input shape.
 * Use for images from expo-image-picker (e.g. product uploads).
 */
export async function handleImageResizing(
  uris: string | string[] | null,
  options?: ResizeOptions
): Promise<OptimizedImageResult | OptimizedImageResult[] | null> {
  if (uris == null || (Array.isArray(uris) && uris.length === 0)) {
    return null;
  }

  const list = Array.isArray(uris) ? uris : [uris];
  const results: OptimizedImageResult[] = [];

  for (let i = 0; i < list.length; i++) {
    const uri = list[i];
    if (!uri) continue;
    try {
      const result = await optimizeImageAsync(uri, options); 
      results.push(result);
    } catch (error) {
      console.error("[file-util] Error optimizing image:", uri, error);
      // Skip failed image; caller can check results.length vs list.length
    }
  }

  return list.length === 1 ? results[0] ?? null : results;
}

// ─── Aspect ratio & crop (for product gallery) ───

export type AspectRatioPreset = "1:1" | "4:3" | "3:4" | "16:9" | "9:16";

const ASPECT_RATIO_MAP: Record<AspectRatioPreset, { w: number; h: number }> = {
  "1:1": { w: 1, h: 1 },
  "4:3": { w: 4, h: 3 },
  "3:4": { w: 3, h: 4 },
  "16:9": { w: 16, h: 9 },
  "9:16": { w: 9, h: 16 },
};

/**
 * Crop image to exact aspect ratio (center crop).
 * Uses expo-image-manipulator crop(rect).
 */
export async function cropToAspectRatioAsync(
  uri: string,
  aspectRatio: AspectRatioPreset,
  options?: { compress?: number; format?: ResizeOptions["format"] }
): Promise<OptimizedImageResult> {
  const compress = options?.compress ?? DEFAULT_COMPRESS;
  const format = options?.format ?? "jpeg";
  const saveFormat = toSaveFormat(format);
  const { w: targetW, h: targetH } = ASPECT_RATIO_MAP[aspectRatio];

  const context = ImageManipulator.manipulate(uri);
  const rendered = await context.renderAsync();
  const imgW = rendered.width;
  const imgH = rendered.height;

  const imgAspect = imgW / imgH;
  const targetAspect = targetW / targetH;

  let cropW: number;
  let cropH: number;
  let originX: number;
  let originY: number;

  if (imgAspect > targetAspect) {
    cropH = imgH;
    cropW = Math.round(imgH * targetAspect);
    originX = Math.max(0, Math.round((imgW - cropW) / 2));
    originY = 0;
  } else {
    cropW = imgW;
    cropH = Math.round(imgW / targetAspect);
    originX = 0;
    originY = Math.max(0, Math.round((imgH - cropH) / 2));
  }

  const cropContext = ImageManipulator.manipulate(uri);
  cropContext.crop({ originX, originY, width: cropW, height: cropH });
  const cropped = await cropContext.renderAsync();
  const result = await cropped.saveAsync({ compress, format: saveFormat });

  const baseName = uri.split("/").pop()?.split(".")[0] ?? "image";
  const ext = format === "png" ? "png" : "jpg";

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
    name: `${baseName}_crop.${ext}`,
    type: toMimeType(format),
  };
}

/**
 * Resize image to fit within a "frame" (max width/height) while keeping aspect ratio.
 * Use after camera capture to match chosen frame (e.g. 1:1 → 800x800).
 */
export async function resizeToFrameAsync(
  uri: string,
  frame: { width: number; height: number },
  options?: ResizeOptions
): Promise<OptimizedImageResult> {
  const maxWidth = options?.maxWidth ?? frame.width;
  const maxHeight = options?.maxHeight ?? frame.height;
  const compress = options?.compress ?? DEFAULT_COMPRESS;
  const format = options?.format ?? "jpeg";
  const saveFormat = toSaveFormat(format);

  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: maxWidth, height: maxHeight });
  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({ compress, format: saveFormat });

  const baseName = uri.split("/").pop()?.split(".")[0] ?? "image";
  const ext = format === "png" ? "png" : "jpg";

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
    name: `${baseName}_frame.${ext}`,
    type: toMimeType(format),
  };
}
