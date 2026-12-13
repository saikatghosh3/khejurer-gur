const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const SERVER_LIMIT_BYTES = 6 * 1024 * 1024;
const MAX_DIMENSION = 1600;
const COMPRESSIBLE = new Set(["image/jpeg", "image/png", "image/webp"]);
const ACCEPTED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export function isAcceptedImage(file: File): boolean {
  return ACCEPTED.has(file.type);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("ছবিটি পড়া যায়নি।"));
    };
    image.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/webp", 0.86);
  });
}

export async function compressImage(file: File): Promise<File> {
  if (!isAcceptedImage(file)) {
    throw new Error("শুধু JPG, PNG, WebP বা AVIF ছবি নির্বাচন করুন।");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("ছবির সাইজ অনেক বড়। সর্বোচ্চ ২০ মেগাবাইটের ছবি দিন।");
  }

  if (!COMPRESSIBLE.has(file.type)) {
    if (file.size > SERVER_LIMIT_BYTES) {
      throw new Error("ছবিটি ৬ মেগাবাইটের মধ্যে হতে হবে।");
    }
    return file;
  }

  try {
    const image = await loadImage(file);
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(image.width, image.height),
    );
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;

    context.drawImage(image, 0, 0, width, height);
    const blob = await toBlob(canvas);
    if (!blob) return file;

    if (blob.size >= file.size && file.size <= SERVER_LIMIT_BYTES) {
      return file;
    }
    if (blob.size > SERVER_LIMIT_BYTES) {
      throw new Error("ছবিটি ছোট করা যায়নি। অন্য ছবি নির্বাচন করুন।");
    }

    const name = `${file.name.replace(/\.[^.]+$/, "") || "image"}.webp`;
    return new File([blob], name, { type: "image/webp" });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("৬ মেগাবাইট")
    ) {
      throw error;
    }
    if (file.size > SERVER_LIMIT_BYTES) {
      throw new Error("ছবিটি ৬ মেগাবাইটের মধ্যে হতে হবে।");
    }
    return file;
  }
}

export type UploadedMedia = {
  id: string;
  url: string;
  size: number;
  contentType: string;
};

export function uploadImage(
  file: File,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal,
): Promise<UploadedMedia> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.responseType = "json";

    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
    };

    const onAbort = () => {
      xhr.abort();
    };

    signal?.addEventListener("abort", onAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      cleanup();
      const data = xhr.response as
        | (UploadedMedia & { error?: string })
        | null;
      if (xhr.status >= 200 && xhr.status < 300 && data?.url) {
        resolve(data);
        return;
      }
      reject(
        new Error(
          (data && "error" in data && data.error) ||
            "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।",
        ),
      );
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।"));
    };

    xhr.onabort = () => {
      cleanup();
      reject(new DOMException("Aborted", "AbortError"));
    };

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
