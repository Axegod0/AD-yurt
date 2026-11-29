/**
 * Bakiye yükleme WhatsApp yönlendirmesi:
 * - Pazartesi (1), Salı (2), Perşembe (4) -> +90 553 867 74 57
 * - Çarşamba (3), Cuma (5), Cumartesi (6), Pazar (0) -> +90 533 677 50 03
 */
export const getWhatsAppTopupPhone = () => {
  const day = new Date().getDay(); // 0: Pazar, 1: Pzt, 2: Salı, 3: Çarş, 4: Perş, 5: Cuma, 6: Cts
  if (day === 1 || day === 2 || day === 4) {
    return '905538677457'; // +90 553 867 74 57
  }
  return '905336775003'; // +90 533 677 50 03
};

export const getWhatsAppTopupLink = (message = 'Merhaba, AD Coin yüklemek istiyorum.') => {
  const phone = getWhatsAppTopupPhone();
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};
