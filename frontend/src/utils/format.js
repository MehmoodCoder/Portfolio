export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatFileSize(bytes) {
  if (typeof bytes !== "number" || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isJunkText(text) {
  if (typeof text !== "string") return true;
  const trimmed = text.trim();
  if (trimmed.length <= 1) return true;
  if (/^[0-9]+$/.test(trimmed)) return true;
  if (/^[^a-zA-Z0-9]+$/.test(trimmed)) return true;
  return false;
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

export function validateContactForm(data) {
  const errors = {};
  const name = (data.name || "").trim();
  const email = (data.email || "").trim();
  const subject = (data.subject || "").trim();
  const message = (data.message || "").trim();

  if (name.length < 2 || name.length > 100 || isJunkText(name)) {
    errors.name = "Enter a valid name (2–100 characters, not numbers/symbols only).";
  }
  if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (subject.length < 3 || subject.length > 150 || isJunkText(subject)) {
    errors.subject = "Enter a meaningful subject (3–150 characters).";
  }
  if (message.length < 10 || message.length > 3000 || isJunkText(message)) {
    errors.message = "Message must be 10–3000 characters and not numbers/symbols only.";
  }
  return errors;
}
