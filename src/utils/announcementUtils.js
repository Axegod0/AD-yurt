/**
 * Duyuru metinleri içerisindeki görsel etiketlerini ayrıştırır.
 * Format: [IMAGE:url_or_base64] Duyuru açıklaması...
 */
export const parseAnnouncement = (ann) => {
  if (!ann) return { title: '', description: '', imageUrl: null };
  const rawDesc = ann.description || ann.content || '';
  const imgMatch = rawDesc.match(/\[IMAGE:(https?:\/\/[^\s\]]+|data:image\/[^\]]+)\]/);
  const imageUrl = imgMatch ? imgMatch[1] : null;
  const cleanDescription = imgMatch ? rawDesc.replace(imgMatch[0], '').trim() : rawDesc;

  return {
    ...ann,
    imageUrl,
    description: cleanDescription
  };
};

/**
 * Galeriden seçilen yüksek çözünürlüklü fotoğrafları tarayıcıda
 * 1200px genişliğinde, ultra kaliteli ve hafif JPEG formatında sıkıştırır.
 */
export const compressImage = (file, maxWidth = 1200, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
