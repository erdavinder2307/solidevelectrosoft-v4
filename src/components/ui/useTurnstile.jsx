import { useRef, useState } from 'react';
import TurnstileWidget from './TurnstileWidget';

/**
 * Usage in a form:
 *   const ts = useTurnstile();
 *   ...{ts.widget} above the submit button, disabled={isSubmitting || !ts.canSend},
 *   pass ts.token to emailService, and call ts.reset() after each send (tokens work once).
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
    reset: () => { setToken(null); resetRef.current(); },
    widget: (
      <>
        <TurnstileWidget onToken={setToken} onFail={setFailed} resetRef={resetRef} />
        {failed && (
          <p className="turnstile-note" style={{ fontSize: 13, color: '#b45309', margin: '4px 0 8px' }}>
            The security check could not load. Please reload the page, or email us at admin@solidevelectrosoft.com.
          </p>
        )}
      </>
    ),
  };
}
