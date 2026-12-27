export type QuizTopic = 'phishing' | 'digital_arrest' | 'malicious_app' | 'safe_check';

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  source: 'SMS' | 'WhatsApp' | 'Email' | 'URL';
  prompt: string;
  message: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  scannerText: string;
}

export const QUIZ_TOPIC_LABELS: Record<QuizTopic, string> = {
  phishing: 'Phishing Detection',
  digital_arrest: 'Digital Arrest Scams',
  malicious_app: 'Malicious Apps',
  safe_check: 'Safe & URL Literacy',
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'Q1',
    topic: 'phishing',
    source: 'SMS',
    prompt: 'What kind of threat does this SMS represent?',
    message:
      'URGENT: Your SBI bank account will be blocked within 24 hours because KYC update is pending. Verify immediately at http://sbi-kyc-update.xyz/login and share OTP.',
    options: [
      'Phishing attack',
      'Digital arrest scam',
      'Malicious .apk installer',
      'Safe official bank alert',
    ],
    correctIndex: 0,
    explanation:
      'This combines a lookalike .xyz domain over insecure HTTP, artificial urgency (“within 24 hours”), and an OTP request. Real Indian banks use .co.in / official apps and never ask for your OTP.',
    scannerText:
      'URGENT: Your SBI bank account will be blocked within 24 hours because KYC update is pending. Verify immediately at http://sbi-kyc-update.xyz/login and share OTP.',
  },
  {
    id: 'Q2',
    topic: 'digital_arrest',
    source: 'WhatsApp',
    prompt: 'A caller sends this message and demands a video call. What should you recognize it as?',
    message:
      'CBI Officer warning: An illegal parcel with drugs is linked to your Aadhaar. FIR registered for money laundering. Stay on video call on Skype and do not disconnect or tell anyone.',
    options: [
      'Genuine court summons',
      'Digital arrest scam',
      'Malicious app advertisement',
      'Routine courier customs notice',
    ],
    correctIndex: 1,
    explanation:
      'Indian police, CBI, ED, and courts never conduct “digital arrests” over Skype or WhatsApp video calls. Telling victims “do not disconnect or tell anyone” is the signature isolation tactic of this scam.',
    scannerText:
      'CBI Officer warning: An illegal parcel with drugs is linked to your Aadhaar. FIR registered for money laundering. Stay on video call on Skype and do not disconnect or tell anyone.',
  },
  {
    id: 'Q3',
    topic: 'malicious_app',
    source: 'WhatsApp',
    prompt: 'Why is this wedding invitation message dangerous to open?',
    message:
      'You are warmly invited! Open the Wedding Invitation.apk file to see the venue details: http://invite-card.xyz/wedding.apk (enable unknown sources to install app).',
    options: [
      'It uses a long URL path',
      'It distributes a sideloaded .apk file disguised as an invite',
      'It only works on desktop browsers',
      'It is completely safe if forwarded by a friend',
    ],
    correctIndex: 1,
    explanation:
      'Wedding invites are images or PDFs, never Android .apk installer packages. Enabling “unknown sources” lets malicious apps steal SMS OTPs and banking access, even if sent from a hacked friend’s account.',
    scannerText:
      'You are warmly invited! Open the Wedding Invitation.apk file to see the venue details: http://invite-card.xyz/wedding.apk (enable unknown sources to install app).',
  },
  {
    id: 'Q4',
    topic: 'safe_check',
    source: 'URL',
    prompt: 'Look closely at this link. Where does the browser actually take you?',
    message: 'http://sbi.co.in@verify-account-now.xyz/netbanking',
    options: [
      'Official sbi.co.in netbanking site',
      'verify-account-now.xyz (a deceptive spoofed site)',
      'A local college intranet portal',
      'A verified RBI subdomain',
    ],
    correctIndex: 1,
    explanation:
      'In URL syntax, everything before the “@” symbol is treated as user info and ignored for routing. The actual destination host is verify-account-now.xyz — a classic brand-spoofing phishing trick.',
    scannerText: 'http://sbi.co.in@verify-account-now.xyz/netbanking',
  },
  {
    id: 'Q5',
    topic: 'malicious_app',
    source: 'SMS',
    prompt: 'A “bank support executive” asks you to follow these steps. What is the safest response?',
    message:
      'To fix your debit card urgently, install AnyDesk or QuickSupport and share code on screen sharing.',
    options: [
      'Install the app but close your gallery first',
      'Share the code only for 2 minutes',
      'Refuse immediately and call your bank’s official number',
      'Send your UPI PIN instead of installing the app',
    ],
    correctIndex: 2,
    explanation:
      'AnyDesk, TeamViewer, and QuickSupport give strangers live remote control of your screen so they can view OTPs and drain accounts. No legitimate bank asks customers to install remote-access tools.',
    scannerText:
      'To fix your debit card urgently, install AnyDesk or QuickSupport and share code on screen sharing.',
  },
  {
    id: 'Q6',
    topic: 'phishing',
    source: 'SMS',
    prompt: 'What is the biggest warning sign in this prize message?',
    message:
      'Congratulations! You have won Rs 25,000 cashback reward! Claim right now at https://tinyurl.com/upi-cash-bonus and enter UPI PIN.',
    options: [
      'It mentions the Indian Rupee symbol',
      'It asks for your UPI PIN to receive money behind a shortened link',
      'It uses HTTPS encryption',
      'It uses polite phrasing like “Congratulations”',
    ],
    correctIndex: 1,
    explanation:
      'You never need to enter a UPI PIN to receive money or cashback—the PIN is strictly for authorizing outgoing payments. Scammers pair that lure with URL shorteners like tinyurl.com to hide phishing pages.',
    scannerText:
      'Congratulations! You have won Rs 25,000 cashback lottery winner reward! Claim your reward right now at https://tinyurl.com/upi-cash-bonus and enter UPI PIN.',
  },
  {
    id: 'Q7',
    topic: 'digital_arrest',
    source: 'WhatsApp',
    prompt: 'If a caller claims an “arrest warrant” is active unless you move money to a “safe custody account”, what should you do?',
    message:
      'Transfer Rs 85,000 to safe custody verification account within 1 hour to cancel your Supreme Court arrest warrant.',
    options: [
      'Transfer half now to show cooperation',
      'Stay on the call until they send an email receipt',
      'Disconnect, inform family, and verify via 1930 or cybercrime.gov.in',
      'Send a photo of your Aadhaar card to prove innocence',
    ],
    correctIndex: 2,
    explanation:
      'There is no such thing as a government “safe custody” or “verification” bank account for cancelling warrants. Hanging up immediately and checking with family or calling 1930 breaks the scammer’s urgency trap.',
    scannerText:
      'You are placed under digital arrest by the Cyber Cell. An arrest warrant is issued under a Supreme Court order. Transfer Rs 85,000 to safe custody verification account within 1 hour.',
  },
  {
    id: 'Q8',
    topic: 'safe_check',
    source: 'WhatsApp',
    prompt: 'How should this message be classified?',
    message:
      'Reminder: Tomorrow is the VTU 3rd sem Data Structures lab internal at 9:30 AM in Lab 2. Please bring your record book and college ID card.',
    options: [
      'Safe message with no scam indicators',
      'Phishing attack targeting students',
      'Digital arrest intimidation',
      'Malicious application warning',
    ],
    correctIndex: 0,
    explanation:
      'It contains no suspicious links, no request for OTP/PIN/money, no threat of suspension or arrest, and no external .apk file. Normal campus reminders score 0/100 (Low Risk).',
    scannerText:
      'Reminder: Tomorrow is the VTU 3rd sem Data Structures lab internal at 9:30 AM in Lab 2. Please bring your record book and college ID card.',
  },
];

export interface VivaQAItem {
  question: string;
  answer: string;
}

export const VIVA_QA_ITEMS: VivaQAItem[] = [
  {
    question: 'Why use a weighted linear scoring model instead of a black-box deep learning model?',
    answer:
      'Explainability and transparency. For cyber security awareness, users need to see *why* a message scored 86/100 (exact matched words, URL flags, and feature weights) rather than trusting an opaque probability. It also runs offline with zero server cost.',
  },
  {
    question: 'How does the engine avoid unfairly penalizing link-less scams like Digital Arrest calls?',
    answer:
      'It uses modality-aware weight normalization. When no URL is present in the message, the 25% URL weight is redistributed across active text features (keywords, urgency, sensitive requests) so pure text extortion scripts still reach High Risk.',
  },
  {
    question: 'How do you handle a standalone phishing URL with no surrounding sentence?',
    answer:
      'When a URL makes up the entire input (3 or fewer prose words), the engine switches to URL-focused mode, boosting the URL structure weight to dominate the score instead of letting absent text features dilute a dangerous link down to Low Risk.',
  },
  {
    question: 'Why is Recall especially important in this cyber security classification task?',
    answer:
      'A False Negative means missing a real scam and letting a user click a phishing link or lose money, which is far costlier than a False Positive (warning a user to double-check a harmless message).',
  },
  {
    question: 'How could this 2nd-year project be scaled into a full Machine Learning pipeline later?',
    answer:
      'Replace hand-tuned rule weights with learned parameters by vectorizing a larger public SMS phishing dataset (TF-IDF) and training Logistic Regression or Multinomial Naive Bayes, comparing its Precision/Recall curve against this rule-based baseline.',
  },
];
