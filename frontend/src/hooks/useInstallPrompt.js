import { useCallback, useEffect, useState } from "react";

/**
 * Supports native HTML `<install>` element detection plus `beforeinstallprompt` fallback.
 */
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [supportsNativeInstall, setSupportsNativeInstall] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    setSupportsNativeInstall("HTMLInstallElement" in window);

    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator?.standalone === true;
    if (standalone) setIsInstalled(true);

    const onBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: "unavailable" };
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result?.outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    return result;
  }, [deferredPrompt]);

  return {
    canPrompt: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    supportsNativeInstall,
    promptInstall,
  };
}

export default useInstallPrompt;
