import React from 'react';
import { Link } from 'react-router-dom';
import { ModernHeader, ModernFooter } from '../components/layout';
import { PreLoader, BackToTop, MouseCursor, FloatingMenu } from '../components/ui';
import Breadcrumb from '../components/sections/Breadcrumb';
import pageBackground from '../assets/img/bg/newbgimage/qn.webp';
import { useSEO } from '../hooks/useSEO';
import { pageSEO } from '../utils/seo';
import { getCommonSchemas, generateBreadcrumbSchema } from '../utils/structuredData';

const SITE = 'https://www.solidevelectrosoft.com';
const SUPPORT_EMAIL = 'admin@solidevelectrosoft.com';

// The site's default body grey is 3.6:1 on white; long legal text needs at least 4.5:1.
const READABLE_TEXT = { '--tp-text-body': '#6b6b6b', color: 'var(--tp-text-body)' };

// Store listings link here (App Store "Support URL" and "Privacy Policy URL"), so keep both paths stable.
const DecideMatePage = ({ seo, title, path, children }) => {
  useSEO({
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    canonical: seo.canonical,
    ogType: seo.ogType,
    schemas: [
      ...getCommonSchemas(),
      generateBreadcrumbSchema([
        { name: 'Home', url: `${SITE}/` },
        { name: 'DecideMate Pro', url: `${SITE}/product/decidemate-pro` },
        { name: title, url: `${SITE}${path}` },
      ]),
    ],
  });

  return (
    <div className="App">
      <PreLoader />
      <BackToTop />
      <MouseCursor />
      <ModernHeader />

      <Breadcrumb title={title} backgroundImage={pageBackground} headingTag="h1" />

      <main style={READABLE_TEXT}>
        <div className="pt-140 pb-140">
          <div className="container">
            <div className="row">
              <div className="col-lg-9">{children}</div>
            </div>
          </div>
        </div>
      </main>

      <ModernFooter />
      <FloatingMenu />
    </div>
  );
};

const MailLink = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;

export const DecideMateSupport = () => (
  <DecideMatePage seo={pageSEO.decidemateSupport} title="DecideMate Pro Support" path="/decidemate/support">
    <h2>Help with DecideMate Pro</h2>
    <p>
      Email us at <MailLink /> with &quot;DecideMate&quot; in the subject. We reply within one working day
      (Monday to Friday, India time).
    </p>
    <p>To help us answer quickly, please include:</p>
    <ul>
      <li>your phone model and its iOS or Android version;</li>
      <li>the app version (shown on DecideMate Pro&apos;s page in your app store);</li>
      <li>what you did, what you expected and what happened instead (a screenshot helps).</li>
    </ul>

    <h3 className="mt-50">Common questions</h3>
    <h4>Do I need an account?</h4>
    <p>
      You sign in with your email address, Google or Apple. Your decisions and their results are kept on your
      phone; your account only holds your profile.
    </p>
    <h4>How do I delete my account?</h4>
    <p>
      Open Profile and tap Delete account. This removes your sign-in, your profile and your profile photo from our
      servers. Decisions stored on your phone are removed when you uninstall the app. If you cannot sign in any
      more, email us from the address you used and we will delete the account for you.
    </p>
    <h4>I changed phones and my decisions are gone.</h4>
    <p>
      Decisions are stored only on the phone where you made them, so they do not move to a new phone with your
      account.
    </p>

    <p className="mt-50">
      Read the <Link to="/decidemate/privacy">DecideMate Pro privacy policy</Link>.
    </p>
  </DecideMatePage>
);

export const DecideMatePrivacy = () => (
  <DecideMatePage seo={pageSEO.decidematePrivacy} title="DecideMate Pro Privacy Policy" path="/decidemate/privacy">
    <p><em>Effective 15 October 2026, updated 22 December 2026. Applies to the DecideMate Pro app for iPhone and Android.</em></p>
    <p>
      DecideMate Pro is made by Solidev Electrosoft Private Limited, India (&quot;we&quot;). This policy explains
      what the app collects, why, and how you can remove it.
    </p>

    <h3 className="mt-40">What we collect</h3>
    <ul>
      <li>
        <strong>Your account.</strong> When you sign in with an email address and password, Google or Apple, we
        receive your email address and, if the sign-in service shares it, your name. Apple may give us a private
        relay email address instead of your real one.
      </li>
      <li>
        <strong>Your profile.</strong> We store your email address, display name, the sign-in method you used, when
        you created the account and last signed in, whether you finished the introduction screens, and your app
        settings.
      </li>
      <li>
        <strong>Your profile photo, if you add one.</strong> The app asks for access to your photos or camera only
        when you choose a photo, and uploads only the photo you pick. We store the photo and its link with your
        profile.
      </li>
    </ul>

    <h3 className="mt-40">What stays on your phone</h3>
    <p>
      The decisions you create, their choices and their results are stored only on your phone. We do not keep a copy.
      In versions with AI help, some of this text is sent to answer a request, as described below.
    </p>

    <h3 className="mt-40">AI help</h3>
    <p>
      Newer versions of the app can use AI to fill in the options for a decision and to estimate what people usually
      pick. Phones that support it can fill in the options on the phone itself. Otherwise the app sends our server
      only what the request needs:
    </p>
    <ul>
      <li>
        <strong>When AI fills in the options:</strong> the line you typed, the titles of up to 10 recent decisions,
        the time of day, whether it is a weekday or weekend, and your country setting.
      </li>
      <li>
        <strong>When you open a decision with two or more options:</strong> its title and options are sent
        automatically to estimate what people usually pick, unless the app already has an estimate for it. This
        includes decisions you typed yourself. The estimate always comes from our server.
      </li>
    </ul>
    <p>
      Our server passes this text to our AI provider, Anthropic, to get the answer. We do not store the text or use it
      for advertising. We keep only the date and the number of AI requests for each account, to apply a daily
      limit. If you are not signed in, the app creates a guest account for this. It has no name or email address.
    </p>

    <h3 className="mt-40">Calendar cards (iPhone, optional)</h3>
    <p>
      Calendar cards are off until you turn them on. The app then reads the titles and start times of your upcoming
      events, on your phone, to suggest decisions such as a gift or what to wear. An event title is sent for AI help
      only if you tap its card. If you save that decision, its title is stored on your phone like any other decision.
      You can turn the cards off in Profile, or remove calendar access in the iPhone settings.
    </p>

    <h3 className="mt-40">What we do not do</h3>
    <ul>
      <li>The app currently has no advertising, no analytics and no tracking across other apps or websites.</li>
      <li>We do not sell your data or share it with advertisers.</li>
      <li>We use your email address only for signing in and to answer you when you contact us.</li>
    </ul>

    <h3 className="mt-40">Who processes it</h3>
    <p>
      Sign-in, the profile and the profile photo are handled by Google Firebase (Authentication, Cloud Firestore and
      Cloud Storage) on our behalf. AI requests go through Google Firebase (Cloud Functions) to
      Anthropic. To block misuse, Firebase App Check asks Apple (App Attest or DeviceCheck) or Google (Play Integrity)
      to confirm that a request comes from the real app on a real device. If you sign in with Google or Apple,
      their own privacy policies also apply to that sign-in.
    </p>

    <h3 className="mt-40">How long we keep it and how to delete it</h3>
    <p>
      We keep your account until you delete it. In the app, open Profile and tap Delete account: your sign-in, your
      profile and your profile photo are deleted straight away. The AI request count (a date and a number)
      stays until you ask us to remove it. Guests do not have
      this button. The first time you sign in with Google or Apple, your guest account becomes that account, and you can
      then delete it the same way. A guest account has no name or email address, so we cannot find it from an email.
      Uninstalling the app removes the decisions stored on your phone. You can also email <MailLink /> to ask for a copy of your data, a correction or deletion; we reply
      within one working day.
    </p>

    <h3 className="mt-40">Children</h3>
    <p>DecideMate Pro is not meant for children under 13, and we do not knowingly collect their data.</p>

    <h3 className="mt-40">Changes</h3>
    <p>
      If a new version of the app collects something new, we update this page and its date before that version is
      released.
    </p>

    <h3 className="mt-40">Contact</h3>
    <p>
      Questions about this policy: <MailLink />. See also <Link to="/decidemate/support">DecideMate Pro support</Link>.
    </p>
  </DecideMatePage>
);
