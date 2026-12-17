'use client';

import { useEffect, useState } from 'react';

/**
 * "Cookie settings" link for the footer. It reopens Google's consent message (AdSense
 * Privacy & messaging, a Google-certified CMP). It only appears once that consent
 * tool has loaded on the page, so visitors never see a button that does nothing.
 */
export default function CookieSettingsButton({ className }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (window.googlefc?.showRevocationMessage) {
        setReady(true);
        clearInterval(timer);
      } else if (tries > 20) {
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, []);

  if (!ready) return null;

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        window.googlefc = window.googlefc || {};
        window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
        window.googlefc.callbackQueue.push(window.googlefc.showRevocationMessage);
      }}
    >
      Cookie settings
    </button>
  );
}
