export const SITE_NAME = import.meta.env.VITE_SITE_NAME || "MH Portfolio";
export const SITE_URL = "https://mh56-portfolio.vercel.app";

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Certificates", to: "/certificates" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

export const SOCIAL_LINKS = [
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/mehmood_mh56",
    colorClass: "text-[#e1306c]",
    hoverClass:
      "hover:border-[#e1306c]/60 hover:bg-gradient-to-tr hover:from-[#f9ce34]/20 hover:via-[#ee2a7b]/25 hover:to-[#6228d7]/25",
  },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/share/1EabhnRp6p/",
    colorClass: "text-[#1877f2]",
    hoverClass: "hover:border-[#1877f2]/60 hover:bg-[#1877f2]/15",
  },
  {
    key: "discord",
    label: "Discord",
    href: "https://discord.com/users/1512160906715336874",
    colorClass: "text-[#5865f2]",
    hoverClass: "hover:border-[#5865f2]/60 hover:bg-[#5865f2]/15",
  },
  {
    key: "x",
    label: "X / Twitter",
    href: "https://x.com/MehmoodHassan56",
    colorClass: "text-[#f8fafc]",
    hoverClass: "hover:border-white/35 hover:bg-white/10",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mehmood-hassan-7604a03b1",
    colorClass: "text-[#0a66c2]",
    hoverClass: "hover:border-[#0a66c2]/60 hover:bg-[#0a66c2]/15",
  },
  {
    key: "github",
    label: "GitHub",
    href: "https://github.com/MehmoodCoder",
    colorClass: "text-[#f0f6fc]",
    hoverClass: "hover:border-white/35 hover:bg-white/10",
  },
];

export const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: "#3b82f6",
    colorBackground: "#0d1429",
    colorInputBackground: "#080d1d",
    colorInputText: "#f8fafc",
    colorText: "#f8fafc",
    colorTextSecondary: "#94a3b8",
    colorNeutral: "#94a3b8",
    colorDanger: "#f43f5e",
    colorSuccess: "#10b981",
    colorModalBackdrop: "rgba(5, 7, 19, 0.7)",
    colorRing: "rgba(34, 211, 238, 0.45)",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    borderRadius: "0.75rem",
  },
  options: {
    logoImageUrl: "/logo.png",
    socialButtonsVariant: "iconButton",
    showOptionalFields: false,
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "w-full max-w-md shadow-2xl shadow-blue-950/40",
    card: "bg-[#0d1429]/85 border border-white/10 backdrop-blur-xl rounded-2xl shadow-2xl",
    headerTitle: "text-[#f8fafc] font-semibold tracking-tight",
    headerSubtitle: "text-[#94a3b8]",
    formFieldLabel: "text-[#cbd5e1] text-sm",
    formFieldInput:
      "bg-[#080d1d] border border-white/10 text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#22d3ee]",
    formButtonPrimary:
      "bg-gradient-to-r from-[#2563eb] via-[#3b82f6] to-[#22d3ee] text-[#f8fafc] border-0 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all",
    footer: "hidden",
    footerAction: "hidden",
    dividerLine: "bg-white/10",
    dividerText: "text-[#94a3b8]",
    socialButtonsIconButton:
      "bg-white/5 border border-white/10 text-[#f8fafc] hover:bg-white/10",
    identityPreviewText: "text-[#f8fafc]",
    identityPreviewEditButton: "text-[#22d3ee]",
    userButtonPopoverCard:
      "bg-[#0d1429]/95 border border-white/10 backdrop-blur-xl text-[#f8fafc]",
    userButtonPopoverActionButton: "text-[#cbd5e1] hover:bg-white/5 hover:text-[#f8fafc]",
    userButtonPopoverActionButtonText: "text-[#cbd5e1]",
    userButtonPopoverFooter: "hidden",
  },
};
