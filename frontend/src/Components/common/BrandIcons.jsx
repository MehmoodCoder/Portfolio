export function BrandLogo({ className = "", size = "large" }) {
  const sizeMap = {
    default: "h-8 w-auto max-w-[152px] sm:h-9 sm:max-w-[165px]",
    large: "h-10 w-auto max-w-[180px] sm:h-11 sm:max-w-[175px]",
    small: "h-6 w-auto max-w-[120px] sm:h-7 sm:max-w-[135px]"
  };
  const sizeClass = sizeMap[size] || sizeMap.default;
  return (
    <span
      className={`group/logo inline-flex shrink-0 items-center gap-2.5 select-none ${className}`}
    >
      <img
        src="/logo.svg"
        alt="MH Portfolio logo"
        className={sizeClass}
      />
    </span>
  );
}

export function GmailIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M2 6.5V18a2 2 0 0 0 2 2h2V10.8L2 7.6V6.5Z" />
      <path fill="#34A853" d="M22 6.5V18a2 2 0 0 1-2 2h-2V10.8l4-3.2V6.5Z" />
      <path fill="#FBBC05" d="M18 4.8v6L22 7.6V6.5A2.5 2.5 0 0 0 18 4.8Z" />
      <path fill="#EA4335" d="M6 10.8V4.8l6 4.5 6-4.5v6l-6 4.5-6-4.5Z" />
      <path fill="#C5221F" d="M2 6.5v1.1l4 3.2V4.8A2.5 2.5 0 0 0 2 6.5Z" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.46 15.08L2 22l5.06-1.54A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.16 8.16 0 0 1-4.16-1.14l-.3-.18-3 .91.93-2.92-.2-.3A8.17 8.17 0 1 1 12.04 20.08Zm4.48-6.11c-.25-.12-1.46-.72-1.69-.8s-.39-.12-.55.12-.63.8-.78.96-.29.18-.53.06a6.7 6.7 0 0 1-1.97-1.22 7.36 7.36 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5s.25-.29.37-.43a1.68 1.68 0 0 0 .25-.41.46.46 0 0 0-.02-.43c-.06-.12-.55-1.33-.76-1.82s-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31 2.74 2.74 0 0 0-.86 2.04c0 1.2.88 2.36 1 2.52s1.73 2.64 4.19 3.7c.59.25 1.04.4 1.4.52a3.38 3.38 0 0 0 1.54.1c.47-.07 1.46-.6 1.67-1.17s.21-1.07.15-1.17-.23-.16-.48-.28Z" />
    </svg>
  );
}

export function SocialIcon({ name, className = "h-4 w-4" }) {
  switch (name) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32Z" />
        </svg>
      );
    case "discord":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.54 5.33A16.9 16.9 0 0 0 15.4 4a11.7 11.7 0 0 0-.52 1.07 15.6 15.6 0 0 0-5.76 0A11.7 11.7 0 0 0 8.6 4a16.8 16.8 0 0 0-4.14 1.33C1.84 9.25 1.13 13.07 1.48 16.84A17.1 17.1 0 0 0 6.56 19.4c.4-.55.77-1.13 1.08-1.74a11.1 11.1 0 0 1-1.7-.82l.42-.33a12.1 12.1 0 0 0 11.28 0l.42.33c-.55.32-1.12.6-1.7.82.31.61.68 1.19 1.08 1.74a17 17 0 0 0 5.08-2.56c.42-4.37-.7-8.16-2.98-11.51ZM8.68 14.52c-.99 0-1.8-.91-1.8-2.02s.79-2.03 1.8-2.03 1.81.91 1.8 2.03c0 1.11-.79 2.02-1.8 2.02Zm6.64 0c-.99 0-1.8-.91-1.8-2.02s.79-2.03 1.8-2.03 1.81.91 1.8 2.03c0 1.11-.79 2.02-1.8 2.02Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.88-6.4L6.49 22H3.38l7.24-8.28L.8 2h6.4l4.42 5.84L18.9 2Zm-1.1 18.14h1.72L6.3 3.76H4.45l13.35 16.38Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M6.94 8.5v12.25H3.06V8.5h3.88ZM5 2.75a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5Zm16.25 18h-3.87v-6.4c0-1.53-.03-3.5-2.13-3.5-2.13 0-2.46 1.67-2.46 3.39v6.51H8.92V8.5h3.71v1.67h.05c.52-.98 1.78-2.01 3.66-2.01 3.92 0 4.64 2.58 4.64 5.93v6.66Z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.33 1.08 2.9.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.5 9.5 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      );
    default:
      return null;
  }
}
