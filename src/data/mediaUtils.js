/**
 * Compress an image File to a lightweight JPEG/WebP Data URL so multiple images
 * render crisply and persist cleanly in localStorage without exceeding quota.
 */
function compressImageToDataUrl(file, maxDimension = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function readSmallVideoAsDataUrl(file) {
  return new Promise((resolve) => {
    // Keep videos <= 1.8 MB as Data URL so they even survive page reload;
    // larger videos use instant ObjectURL for zero-lag playback.
    if (file.size <= 1.8 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: String(reader.result), persistent: true });
      reader.onerror = () => resolve({ url: URL.createObjectURL(file), persistent: false });
      reader.readAsDataURL(file);
    } else {
      resolve({ url: URL.createObjectURL(file), persistent: false });
    }
  });
}

export async function processSelectedMediaFiles(fileList) {
  const files = Array.from(fileList || []);
  const items = [];
  let rejectedCount = 0;

  for (const file of files) {
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      rejectedCount += 1;
      continue;
    }

    if (isImage) {
      const url = await compressImageToDataUrl(file);
      items.push({
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'image',
        url,
        name: file.name,
        persistent: true,
      });
    } else if (isVideo) {
      const { url, persistent } = await readSmallVideoAsDataUrl(file);
      items.push({
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'video',
        url,
        name: file.name,
        persistent,
      });
    }
  }

  return { items, rejectedCount };
}

export function revokeMediaUrls(mediaItems) {
  if (!Array.isArray(mediaItems)) return;
  for (const item of mediaItems) {
    if (item && typeof item.url === 'string' && item.url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(item.url);
      } catch {
        // Ignore already-revoked blob URLs
      }
    }
  }
}

/**
 * Center-crop and compress an avatar image into a crisp square Data URL
 * suitable for persistent localStorage storage.
 */
export function compressAvatarToDataUrl(file, size = 256, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc ảnh đại diện'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const minSide = Math.min(img.width, img.height);
        const sx = Math.floor((img.width - minSide) / 2);
        const sy = Math.floor((img.height - minSide) / 2);
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
