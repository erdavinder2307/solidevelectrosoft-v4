import { useRef, useState } from 'react';
import TurnstileWidget from './TurnstileWidget';

const CONTACT_EMAIL = 'admin@solidevelectrosoft.com';

/**
 * Usage in a form:
 *   const ts = useTurnstile();
 *   ...{ts.widget} above the submit button, disabled={isSubmitting || !ts.canSend},
 *   pass ts.token to emailService, and call ts.reset() after each send (tokens work once).
 *   When a send fails, show ts.failureMessage(result, '<the form's own message>').
 * The widget loads Cloudflare's script when it is mounted, so render it only while the form is visible.
 */
export function useTurnstile() {
  const [token, setToken] = useState(null);
  const [failed, setFailed] = useState(false);
  const resetRef = useRef(() => {});
  return {
    token,
    failed,
    // Send waits for a token, unless the widget can't load (the API decides then).
    canSend: Boolean(token) || failed,
    // The API answers 403 when it does not accept the security check.
    failureMessage: (result, fallback) => {
      if (!result?.securityCheckFailed) return fallback;
      return failed
        ? `We couldn't send your message because the security check did not load. Please email us at ${CONTACT_EMAIL}.`
        : `The security check did not pass. Please do it again and press send, or email us at ${CONTACT_EMAIL}.`;
    },
    reset: () => { setToken(null); resetRef.current(); },
    widget: (
      <>
        <TurnstileWidget onToken={setToken} onFail={setFailed} resetRef={resetRef} />
        {failed && (
          <p role="alert" className="turnstile-note" style={{ fontSize: 13, color: '#b45309', margin: '4px 0 8px' }}>
            The security check could not load. Please reload the page, or email us at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>{CONTACT_EMAIL}</a>.
          </p>
        )}
      </>
    ),
  };
}
