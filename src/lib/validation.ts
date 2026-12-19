import { ContactType, LIMITS, ListingFormInput, REGEX } from '../types';

export function sanitizeContactValue(
  contactType: ContactType,
  raw: string,
): string {
  const trimmed = raw.trim();
  if (contactType === 'telegram') {
    return trimmed
      .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '')
      .replace(/^@+/, '')
      .replace(/\s+/g, '');
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length === 10 && digitsOnly.startsWith('0')) {
    return `994${digitsOnly.slice(1)}`;
  }
  if (digitsOnly.length === 9) {
    return `994${digitsOnly}`;
  }
  return digitsOnly;
}

export function buildContactUrl(
  contactType: ContactType,
  contactValue: string,
): string {
  const clean = sanitizeContactValue(contactType, contactValue);
  if (contactType === 'telegram') {
    return `https://t.me/${encodeURIComponent(clean)}`;
  }
  return `https://wa.me/${encodeURIComponent(clean)}`;
}

export function formatContactDisplay(
  contactType: ContactType,
  contactValue: string,
): string {
  if (contactType === 'telegram') {
    return `@${contactValue}`;
  }
  if (contactValue.startsWith('994') && contactValue.length === 12) {
    return `+${contactValue.slice(0, 3)} ${contactValue.slice(3, 5)} ${contactValue.slice(5, 8)} ${contactValue.slice(8, 10)} ${contactValue.slice(10, 12)}`;
  }
  return `+${contactValue}`;
}

export function validateListingForm(input: ListingFormInput): {
  errors: Partial<Record<keyof ListingFormInput, string>>;
  sanitizedContact: string;
  parsedBudget: number;
} {
  const errors: Partial<Record<keyof ListingFormInput, string>> = {};

  const authorName = input.authorName.trim();
  if (
    authorName.length < LIMITS.AUTHOR_NAME_MIN ||
    authorName.length > LIMITS.AUTHOR_NAME_MAX
  ) {
    errors.authorName = `Ad ${LIMITS.AUTHOR_NAME_MIN}–${LIMITS.AUTHOR_NAME_MAX} simvol olmalıdır.`;
  }

  const area = input.area.trim();
  if (area.length < LIMITS.AREA_MIN || area.length > LIMITS.AREA_MAX) {
    errors.area = 'Metro və ya ərazini qeyd edin.';
  }

  const parsedBudget = Number(input.budget);
  if (
    !input.budget.trim() ||
    !Number.isFinite(parsedBudget) ||
    parsedBudget < LIMITS.BUDGET_MIN ||
    parsedBudget > LIMITS.BUDGET_MAX
  ) {
    errors.budget = `Büdcə ${LIMITS.BUDGET_MIN}–${LIMITS.BUDGET_MAX} AZN arası olmalıdır.`;
  }

  if (input.university.trim().length > LIMITS.UNIVERSITY_MAX) {
    errors.university = `Universitet adı maksimum ${LIMITS.UNIVERSITY_MAX} simvol ola bilər.`;
  }

  if (input.traits.length > LIMITS.TRAITS_MAX) {
    errors.traits = `Maksimum ${LIMITS.TRAITS_MAX} vərdiş seçə bilərsiniz.`;
  }

  const desc = input.description.trim();
  if (
    desc.length < LIMITS.DESCRIPTION_MIN ||
    desc.length > LIMITS.DESCRIPTION_MAX
  ) {
    errors.description = `Açıqlama ${LIMITS.DESCRIPTION_MIN}–${LIMITS.DESCRIPTION_MAX} simvol olmalıdır.`;
  }

  const sanitizedContact = sanitizeContactValue(
    input.contactType,
    input.contactValue,
  );
  if (input.contactType === 'telegram') {
    if (!REGEX.TELEGRAM_USERNAME.test(sanitizedContact)) {
      errors.contactValue =
        'Düzgün Telegram istifadəçi adı yazın (məs: ad_soyad, 3–32 simvol).';
    }
  } else if (!REGEX.WHATSAPP_DIGITS.test(sanitizedContact)) {
    errors.contactValue =
      'Düzgün WhatsApp nömrəsi yazın (məs: +994 50 123 45 67).';
  }

  return { errors, sanitizedContact, parsedBudget };
}

export function getDaysRemaining(expiresAtMs: number): number {
  const diff = expiresAtMs - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
