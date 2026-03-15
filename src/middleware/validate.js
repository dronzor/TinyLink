/**
 * Validate a URL string. Returns true if it is a valid http/https URL.
 */
function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validate a custom short code: 6–8 alphanumeric characters.
 */
function isValidCode(code) {
  return /^[A-Za-z0-9]{6,8}$/.test(code);
}

module.exports = { isValidUrl, isValidCode };
