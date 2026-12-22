import { environment } from '../config/environment';

const SENT_MESSAGE = 'Thank you for your message! We will get back to you within 24 hours.';

// Sends the website's forms through the Solidev email API. The API owns the recipients and
// templates and sends the submitter's confirmation itself; this client only picks a use case
// and passes the field values. Never throws: failures come back as { success: false }.
class EmailService {
  // turnstileToken: one-time Cloudflare Turnstile token from the form's widget (see components/ui/TurnstileWidget.jsx).
  async send(useCase, fields, sendConfirmation, turnstileToken) {
    try {
      const response = await fetch(environment.emailApi.sendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useCase, fields, sendConfirmation, turnstileToken: turnstileToken || undefined }),
      });
      if (!response.ok) {
        console.error('Email API: send failed with status', response.status);
        return { success: false, securityCheckFailed: response.status === 403 };
      }
      return { success: true, message: SENT_MESSAGE };
    } catch (error) {
      console.error('Email API: request failed', error);
      return { success: false };
    }
  }

  sendContactFormEmail({ name, email, phone, subject, projectType, budget, message, turnstileToken }) {
    return this.send(
      'website-contact',
      {
        name,
        email,
        phone: phone || undefined,
        subject: subject || undefined,
        projectType: projectType || undefined,
        budget: budget || undefined,
        message,
      },
      true,
      turnstileToken
    );
  }

  sendCallbackRequest({ name, phone, message, turnstileToken }) {
    return this.send('website-callback', { name, phone, message: message || undefined }, false, turnstileToken);
  }
}

const emailService = new EmailService();
export default emailService;
