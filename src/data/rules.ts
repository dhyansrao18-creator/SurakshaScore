export type ThreatCategory = 'phishing' | 'digital_arrest' | 'malicious_app';

export type FeatureKey = 'keywords' | 'urls' | 'urgency' | 'sensitive' | 'formatting';

export interface FeatureWeights {
  keywords: number;
  urls: number;
  urgency: number;
  sensitive: number;
  formatting: number;
}

export const DEFAULT_WEIGHTS: FeatureWeights = {
  keywords: 30,
  urls: 25,
  urgency: 18,
  sensitive: 17,
  formatting: 10,
};

export interface FeatureMeta {
  key: FeatureKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const FEATURE_METADATA: FeatureMeta[] = [
  {
    key: 'keywords',
    label: 'High-Risk Keywords',
    shortLabel: 'Keywords',
    description: 'Weighted matches across phishing, digital arrest, and malicious app vocabulary.',
  },
  {
    key: 'urls',
    label: 'Deceptive URL Patterns',
    shortLabel: 'URL Patterns',
    description: 'Checks insecure HTTP, IP addresses, suspicious TLDs, shorteners, and brand lookalikes.',
  },
  {
    key: 'urgency',
    label: 'Urgency & Fear Cues',
    shortLabel: 'Urgency & Fear',
    description: 'Detects pressure tactics like deadlines, account suspension threats, or arrest warnings.',
  },
  {
    key: 'sensitive',
    label: 'Credential & Payment Requests',
    shortLabel: 'Sensitive Data',
    description: 'Flags requests for OTP, PIN, CVV, KYC details, Aadhaar, PAN, UPI, or money transfers.',
  },
  {
    key: 'formatting',
    label: 'App & Formatting Signals',
    shortLabel: 'App & Format',
    description: 'Spotted .apk sideloads, remote-access apps, excessive caps, or exclamation bursts.',
  },
];

export interface WeightedPhrase {
  phrase: string;
  weight: number;
  category: ThreatCategory;
  reason: string;
}

export const KEYWORD_RULES: WeightedPhrase[] = [
  // Phishing keywords
  { phrase: 'kyc update', weight: 28, category: 'phishing', reason: 'Common bank KYC phishing lure' },
  { phrase: 'update your kyc', weight: 32, category: 'phishing', reason: 'Direct prompt to submit fake KYC' },
  { phrase: 'account suspended', weight: 32, category: 'phishing', reason: 'Account suspension scare tactic' },
  { phrase: 'account will be blocked', weight: 34, category: 'phishing', reason: 'Threat of account freeze' },
  { phrase: 'account blocked', weight: 30, category: 'phishing', reason: 'Account blockage phishing trigger' },
  { phrase: 'verify your account', weight: 28, category: 'phishing', reason: 'Credential harvesting prompt' },
  { phrase: 'verify immediately', weight: 30, category: 'phishing', reason: 'Urgent verification request' },
  { phrase: 'electricity bill', weight: 24, category: 'phishing', reason: 'Common utility disconnection scam' },
  { phrase: 'power will be disconnected', weight: 34, category: 'phishing', reason: 'Electricity cutoff scam pattern' },
  { phrase: 'lottery winner', weight: 35, category: 'phishing', reason: 'Advance-fee lottery lure' },
  { phrase: 'you have won', weight: 28, category: 'phishing', reason: 'Unsolicited prize bait' },
  { phrase: 'claim your reward', weight: 26, category: 'phishing', reason: 'Reward phishing lure' },
  { phrase: 'claim refund', weight: 24, category: 'phishing', reason: 'Fake refund phishing bait' },
  { phrase: 'pan card update', weight: 30, category: 'phishing', reason: 'PAN-linking phishing lure' },
  { phrase: 'sim card blocked', weight: 32, category: 'phishing', reason: 'Fake SIM deactivation warning' },
  { phrase: 'card expired', weight: 26, category: 'phishing', reason: 'Fake debit/credit card alert' },
  { phrase: 'login here', weight: 20, category: 'phishing', reason: 'Redirects user to enter credentials' },
  { phrase: 'cashback', weight: 16, category: 'phishing', reason: 'Frequently abused in UPI phishing' },
  { phrase: 'free gift', weight: 18, category: 'phishing', reason: 'Low-friction social engineering lure' },
  { phrase: 'kyc', weight: 18, category: 'phishing', reason: 'High-frequency phishing keyword in India' },
  { phrase: 'bank account', weight: 14, category: 'phishing', reason: 'References personal banking access' },

  // Digital Arrest keywords
  { phrase: 'digital arrest', weight: 50, category: 'digital_arrest', reason: 'Explicit digital arrest scam term — police never arrest online' },
  { phrase: 'arrest warrant', weight: 46, category: 'digital_arrest', reason: 'Fake legal warrant intimidation tactic' },
  { phrase: 'money laundering', weight: 42, category: 'digital_arrest', reason: 'Used in fake CBI/ED accusation calls' },
  { phrase: 'stay on video call', weight: 46, category: 'digital_arrest', reason: 'Signature isolation tactic of digital arrest scams' },
  { phrase: 'do not disconnect', weight: 38, category: 'digital_arrest', reason: 'Prevents victim from verifying with family or police' },
  { phrase: 'do not tell anyone', weight: 36, category: 'digital_arrest', reason: 'Secrecy instruction used by scammers' },
  { phrase: 'illegal parcel', weight: 42, category: 'digital_arrest', reason: 'Fake customs/FedEx contraband pretext' },
  { phrase: 'drugs found in parcel', weight: 45, category: 'digital_arrest', reason: 'Classic courier-to-police impersonation script' },
  { phrase: 'aadhaar linked to crime', weight: 45, category: 'digital_arrest', reason: 'Fabricated identity-crime claim' },
  { phrase: 'supreme court order', weight: 36, category: 'digital_arrest', reason: 'Impersonation of judicial authority' },
  { phrase: 'cyber cell', weight: 22, category: 'digital_arrest', reason: 'Often impersonated in fake legal threats' },
  { phrase: 'narcotics bureau', weight: 40, category: 'digital_arrest', reason: 'Impersonation of NCB in digital arrest calls' },
  { phrase: 'cbi officer', weight: 42, category: 'digital_arrest', reason: 'Impersonation of CBI investigating officer' },
  { phrase: 'enforcement directorate', weight: 36, category: 'digital_arrest', reason: 'Commonly impersonated agency in extortion calls' },
  { phrase: 'trai', weight: 26, category: 'digital_arrest', reason: 'Frequently abused in fake SIM-blocking threats' },
  { phrase: 'customs office', weight: 30, category: 'digital_arrest', reason: 'Fake customs seizure pretext' },
  { phrase: 'skype', weight: 22, category: 'digital_arrest', reason: 'Often used to host fake video interrogations' },
  { phrase: 'fir registered', weight: 38, category: 'digital_arrest', reason: 'Fear tactic claiming a criminal case is open' },
  { phrase: 'verification account', weight: 38, category: 'digital_arrest', reason: 'Used to trick victims into transferring savings to scammers' },
  { phrase: 'safe custody account', weight: 44, category: 'digital_arrest', reason: 'Fake government account used in digital arrest extortion' },
  { phrase: 'police verification', weight: 24, category: 'digital_arrest', reason: 'Authority pretext requiring caution' },
  { phrase: 'fedex', weight: 20, category: 'digital_arrest', reason: 'Frequently named in fake parcel seizure scams' },
  { phrase: 'clearance fee', weight: 30, category: 'digital_arrest', reason: 'Extortion payment demand' },
  { phrase: 'legal action', weight: 24, category: 'digital_arrest', reason: 'Threat of prosecution to force quick action' },
  { phrase: 'frozen', weight: 20, category: 'digital_arrest', reason: 'Threat that accounts or SIMs are frozen' },

  // Malicious App keywords
  { phrase: 'install apk', weight: 45, category: 'malicious_app', reason: 'Direct prompt to sideload an unverified Android package' },
  { phrase: 'download apk', weight: 45, category: 'malicious_app', reason: 'Bypasses Play Store security checks' },
  { phrase: '.apk', weight: 44, category: 'malicious_app', reason: 'Android installer file often used to spread banking trojans' },
  { phrase: 'anydesk', weight: 42, category: 'malicious_app', reason: 'Remote-access app abused to take over phones' },
  { phrase: 'teamviewer', weight: 36, category: 'malicious_app', reason: 'Remote-access tool commonly requested by scammers' },
  { phrase: 'quicksupport', weight: 42, category: 'malicious_app', reason: 'Screen-sharing tool abused to steal OTPs and banking access' },
  { phrase: 'rustdesk', weight: 38, category: 'malicious_app', reason: 'Remote-control app misused in support scams' },
  { phrase: 'screen sharing', weight: 30, category: 'malicious_app', reason: 'Allows attackers to view OTPs and bank passwords' },
  { phrase: 'grant all permissions', weight: 36, category: 'malicious_app', reason: 'Indicator of spyware or SMS-stealing malware' },
  { phrase: 'allow sms permission', weight: 38, category: 'malicious_app', reason: 'Lets malicious apps silently read banking OTPs' },
  { phrase: 'unknown sources', weight: 34, category: 'malicious_app', reason: 'Asks user to disable Android sideloading protection' },
  { phrase: 'instant loan app', weight: 34, category: 'malicious_app', reason: 'Common vector for predatory or malicious loan apps' },
  { phrase: 'no cibil', weight: 30, category: 'malicious_app', reason: 'Predatory instant loan app bait' },
  { phrase: 'wedding invitation', weight: 28, category: 'malicious_app', reason: 'Popular Indian disguise for malicious .apk files' },
  { phrase: 'e-challan app', weight: 34, category: 'malicious_app', reason: 'Fake traffic fine .apk distribution lure' },
  { phrase: 'mod apk', weight: 38, category: 'malicious_app', reason: 'Cracked app packages frequently bundle spyware' },
  { phrase: 'free premium', weight: 26, category: 'malicious_app', reason: 'Cracked/trojanized app download lure' },
  { phrase: 'accessibility permission', weight: 40, category: 'malicious_app', reason: 'Used by Android malware to control the screen' },
  { phrase: 'play protect', weight: 26, category: 'malicious_app', reason: 'Scammers ask victims to turn off Play Protect' },
  { phrase: 'share code', weight: 24, category: 'malicious_app', reason: 'Remote access pairing code request' },
  { phrase: 'install app', weight: 22, category: 'malicious_app', reason: 'Prompts installing an external application' },
];

export const URGENCY_PHRASES: Array<{ phrase: string; weight: number; reason: string }> = [
  { phrase: 'urgently', weight: 26, reason: 'Creates time pressure to bypass critical thinking' },
  { phrase: 'urgent', weight: 24, reason: 'Signals manufactured urgency' },
  { phrase: 'immediately', weight: 26, reason: 'Demands instant unverified action' },
  { phrase: 'within 24 hours', weight: 30, reason: 'Short artificial deadline' },
  { phrase: 'within 2 hours', weight: 34, reason: 'Aggressive countdown threat' },
  { phrase: 'within 1 hour', weight: 36, reason: 'Extreme time pressure' },
  { phrase: 'tonight', weight: 22, reason: 'Same-day disconnection or arrest deadline' },
  { phrase: 'last warning', weight: 34, reason: 'High-pressure intimidation phrase' },
  { phrase: 'final notice', weight: 32, reason: 'Fake final warning tactic' },
  { phrase: 'act now', weight: 28, reason: 'Pressures immediate compliance' },
  { phrase: 'expire today', weight: 28, reason: 'Artificial expiration threat' },
  { phrase: 'expires today', weight: 28, reason: 'Artificial expiration threat' },
  { phrase: 'disconnected', weight: 28, reason: 'Service cut-off scare phrase' },
  { phrase: 'suspended', weight: 26, reason: 'Account suspension pressure' },
  { phrase: 'right now', weight: 24, reason: 'Urgent compliance cue' },
  { phrase: 'before midnight', weight: 28, reason: 'Countdown deadline phrase' },
  { phrase: 'arrested', weight: 36, reason: 'Severe fear induction' },
  { phrase: 'without delay', weight: 24, reason: 'Discourages verifying with others' },
];

export const SENSITIVE_REQUEST_PHRASES: Array<{ phrase: string; weight: number; reason: string }> = [
  { phrase: 'share otp', weight: 46, reason: 'Banks and police never ask for OTP' },
  { phrase: 'enter otp', weight: 38, reason: 'Requests one-time password entry' },
  { phrase: 'otp', weight: 28, categoryHint: 'phishing', reason: 'References one-time banking password' } as { phrase: string; weight: number; reason: string },
  { phrase: 'cvv', weight: 40, reason: 'Requests 3-digit card security code' },
  { phrase: 'upi pin', weight: 44, reason: 'UPI PIN is only for sending money, never receiving' },
  { phrase: 'atm pin', weight: 42, reason: 'Never share ATM PIN over call or message' },
  { phrase: 'netbanking password', weight: 44, reason: 'Direct credential theft indicator' },
  { phrase: 'enter password', weight: 34, reason: 'Prompts password submission' },
  { phrase: 'aadhaar', weight: 22, reason: 'Requests or cites sensitive government ID' },
  { phrase: 'pan card', weight: 22, reason: 'Requests or cites tax identity number' },
  { phrase: 'bank details', weight: 30, reason: 'Requests personal financial credentials' },
  { phrase: 'card number', weight: 32, reason: 'Requests payment card details' },
  { phrase: 'transfer rs', weight: 34, reason: 'Direct money transfer request' },
  { phrase: 'transfer money', weight: 34, reason: 'Direct money transfer request' },
  { phrase: 'send money', weight: 32, reason: 'Direct payment demand' },
  { phrase: 'processing fee', weight: 30, reason: 'Advance fee fraud indicator' },
  { phrase: 'pay rs', weight: 26, reason: 'Requests payment' },
  { phrase: 'upi', weight: 16, reason: 'Payment rail reference' },
  { phrase: 'debit card', weight: 18, reason: 'References payment card' },
  { phrase: 'credit card', weight: 18, reason: 'References payment card' },
  { phrase: 'pin', weight: 16, reason: 'Potential PIN request' },
];

export const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.click', '.tk', '.ml', '.ga', '.cf', '.vip',
  '.zip', '.buzz', '.rest', '.icu', '.work', '.loan', '.club', '.shop',
  '.info', '.live', '.online', '.site',
];

export const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 'cutt.ly', 'shorturl.at', 'rb.gy',
  'is.gd', 't.co', 'goo.gl', 'tiny.cc', 'ow.ly', 'rebrand.ly',
];

export const IMPERSONATED_BRANDS = [
  'sbi', 'hdfc', 'icici', 'axis', 'kotak', 'paytm', 'phonepe', 'gpay',
  'upi', 'kyc', 'npci', 'rbi', 'cbi', 'trai', 'epfo', 'uidai',
  'aadhaar', 'income-tax', 'incometax', 'indiamart', 'bescom',
  'amazon', 'flipkart', 'fedex', 'dhl', 'echallan', 'parivahan',
];

export const OFFICIAL_DOMAINS = [
  'sbi.co.in', 'onlinesbi.sbi', 'hdfcbank.com', 'icicibank.com',
  'axisbank.com', 'gov.in', 'nic.in', 'ac.in', 'vtu.ac.in',
  'cybercrime.gov.in', 'uidai.gov.in', 'incometax.gov.in',
  'npci.org.in', 'rbi.org.in', 'paytm.com', 'phonepe.com',
  'amazon.in', 'flipkart.com', 'play.google.com', 'google.com',
];

export const REMOTE_APPS = ['anydesk', 'teamviewer', 'quicksupport', 'rustdesk', 'airdroid'];

export interface ThreatGuideTopic {
  id: ThreatCategory;
  title: string;
  subtitle: string;
  summary: string;
  redFlags: string[];
  prevention: string[];
  sampleText: string;
}

export const THREAT_GUIDE_TOPICS: ThreatGuideTopic[] = [
  {
    id: 'phishing',
    title: 'Phishing Attacks',
    subtitle: 'SMS, WhatsApp & Email Impersonation',
    summary:
      'Attackers pretend to be a trusted bank, electricity board, or courier company and send urgent links designed to steal login passwords, card numbers, or OTPs.',
    redFlags: [
      'Creates panic with short deadlines like “account blocked in 24 hours” or “power cut tonight”.',
      'Uses lookalike web addresses (e.g., sbi-kyc-update.xyz) instead of official domains (.co.in, .gov.in).',
      'Hides the real destination behind link shorteners such as bit.ly or tinyurl.com.',
      'Asks you to enter OTP, ATM PIN, CVV, or netbanking password after clicking a link.',
    ],
    prevention: [
      'Never click links inside unexpected bank, KYC, or refund SMS messages.',
      'Open your bank’s official app or type the verified domain directly in your browser.',
      'Check the domain name carefully right before the first single slash (/).',
      'Enable two-factor authentication and remember banks never ask for your OTP.',
    ],
    sampleText:
      'URGENT: Dear customer, your SBI bank account will be blocked within 24 hours because your KYC update is pending. Verify immediately at http://sbi-kyc-update.xyz/login and share OTP to avoid suspension.',
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest Scams',
    subtitle: 'Fake Police, CBI, TRAI & Customs Calls',
    summary:
      'Scammers impersonate law enforcement or telecom officers, falsely accuse victims of money laundering or illegal parcels, and coerce them to stay on a video call and transfer money.',
    redFlags: [
      'Claims an illegal parcel, drugs, or SIM card linked to your Aadhaar was seized.',
      'Threatens immediate arrest warrant or FIR unless you “clear” your name.',
      'Forces you onto a Skype or WhatsApp video call and says “do not tell anyone” or “do not disconnect”.',
      'Asks you to transfer savings into a “safe custody” or “RBI verification account”.',
    ],
    prevention: [
      'No Indian police agency, CBI, ED, or court conducts a “digital arrest” over video call.',
      'Disconnect the call immediately and verify with your family or local police station.',
      'Never transfer funds to any account for “investigation” or “clearance”.',
      'Report the caller number and call screenshot at 1930 or cybercrime.gov.in.',
    ],
    sampleText:
      'CBI Officer warning: A FedEx illegal parcel with drugs found in parcel is linked to your Aadhaar. FIR registered for money laundering. Stay on video call on Skype and do not disconnect or tell anyone. Transfer Rs 50000 to safe custody verification account to cancel your arrest warrant.',
  },
  {
    id: 'malicious_app',
    title: 'Malicious Applications',
    subtitle: 'Fake .apk Files, Loan Apps & Screen-Sharing Traps',
    summary:
      'Fraudsters distribute tampered Android installer (.apk) files via WhatsApp (disguised as wedding invites, e-challans, or instant loans) or convince victims to install remote-access tools.',
    redFlags: [
      'Sends a direct .apk download link over WhatsApp or SMS instead of the Google Play Store.',
      'Disguised as “Wedding Invitation.apk”, “e-Challan App.apk”, or “instant loan with no CIBIL”.',
      'Asks you to disable Play Protect or enable “Install from Unknown Sources”.',
      'Requests SMS, Accessibility, or Contacts permissions, or asks for an AnyDesk/QuickSupport code.',
    ],
    prevention: [
      'Install apps strictly from the Google Play Store or Apple App Store.',
      'Never open .apk files received in WhatsApp messages, even from a friend whose account may be hacked.',
      'Keep Google Play Protect turned ON and deny SMS/Accessibility permissions to unfamiliar apps.',
      'Never install AnyDesk, TeamViewer, or QuickSupport on the advice of a stranger on a call.',
    ],
    sampleText:
      'Congratulations! Your instant loan app with no CIBIL is approved. Download APK from http://fast-loan-app.top/loan.apk, disable Play Protect, install from unknown sources and allow SMS permission. For help install AnyDesk and share code.',
  },
];

export const CATEGORY_LABELS: Record<ThreatCategory | 'benign', string> = {
  phishing: 'Phishing',
  digital_arrest: 'Digital Arrest Scam',
  malicious_app: 'Malicious App',
  benign: 'No Threat Detected',
};
