import { useEffect, useRef } from 'react';
import { environment } from '../../config/environment';

// Cloudflare Turnstile widget (bot check for the public forms). The site key is public; the secret lives only on
// the email API, which checks the one-time token with Cloudflare.
// Docs: https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
      s.onerror = () => {
        scriptPromise = null; // allow a retry next time a form opens
        reject(new Error('turnstile script failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

function TurnstileWidget({ onToken, onFail, resetRef }) {
  const boxRef = useRef(null);
  // Keep the latest callbacks without re-rendering the widget.
  const cb = useRef({ onToken, onFail });
  cb.current = { onToken, onFail };

  useEffect(() => {
    let widgetId = null;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !boxRef.current) return;
        widgetId = api.render(boxRef.current, {
          sitekey: environment.turnstileSiteKey,
          callback: (t) => { cb.current.onFail(false); cb.current.onToken(t); },
          'expired-callback': () => cb.current.onToken(null),
          'error-callback': () => { cb.current.onToken(null); cb.current.onFail(true); },
        });
        resetRef.current = () => window.turnstile && window.turnstile.reset(widgetId);
      })
      .catch(() => { if (!cancelled) cb.current.onFail(true); });
    return () => {
      cancelled = true;
      resetRef.current = () => {};
      if (widgetId !== null && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [resetRef]);

  return <div ref={boxRef} className="turnstile-box" style={{ minHeight: 65, margin: '8px 0' }} />;
}

export default TurnstileWidget;
