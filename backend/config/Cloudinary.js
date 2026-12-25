import { v2 as cloudinary } from 'cloudinary';

let configured = false;

export const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET)
  );
};

export const ensureCloudinaryConfigured = () => {
  if (configured) return isCloudinaryConfigured();
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
    return true;
  }
  if (process.env.CLOUDINARY_URL) {
    // cloudinary SDK parses CLOUDINARY_URL automatically
    cloudinary.config({ secure: true });
    configured = true;
    return true;
  }
  return false;
};

// Upload base64 MP3 data URI to Cloudinary (audio uses resource_type: 'video')
export const uploadVoiceAudio = async (audioDataUri, chatId) => {
  if (!audioDataUri || !ensureCloudinaryConfigured()) {
    return null;
  }
  const result = await cloudinary.uploader.upload(audioDataUri, {
    resource_type: 'video',
    folder: 'vedaverse/voice-replies',
    public_id: `chat-${chatId}-${Date.now()}`,
    format: 'mp3',
    overwrite: false,
  });
  return result?.secure_url || null;
};

ensureCloudinaryConfigured();

export default cloudinary;
