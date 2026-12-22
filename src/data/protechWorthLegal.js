// Protech Worth (formerly Protech Wallet): privacy, terms and support text (SE-4182).
// Written from the app's real data list (Firestore collections, checked against the app code 19 Dec 2026).
// The app links here: /apps/protech-worth/{privacy,terms,support}. Keep the in-app
// notice (lib/features/auth/widgets/consent_notice.dart) and this text in step.

export const PROTECH_WORTH = {
  name: 'Protech Worth',
  formerly: 'Protech Wallet',
  company: 'Solidev Electrosoft Private Limited',
  email: 'admin@solidevelectrosoft.com',
  updated: '19 December 2026',
};

// Each page: title, intro, sections [{ heading, paragraphs?, bullets? }].
export const LEGAL_PAGES = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    seoTitle: 'Protech Worth Privacy Policy',
    description:
      'What the Protech Worth net-worth app stores, where it is kept, what is optional, and how to delete your account and data.',
    intro: [
      'Protech Worth is a personal net-worth tracker made by Solidev Electrosoft Private Limited ("we"). This policy explains, in plain language, what the app stores, why, and how you can delete it. It applies to the Protech Worth app for Android and iOS (formerly called Protech Wallet).',
    ],
    sections: [
      {
        heading: 'Summary',
        bullets: [
          'We store your email and the money and investment records you enter, so the app can show your balances and net worth.',
          'Your records are stored on Google Firebase under your account. Other users cannot read them.',
          'The app does not read your SMS or notifications. Anonymous usage data is off unless you say yes.',
          'No ads. We never sell your data or share it for advertising.',
          'You can delete your account and all your data from inside the app at any time.',
        ],
      },
      {
        heading: 'What we store',
        bullets: [
          'Account details: your email address and sign-in. Passwords are handled by Google Firebase Authentication; we never see them.',
          'Your records: the accounts you add (name, type, balance), transactions (amount, date, type, category, note), and your emergency reserve if you set one.',
          'Your investments: the holdings you add (name, type such as mutual fund, stock, gold or property, quantity, and the buy, sell and value entries you record).',
          'Imports: when you import a bank statement file (CSV or Excel), the file is read on your phone. The rows found, with all their columns, are saved so you can review them, and your column-mapping choices are saved as a template. The file itself is not uploaded.',
          'Agreement record: the version of the sign-up notice you accepted and when.',
        ],
      },
      {
        heading: 'Usage data (off unless you say yes)',
        paragraphs: [
          'The app asks once if you want to share anonymous usage data. If you say yes, Google Firebase Analytics records which features are used, for example that a transaction was added. It never includes amounts, names or notes, and no advertising ID. You can change your choice at any time in Settings.',
        ],
      },
      {
        heading: 'Mutual fund prices',
        paragraphs: [
          'Mutual fund prices come from the public daily file published by AMFI. So that we know which funds to price, the codes of funds added in the app go on a shared list that does not say who added them. Other investments are shown at cost or at the value you enter.',
        ],
      },
      {
        heading: 'Why we use it',
        bullets: [
          'To run the app: show your accounts, balances, investments and net worth, and keep them in sync across your devices.',
          'To keep your account secure and to answer you when you contact support.',
          'We do not use your data for advertising, and we do not sell it.',
        ],
      },
      {
        heading: 'Where it is stored and who processes it',
        paragraphs: [
          'Your data is stored with Google Firebase (Firebase Authentication and Cloud Firestore), which acts as our service provider. Google may process it on servers outside India. Our database rules let a signed-in user read and change only their own records.',
          'We do not share your data with anyone else, except where the law requires it.',
        ],
      },
      {
        heading: 'How long we keep it, and deleting it',
        paragraphs: [
          'We keep your data while you have an account. To delete everything, open the app and go to Settings › Delete account, then confirm your password. This deletes your accounts, transactions, investments, pending imports, import templates, profile and sign-in from our database straight away. It cannot be undone.',
          `If you cannot sign in, email us from the address you signed up with and ask us to delete your account. We will confirm when it is done.`,
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You can see your balances and investments in the app, turn usage data off, and delete your account. To get a copy of your data or correct an entry, email us. Under India\'s Digital Personal Data Protection Act, 2023 you may also ask us about how your data is processed and raise a complaint with us. If we do not resolve it, you may complain to the Data Protection Board of India.',
        ],
      },
      {
        heading: 'Security',
        paragraphs: [
          'Data is sent over encrypted connections and stored by Google Firebase. Access is limited by your sign-in and our database rules. No system is perfectly secure; please use a strong password that you do not use elsewhere.',
        ],
      },
      {
        heading: 'Children',
        paragraphs: ['Protech Worth is meant for adults (18 and over). We do not knowingly collect data from children.'],
      },
      {
        heading: 'Changes to this policy',
        paragraphs: [
          'If we change what we collect or how we use it, we will update this page and the "Last updated" date at the top. For important changes, the app will ask you to agree again.',
        ],
      },
      {
        heading: 'Contact and grievance officer',
        paragraphs: [
          'Grievance Officer, Solidev Electrosoft Private Limited. Email: admin@solidevelectrosoft.com. We aim to reply within 2 working days.',
        ],
      },
    ],
  },

  terms: {
    slug: 'terms',
    title: 'Terms of Use',
    seoTitle: 'Protech Worth Terms of Use',
    description: 'The terms for using the Protech Worth personal net-worth tracking app.',
    intro: [
      'These terms apply when you use the Protech Worth app (formerly Protech Wallet), made by Solidev Electrosoft Private Limited ("we"). By creating an account you agree to them and to our Privacy Policy.',
    ],
    sections: [
      {
        heading: 'What the app is',
        paragraphs: [
          'Protech Worth is a personal tool for recording your accounts, transactions and net worth. It is not a bank, a payment service, or a financial, tax or investment adviser, and nothing in it is financial advice.',
        ],
      },
      {
        heading: 'Your account',
        bullets: [
          'You must be 18 or older and give a real email address.',
          'Keep your password safe. You are responsible for what happens under your account.',
          'Use the app only for your own records and only within the law.',
        ],
      },
      {
        heading: 'Your data',
        paragraphs: [
          'Your records belong to you. You give us permission to store and process them only to run the app for you, as described in the Privacy Policy. You can delete your account and data at any time from Settings › Delete account.',
        ],
      },
      {
        heading: 'Accuracy',
        paragraphs: [
          'Balances and net worth are calculated from what you enter, import or accept, and from public prices that may be delayed. Entries read from an imported statement can be wrong; check them before you accept them. Do not rely on the app as your only record for tax, legal or banking purposes.',
        ],
      },
      {
        heading: 'Availability and changes',
        paragraphs: [
          'We work to keep the app running but cannot promise it will always be available or error-free. We may change, add or remove features. If we stop offering the app, we will give notice in the app where we can.',
        ],
      },
      {
        heading: 'Limits of our responsibility',
        paragraphs: [
          'The app is provided "as is". To the extent the law allows, we are not liable for indirect losses, or for decisions you make based on figures shown in the app. Nothing in these terms limits rights you have under consumer law that cannot be limited.',
        ],
      },
      {
        heading: 'Ending use',
        paragraphs: [
          'You can stop using the app and delete your account at any time. We may suspend an account that is used to break the law or to attack the service.',
        ],
      },
      {
        heading: 'Law',
        paragraphs: ['These terms are governed by the laws of India, and disputes go to the courts of India.'],
      },
      {
        heading: 'Contact',
        paragraphs: ['Questions about these terms: admin@solidevelectrosoft.com.'],
      },
    ],
  },

  support: {
    slug: 'support',
    title: 'Support',
    seoTitle: 'Protech Worth Support',
    description: 'Help with the Protech Worth app: contact, password reset, and how to delete your account and data.',
    intro: [
      'Need help with Protech Worth (formerly Protech Wallet)? Email admin@solidevelectrosoft.com with your question and, if you can, a screenshot. Please never send your password or one-time passwords (OTPs). We aim to reply within 2 working days.',
    ],
    sections: [
      {
        heading: 'I forgot my password',
        paragraphs: [
          'On the sign-in screen tap "Forgot password?", enter your email, and open the reset link we send. Check your spam folder if it does not arrive within a few minutes.',
        ],
      },
      {
        heading: 'Delete your account and data',
        paragraphs: [
          'In the app: Settings › Delete account, confirm your password, then tap "Delete forever". Your accounts, transactions, investments, pending imports, import templates, profile and sign-in are deleted straight away. This cannot be undone.',
          'If you cannot sign in: email admin@solidevelectrosoft.com from the address you signed up with and ask us to delete your account. We will confirm by email when it is done.',
        ],
      },
      {
        heading: 'Turning off usage data',
        paragraphs: ['Open Settings and switch off "Share anonymous usage data".'],
      },
      {
        heading: 'A balance looks wrong',
        paragraphs: [
          'Email us with the account type and what you expected to see (no account numbers needed), and we will help you correct it. This version of the app cannot edit or delete a saved transaction yet.',
        ],
      },
    ],
  },
};
