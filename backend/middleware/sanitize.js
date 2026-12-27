/**
 * Express 5-safe deep request sanitizer.
 *
 * Express 5 defines `req.query` as a configurable getter (no setter),
 * so `req.query = ...` throws. This middleware recursively strips Mongo
 * operator keys (`$`-prefixed or containing `.`) and prototype-pollution
 * keys (`__proto__`, `constructor`, `prototype`) from `req.query`,
 * `req.body`, and `req.params`, replacing `req.query` via
 * `Object.defineProperty`.
 */

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isDangerousKey(key) {
  return (
    FORBIDDEN_KEYS.has(key) ||
    key.startsWith("$") ||
    key.includes(".")
  );
}

function cleanValue(value) {
  if (typeof value === "string") {
    return value.replace(/\0/g, "");
  }
  if (Array.isArray(value)) {
    return value.map(cleanValue);
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      if (isDangerousKey(key)) continue;
      out[key] = cleanValue(entry);
    }
    return out;
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.query && typeof req.query === "object") {
    const sanitizedQuery = cleanValue(req.query);
    Object.defineProperty(req, "query", {
      value: sanitizedQuery,
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  if (req.body && typeof req.body === "object") {
    req.body = cleanValue(req.body);
  }

  if (req.params && typeof req.params === "object") {
    const sanitizedParams = cleanValue(req.params);
    for (const key of Object.keys(req.params)) {
      if (!(key in sanitizedParams)) {
        delete req.params[key];
      } else {
        req.params[key] = sanitizedParams[key];
      }
    }
  }

  next();
}

export default sanitizeRequest;
