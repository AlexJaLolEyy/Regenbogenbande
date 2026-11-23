/** POSTs FormData with real upload progress (fetch can't report it). */
export function postFormWithProgress<T = unknown>(
  url: string,
  body: FormData,
  onProgress: (percent: number) => void,
  onUploadDone?: () => void
): Promise<{ ok: boolean; status: number; data: T | null }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.responseType = "json";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };
    xhr.upload.onload = () => onUploadDone?.();
    xhr.onload = () =>
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        data: (xhr.response as T) ?? null,
      });
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new Error("Upload aborted"));
    xhr.send(body);
  });
}
