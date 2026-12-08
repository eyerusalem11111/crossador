export const TELEGRAM_URL = 'https://t.me/adortutors';
export const TELEGRAM_APP_DEEPLINK = 'tg://resolve?domain=adortutors';

export interface TelegramRedirectOptions {
  role?: 'tutor' | 'parent';
  fullName?: string;
  studentName?: string;
  curriculum?: string;
  customText?: string;
}

export const buildTelegramCoordinatorUrl = (options?: TelegramRedirectOptions): string => {
  if (!options) return TELEGRAM_URL;
  let message = options.customText || '';
  const cleanName = (options.fullName || '').trim() || (options.role === 'tutor' ? 'Tutor Applicant' : 'Parent');

  if (!message && options.role === 'tutor') {
    message = `Greeting Ador Tutorial Center Coordinator, I am ${cleanName}. I would like to discuss the Terms and Conditions.`;
  } else if (!message && options.role === 'parent') {
    message = `Greeting Ador Tutorial Center Coordinator, I am ${cleanName}. I have completed parent registration and would like to arrange a tutor.`;
  }

  if (message) {
    return `${TELEGRAM_URL}?text=${encodeURIComponent(message)}`;
  }
  return TELEGRAM_URL;
};

export const getTutorTelegramTermsUrl = (fullName?: string): string => {
  return buildTelegramCoordinatorUrl({ role: 'tutor', fullName });
};

export const getParentTelegramApprovalUrl = (fullName?: string): string => {
  return buildTelegramCoordinatorUrl({ role: 'parent', fullName });
};

/**
 * Performs a smooth, direct, popup-blocker-proof navigation to @adortutors on Telegram.
 */
export const redirectToAdorTutorsTelegram = (options?: TelegramRedirectOptions): string => {
  const targetUrl = buildTelegramCoordinatorUrl(options) || TELEGRAM_URL;
  if (typeof window === 'undefined' || typeof document === 'undefined') return targetUrl;

  (window as any).__adorExternalHandoffAt = Date.now();

  try {
    window.location.href = targetUrl;
  } catch {
    try {
      window.open(targetUrl, '_self');
    } catch {}
  }

  return targetUrl;
};
