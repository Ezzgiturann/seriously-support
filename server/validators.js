const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateContactMessage(payload) {
  const name = cleanText(payload?.name);
  const email = cleanText(payload?.email).toLowerCase();
  const message = cleanText(payload?.message);
  const errors = {};

  if (name.length < 2) {
    errors.name = 'Ad soyad en az 2 karakter olmalı.';
  }

  if (!emailPattern.test(email)) {
    errors.email = 'Geçerli bir e-posta adresi yazmalısın.';
  }

  if (message.length < 10) {
    errors.message = 'Mesaj en az 10 karakter olmalı.';
  }

  if (name.length > 120) {
    errors.name = 'Ad soyad 120 karakterden kısa olmalı.';
  }

  if (email.length > 180) {
    errors.email = 'E-posta 180 karakterden kısa olmalı.';
  }

  if (message.length > 2000) {
    errors.message = 'Mesaj 2000 karakterden kısa olmalı.';
  }

  return {
    data: { name, email, message },
    errors,
    valid: Object.keys(errors).length === 0,
  };
}
