const crypto = require('crypto');

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = ['api', 'docs', 'health'];

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function isValidUrl(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidAlias(value) {
  return typeof value === 'string'
    && ALIAS_RE.test(value)
    && !RESERVED.includes(value.toLowerCase());
}

function generateCode(length = 6) {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
}

function toLink(row) {
  return {
    code: row.code,
    shortUrl: `${process.env.BASE_URL}/${row.code}`,
    originalUrl: row.original_url,
    clicks: row.clicks,
    createdAt: row.created_at,
  };
}

module.exports = { sendError, isValidUrl, isValidAlias, generateCode, toLink };
