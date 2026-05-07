/* ===== CLOUDINARY MODULE ===== */
const Cloudinary = (() => {
  const upload = async (file, onProgress) => {
    const cloudName = Config.getCloudName();
    const preset = Config.getUploadPreset();

    if (!cloudName || !preset) {
      throw new Error('Cloudinary chưa được cấu hình. Vào Cài đặt để thiết lập.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', preset);
    formData.append('folder', 'chronicle');

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          resolve(data.secure_url);
        } else {
          reject(new Error('Upload thất bại: ' + xhr.status));
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Lỗi kết nối khi upload')));

      xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
      xhr.send(formData);
    });
  };

  // Validate file
  const validate = (file) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic'];

    if (!allowed.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|gif|webp|heic)$/i)) {
      throw new Error('Chỉ hỗ trợ ảnh JPG, PNG, GIF, WebP');
    }

    if (file.size > maxSize) {
      throw new Error('Ảnh quá lớn (tối đa 10MB)');
    }
  };

  return { upload, validate };
})();
