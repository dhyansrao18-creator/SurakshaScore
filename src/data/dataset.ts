import { ThreatCategory } from './rules';

export type DatasetLabel = ThreatCategory | 'safe';

export interface DatasetItem {
  id: string;
  label: DatasetLabel;
  isScam: boolean;
  source: 'SMS' | 'WhatsApp' | 'Email' | 'URL';
  text: string;
}

export const LABELED_DATASET: DatasetItem[] = [
  // Phishing (9)
  {
    id: 'PH-01',
    label: 'phishing',
    isScam: true,
    source: 'SMS',
    text: 'URGENT: Dear customer, your SBI bank account will be blocked within 24 hours because your KYC update is pending. Verify immediately at http://sbi-kyc-update.xyz/login and share OTP.',
  },
  {
    id: 'PH-02',
    label: 'phishing',
    isScam: true,
    source: 'SMS',
    text: 'Dear user, your electricity bill is unpaid and power will be disconnected tonight at 9:30 PM. Update payment urgently at http://bit.ly/bescom-bill-pay',
  },
  {
    id: 'PH-03',
    label: 'phishing',
    isScam: true,
    source: 'Email',
    text: 'Final Notice: Your HDFC debit card expired today. Click http://hdfc-card-verify.top/secure and enter card number, CVV and ATM PIN to avoid account suspended status.',
  },
  {
    id: 'PH-04',
    label: 'phishing',
    isScam: true,
    source: 'URL',
    text: 'http://192.168.14.82/paytm-kyc/login.php',
  },
  {
    id: 'PH-05',
    label: 'phishing',
    isScam: true,
    source: 'SMS',
    text: 'Congratulations! You have won Rs 25,000 cashback lottery winner reward! Claim your reward right now at https://tinyurl.com/upi-cash-bonus and enter UPI PIN.',
  },
  {
    id: 'PH-06',
    label: 'phishing',
    isScam: true,
    source: 'SMS',
    text: 'Alert: Your PAN card update is incomplete. Your bank account will be frozen within 2 hours unless you login here http://incometax-pan-kyc.click/verify',
  },
  {
    id: 'PH-07',
    label: 'phishing',
    isScam: true,
    source: 'URL',
    text: 'http://sbi.co.in@verify-account-now.xyz/netbanking',
  },
  {
    id: 'PH-08',
    label: 'phishing',
    isScam: true,
    source: 'SMS',
    text: 'Last warning! Your SIM card blocked request is active. Call us or verify your account immediately at http://trai-sim-kyc.icu and share OTP.',
  },
  {
    id: 'PH-09',
    label: 'phishing',
    isScam: true,
    source: 'Email',
    text: 'Claim refund of Rs 4,299 from your last Amazon order. Enter netbanking password and bank details before midnight at http://amazon-refund-desk.site/claim',
  },

  // Digital Arrest Scams (7)
  {
    id: 'DA-01',
    label: 'digital_arrest',
    isScam: true,
    source: 'WhatsApp',
    text: 'CBI Officer alert: A FedEx illegal parcel with drugs found in parcel is linked to your Aadhaar. FIR registered for money laundering. Stay on video call on Skype and do not disconnect or tell anyone.',
  },
  {
    id: 'DA-02',
    label: 'digital_arrest',
    isScam: true,
    source: 'WhatsApp',
    text: 'You are placed under digital arrest by the Cyber Cell. An arrest warrant is issued under a Supreme Court order. Transfer Rs 85,000 to safe custody verification account within 1 hour.',
  },
  {
    id: 'DA-03',
    label: 'digital_arrest',
    isScam: true,
    source: 'SMS',
    text: 'TRAI Final Notice: Your Aadhaar linked to crime has triggered legal action. Customs office and Narcotics Bureau will arrest you unless you verify on video call immediately.',
  },
  {
    id: 'DA-04',
    label: 'digital_arrest',
    isScam: true,
    source: 'WhatsApp',
    text: 'Enforcement Directorate notice: Money laundering inquiry opened against your PAN card. Pay Rs 40000 clearance fee into our verification account. Do not tell anyone right now.',
  },
  {
    id: 'DA-05',
    label: 'digital_arrest',
    isScam: true,
    source: 'WhatsApp',
    text: 'Urgent police verification: Stay on video call immediately to stop your bank account from being frozen. FIR registered under your name. Do not disconnect the line.',
  },
  {
    id: 'DA-06',
    label: 'digital_arrest',
    isScam: true,
    source: 'SMS',
    text: 'Digital arrest notice from Customs Office: Illegal parcel detained. Transfer money immediately to avoid arrest warrant execution tonight. Contact CBI officer on Skype.',
  },
  {
    id: 'DA-07',
    label: 'digital_arrest',
    isScam: true,
    source: 'WhatsApp',
    text: 'Your Aadhaar is flagged by Narcotics Bureau for money laundering. Legal action starts within 2 hours unless you send money to the safe custody account without delay.',
  },

  // Malicious Applications (7)
  {
    id: 'MA-01',
    label: 'malicious_app',
    isScam: true,
    source: 'WhatsApp',
    text: 'You are warmly invited! Open the Wedding Invitation.apk file to see the venue details: http://invite-card.xyz/wedding.apk (enable unknown sources to install app).',
  },
  {
    id: 'MA-02',
    label: 'malicious_app',
    isScam: true,
    source: 'SMS',
    text: 'Congratulations! Instant loan app approved with no CIBIL check. Download APK now at http://fast-loan-app.top/loan.apk and allow SMS permission and grant all permissions.',
  },
  {
    id: 'MA-03',
    label: 'malicious_app',
    isScam: true,
    source: 'WhatsApp',
    text: 'Traffic fine pending! Install e-challan app from http://echallan-pay.click/fine.apk and turn off Play Protect if warned.',
  },
  {
    id: 'MA-04',
    label: 'malicious_app',
    isScam: true,
    source: 'SMS',
    text: 'Bank support team: To resolve your debit card issue urgently, install AnyDesk or QuickSupport and share code on screen sharing.',
  },
  {
    id: 'MA-05',
    label: 'malicious_app',
    isScam: true,
    source: 'WhatsApp',
    text: 'Download free premium mod apk of popular OTT app from http://free-ott-mods.vip/stream.apk. Enable accessibility permission after installing.',
  },
  {
    id: 'MA-06',
    label: 'malicious_app',
    isScam: true,
    source: 'SMS',
    text: 'Remote technician here: Please install TeamViewer or RustDesk and enable screen sharing so we can process your UPI refund urgently.',
  },
  {
    id: 'MA-07',
    label: 'malicious_app',
    isScam: true,
    source: 'URL',
    text: 'http://update-bank-security.buzz/downloads/security-patch.apk',
  },

  // Safe / Benign (7)
  {
    id: 'SF-01',
    label: 'safe',
    isScam: false,
    source: 'WhatsApp',
    text: 'Reminder: Tomorrow is the VTU 3rd sem Data Structures lab internal at 9:30 AM in Lab 2. Please bring your record book and college ID card.',
  },
  {
    id: 'SF-02',
    label: 'safe',
    isScam: false,
    source: 'Email',
    text: 'Hi team, please review the mini-project presentation slides before Friday afternoon and share your suggestions during the meeting.',
  },
  {
    id: 'SF-03',
    label: 'safe',
    isScam: false,
    source: 'URL',
    text: 'https://vtu.ac.in/en/examination-results',
  },
  {
    id: 'SF-04',
    label: 'safe',
    isScam: false,
    source: 'SMS',
    text: 'Your order has been shipped via BlueDart and is expected to arrive by Tuesday evening. Track it directly inside the shopping app.',
  },
  {
    id: 'SF-05',
    label: 'safe',
    isScam: false,
    source: 'URL',
    text: 'https://cybercrime.gov.in/Webform/Accept.aspx',
  },
  {
    id: 'SF-06',
    label: 'safe',
    isScam: false,
    source: 'WhatsApp',
    text: 'Are we meeting at the library at 4 PM to prepare for the Mathematics III quiz? Let me know if you need the unit 2 notes.',
  },
  {
    id: 'SF-07',
    label: 'safe',
    isScam: false,
    source: 'SMS',
    text: 'Rs 250.00 debited from your savings account on 12-Nov at Campus Canteen. Available balance updated in your official mobile banking app.',
  },
];

export const QUICK_SAMPLES: Array<{ label: string; category: DatasetLabel; text: string }> = [
  {
    label: 'Phishing KYC SMS',
    category: 'phishing',
    text: LABELED_DATASET[0].text,
  },
  {
    label: 'Digital Arrest Message',
    category: 'digital_arrest',
    text: LABELED_DATASET[9].text,
  },
  {
    label: 'Fake .apk Loan App',
    category: 'malicious_app',
    text: LABELED_DATASET[17].text,
  },
  {
    label: 'Suspicious Bank URL',
    category: 'phishing',
    text: 'http://sbi.co.in@verify-account-now.xyz/netbanking',
  },
  {
    label: 'Safe College Notice',
    category: 'safe',
    text: LABELED_DATASET[23].text,
  },
];
