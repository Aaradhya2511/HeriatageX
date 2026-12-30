import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from './firebase.ts';
import firebaseConfig from '../../firebase-applet-config.json';

export const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const SUPPORTED_AVATAR_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const EXTENSION_TO_MIME: Record<string, 'image/jpeg' | 'image/png' | 'image/webp'> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export interface AvatarValidationResult {
  valid: boolean;
  error?: string;
  extension?: 'jpg' | 'jpeg' | 'png' | 'webp';
  contentType?: 'image/jpeg' | 'image/png' | 'image/webp';
}

export function validateAvatarFile(file: File): AvatarValidationResult {
  if (!file) {
    return { valid: false, error: 'Please select an image file to upload.' };
  }

  const fileName = (file.name || '').toLowerCase();
  const dotIdx = fileName.lastIndexOf('.');
  const rawExt = dotIdx >= 0 ? fileName.slice(dotIdx + 1) : '';
  const mimeFromExt = EXTENSION_TO_MIME[rawExt];
  const rawType = (file.type || '').toLowerCase();

  const hasValidMime = rawType ? SUPPORTED_AVATAR_MIME_TYPES.has(rawType) : false;
  const hasValidExt = Boolean(mimeFromExt);

  // Require both extension (when present) and MIME type (when reported by browser) to match supported formats
  if (!hasValidExt || (rawType && !hasValidMime)) {
    return {
      valid: false,
      error: 'Unsupported image format. Please select a JPG, JPEG, PNG, or WEBP file.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file is empty. Please choose a valid photo.',
    };
  }

  if (file.size > MAX_AVATAR_FILE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Image size (${sizeMb} MB) exceeds the 5 MB maximum limit. Please choose a smaller photo.`,
    };
  }

  const resolvedMime = (hasValidMime ? rawType : mimeFromExt) as 'image/jpeg' | 'image/png' | 'image/webp';
  const resolvedExt = (rawExt as 'jpg' | 'jpeg' | 'png' | 'webp') || 'jpg';

  return {
    valid: true,
    extension: resolvedExt,
    contentType: resolvedMime,
  };
}

export function verifyImageDecodable(objectUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0 && img.naturalHeight > 0);
    img.onerror = () => resolve(false);
    img.src = objectUrl;
  });
}

function mapStorageUploadError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const rawMessage = ((err as { message?: string })?.message || '').toLowerCase();

  if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
    return 'Permission denied while uploading your photo. Ensure you are signed in and Firebase Storage rules are deployed.';
  }
  if (
    code === 'storage/bucket-not-found' ||
    code === 'storage/project-not-found' ||
    rawMessage.includes('404') ||
    rawMessage.includes('not found')
  ) {
    return 'Firebase Storage bucket is not yet enabled on this Firebase project. Enable Storage in Firebase Console and deploy storage.rules to upload profile photos.';
  }
  if (code === 'storage/retry-limit-exceeded') {
    return 'Photo upload timed out. Please check your network connection or confirm Firebase Storage is enabled for this project.';
  }
  if (code === 'storage/canceled') {
    return 'Photo upload was cancelled.';
  }
  if (code === 'storage/quota-exceeded') {
    return 'Storage quota has been exceeded for this Firebase project.';
  }
  if (code === 'storage/invalid-argument' || code === 'storage/invalid-format') {
    return 'The selected image could not be processed. Please choose a valid JPG, PNG, or WEBP file.';
  }
  return 'Could not upload your profile photo to Firebase Storage. Please check Storage configuration and try again.';
}

export async function uploadProfileAvatar(
  uid: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const cleanUid = uid.trim();
  if (!cleanUid) {
    throw new Error('You must be signed in to upload a profile photo.');
  }

  const validation = validateAvatarFile(file);
  if (!validation.valid || !validation.extension || !validation.contentType) {
    throw new Error(validation.error || 'Invalid image file.');
  }

  const objectPath = `users/${cleanUid}/avatar/avatar-${Date.now()}.${validation.extension}`;
  const storageRef = ref(storage, objectPath);

  onProgress?.(0);

  return new Promise<string>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: validation.contentType,
      customMetadata: {
        ownerUid: cleanUid,
      },
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.min(100, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
          onProgress?.(pct);
        }
      },
      (error) => {
        reject(new Error(mapStorageUploadError(error)));
      },
      async () => {
        try {
          onProgress?.(100);
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadUrl);
        } catch (err) {
          reject(new Error(mapStorageUploadError(err)));
        }
      }
    );
  });
}

/**
 * Deletes a previously uploaded user avatar from Firebase Storage only if the URL
 * belongs to this project's storage bucket and resides under users/{uid}/avatar/.
 * Fails silently on external URLs or already-deleted objects.
 */
export async function deleteOwnedStorageAvatar(uid: string, avatarUrl?: string | null): Promise<void> {
  if (!uid || !avatarUrl) return;
  const trimmed = avatarUrl.trim();
  if (!trimmed.startsWith('https://firebasestorage.googleapis.com/')) return;

  try {
    const parsed = new URL(trimmed);
    const bucketSegment = firebaseConfig.storageBucket;
    if (bucketSegment && !parsed.pathname.includes(`/b/${bucketSegment}/`)) {
      return;
    }
    const marker = '/o/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return;
    const encodedPath = parsed.pathname.slice(idx + marker.length);
    const decodedPath = decodeURIComponent(encodedPath);
    if (!decodedPath.startsWith(`users/${uid}/avatar/`)) {
      return;
    }
    await deleteObject(ref(storage, decodedPath));
  } catch {
    // Best-effort cleanup; ignore missing object or unconfigured Storage errors
  }
}
