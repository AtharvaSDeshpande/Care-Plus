import { useEffect, useState, useCallback } from 'react';

const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia('(display-mode: standalone)').matches;
  // iOS Safari exposes navigator.standalone
  const iosStandalone = window.navigator.standalone === true;
  return mq || iosStandalone;
};

const isIos = () => {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
};

export const useInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [supportsIosFlow, setSupportsIosFlow] = useState(false);
  const [outcome, setOutcome] = useState(null);

  useEffect(() => {
    const ios = isIos();
    const standalone = isStandalone();
    setInstalled(standalone);
    setSupportsIosFlow(ios && !standalone);

    const onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setOutcome('accepted');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const prompt = useCallback(async () => {
    if (!deferredPrompt) return null;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setOutcome(choice?.outcome || null);
    setDeferredPrompt(null);
    return choice?.outcome || null;
  }, [deferredPrompt]);

  return {
    canInstall: Boolean(deferredPrompt) && !installed,
    installed,
    iosInstructionsAvailable: supportsIosFlow,
    outcome,
    prompt,
  };
};
