const SKIP_XSS_KEYS = new Set(['password', 'currentPassword', 'newPassword', 'secretInfo']);

const sanitizeString = (str) => {
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

/**
 * Sanitizes request inputs against NoSQL injection ($, .) and basic XSS payloads
 */
const cleanInput = (obj, currentKey = '') => {
  if (typeof obj === 'string') {
    return SKIP_XSS_KEYS.has(currentKey) ? obj : sanitizeString(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => cleanInput(item, currentKey));
  }
  if (obj && typeof obj === 'object') {
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else {
        obj[key] = cleanInput(obj[key], key);
      }
    }
  }
  return obj;
};

export const sanitizeNoSql = (req, res, next) => {
  if (req.body) cleanInput(req.body);
  if (req.query) cleanInput(req.query);
  if (req.params) cleanInput(req.params);
  next();
};
