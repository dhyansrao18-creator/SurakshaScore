import {
  DEFAULT_WEIGHTS,
  FEATURE_METADATA,
  FeatureKey,
  FeatureWeights,
  IMPERSONATED_BRANDS,
  KEYWORD_RULES,
  OFFICIAL_DOMAINS,
  REMOTE_APPS,
  SENSITIVE_REQUEST_PHRASES,
  SUSPICIOUS_TLDS,
  ThreatCategory,
  URGENCY_PHRASES,
  URL_SHORTENERS,
} from '../data/rules';
import { DatasetItem } from '../data/dataset';

export type RiskLevel = 'Low Risk' | 'Medium Risk' | 'High Risk';

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  type: 'keyword' | 'url' | 'urgency' | 'sensitive' | 'app';
  reason: string;
  points: number;
}

export interface FeatureBreakdown {
  key: FeatureKey;
  label: string;
  shortLabel: string;
  rawScore: number; // 0 to 100
  weight: number; // Configured percentage weight
  effectiveWeight: number; // Normalized weight used in final calculation
  contribution: number; // Points added to final 0-100 risk score
  findings: string[];
}

export interface CategoryConfidence {
  category: ThreatCategory;
  label: string;
  rawPoints: number;
  share: number; // 0 to 100
}

export interface UrlAnalysis {
  raw: string;
  hostname: string;
  protocol: string;
  isOfficial: boolean;
  score: number;
  flags: string[];
}

export interface AnalysisResult {
  input: string;
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  predictedCategory: ThreatCategory | 'benign';
  categoryBreakdown: CategoryConfidence[];
  isUrlOnlyMode: boolean;
  wordCount: number;
  urls: UrlAnalysis[];
  features: FeatureBreakdown[];
  highlights: HighlightSpan[];
  advice: string[];
  summary: string;
}

export interface EvaluationMetrics {
  total: number;
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  categoryAccuracy: number;
  predictions: Array<{
    item: DatasetItem;
    result: AnalysisResult;
    predictedIsScam: boolean;
    isCorrectBinary: boolean;
  }>;
}

const URL_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9-]{2,})+(?:\/[^\s<>"{}|\\^`[\]]*)?/gi;

const CATEGORY_NAME: Record<ThreatCategory, string> = {
  phishing: 'Phishing',
  digital_arrest: 'Digital Arrest Scam',
  malicious_app: 'Malicious App',
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isOfficialDomain(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return OFFICIAL_DOMAINS.some((official) => host === official || host.endsWith(`.${official}`));
}

function parseSingleUrl(rawUrl: string): UrlAnalysis {
  const cleaned = rawUrl.replace(/[.,;:!?)]+$/, '');
  const hasExplicitProtocol = /^https?:\/\//i.test(cleaned);
  const candidate = hasExplicitProtocol ? cleaned : `https://${cleaned}`;
  let protocol = hasExplicitProtocol ? cleaned.split('://')[0].toLowerCase() : 'none';
  let hostname = '';
  let path = '';
  const hasAtSymbol = cleaned.includes('@');

  try {
    const parsed = new URL(candidate);
    hostname = parsed.hostname.toLowerCase();
    path = parsed.pathname.toLowerCase() + parsed.search.toLowerCase();
    if (hasExplicitProtocol) {
      protocol = parsed.protocol.replace(':', '');
    }
  } catch {
    hostname = cleaned.split('/')[0].toLowerCase();
    path = cleaned.toLowerCase();
  }

  // Handle userinfo spoofing like http://sbi.co.in@evil.xyz/login
  let spoofedHost = hostname;
  if (hasAtSymbol) {
    const afterAt = cleaned.replace(/^https?:\/\//i, '').split('@').pop() ?? '';
    spoofedHost = afterAt.split('/')[0].toLowerCase();
  }

  const official = !hasAtSymbol && isOfficialDomain(spoofedHost);
  const flags: string[] = [];
  let score = 0;

  if (official && !path.endsWith('.apk')) {
    return {
      raw: cleaned,
      hostname: spoofedHost,
      protocol,
      isOfficial: true,
      score: 0,
      flags: ['Matches a verified official domain list'],
    };
  }

  if (hasAtSymbol) {
    score += 48;
    flags.push('Uses “@” symbol trick to hide the real destination domain');
  }

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(spoofedHost)) {
    score += 48;
    flags.push('Uses a raw IP address instead of a legitimate domain name');
  }

  if (protocol === 'http') {
    score += 18;
    flags.push('Uses insecure HTTP instead of encrypted HTTPS');
  }

  const matchedTld = SUSPICIOUS_TLDS.find((tld) => spoofedHost.endsWith(tld));
  if (matchedTld) {
    score += 32;
    flags.push(`Uses high-risk top-level domain (${matchedTld})`);
  }

  const matchedShortener = URL_SHORTENERS.find(
    (s) => spoofedHost === s || spoofedHost.endsWith(`.${s}`),
  );
  if (matchedShortener) {
    score += 34;
    flags.push(`Uses URL shortener (${matchedShortener}) to mask destination`);
  }

  const hyphenCount = (spoofedHost.match(/-/g) ?? []).length;
  if (hyphenCount >= 2) {
    score += 18;
    flags.push(`Domain contains ${hyphenCount} hyphens (common in lookalike links)`);
  }

  const dotParts = spoofedHost.split('.').filter(Boolean);
  if (dotParts.length >= 4 && !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(spoofedHost)) {
    score += 18;
    flags.push('Contains unusually deep subdomains');
  }

  const fullLower = `${spoofedHost}${path}`;
  const matchedBrands = IMPERSONATED_BRANDS.filter((brand) => {
    const regex = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(brand)}(?:$|[^a-z0-9])`, 'i');
    return regex.test(fullLower);
  });

  if (matchedBrands.length > 0 && !official) {
    score += Math.min(34, 20 + (matchedBrands.length - 1) * 10);
    flags.push(`References brand/agency (${matchedBrands.slice(0, 3).join(', ')}) on an unofficial domain`);
  }

  if (/\.apk($|\?)/i.test(path)) {
    score += 46;
    flags.push('Direct download link to an Android installer (.apk) file');
  }

  if (/(login|verify|secure|kyc|refund|claim|update|netbanking)/i.test(path) && !official) {
    score += 16;
    flags.push('Path contains credential or verification lure terms');
  }

  if (cleaned.length > 75 && !official) {
    score += 10;
    flags.push('Unusually long URL often used to obscure domain details');
  }

  return {
    raw: cleaned,
    hostname: spoofedHost,
    protocol,
    isOfficial: official,
    score: clamp(score, 0, 100),
    flags,
  };
}

function findPhraseMatches(
  text: string,
  phrase: string,
): Array<{ start: number; end: number; matchText: string }> {
  const isWordEdgeStart = /^[a-z0-9]/i.test(phrase);
  const isWordEdgeEnd = /[a-z0-9]$/i.test(phrase);
  const pattern = `${isWordEdgeStart ? '\\b' : ''}${escapeRegExp(phrase)}${isWordEdgeEnd ? '\\b' : ''}`;
  const regex = new RegExp(pattern, 'gi');
  const results: Array<{ start: number; end: number; matchText: string }> = [];
  let match: RegExpExecArray | null = regex.exec(text);
  while (match !== null) {
    results.push({
      start: match.index,
      end: match.index + match[0].length,
      matchText: match[0],
    });
    match = regex.exec(text);
  }
  return results;
}

function mergeHighlights(rawSpans: HighlightSpan[]): HighlightSpan[] {
  const sorted = [...rawSpans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return b.end - a.end;
  });

  const merged: HighlightSpan[] = [];
  for (const span of sorted) {
    const prev = merged[merged.length - 1];
    if (!prev || span.start >= prev.end) {
      merged.push(span);
    } else if (span.points > prev.points && span.end - span.start >= prev.end - prev.start) {
      merged[merged.length - 1] = span;
    }
  }
  return merged;
}

function buildAdvice(riskLevel: RiskLevel, category: ThreatCategory | 'benign', hasApk: boolean): string[] {
  if (riskLevel === 'Low Risk' && category === 'benign') {
    return [
      'No major phishing, digital arrest, or malware indicators were found in this text.',
      'Even for low-risk messages, verify unexpected requests for money or logins using a separate trusted contact.',
      'Check sender email addresses and web domains before signing in.',
    ];
  }

  const base: string[] = [];
  if (category === 'digital_arrest') {
    base.push('Disconnect immediately: Indian police, CBI, ED, and courts never conduct “digital arrests” over video call.');
    base.push('Never transfer savings to a “verification” or “safe custody” account.');
    base.push('Inform a trusted family member before taking any action, even if pressured to stay silent.');
  } else if (category === 'malicious_app' || hasApk) {
    base.push('Do not download or install .apk files received through WhatsApp, SMS, or unknown links.');
    base.push('Never install AnyDesk, TeamViewer, or QuickSupport at the request of an unknown caller.');
    base.push('Keep Google Play Protect enabled and review SMS or Accessibility permissions.');
  } else {
    base.push('Do not click the link or reply with personal or banking information.');
    base.push('Never share OTP, UPI PIN, ATM PIN, CVV, or netbanking passwords.');
    base.push('Open your bank or service provider’s official app directly to check your real status.');
  }

  base.push('If you already lost money or shared credentials, call 1930 immediately or report at cybercrime.gov.in.');
  return base;
}

export function analyzeInput(
  rawInput: string,
  weights: FeatureWeights = DEFAULT_WEIGHTS,
): AnalysisResult {
  const input = rawInput.trim();
  if (!input) {
    return {
      input: '',
      riskScore: 0,
      riskLevel: 'Low Risk',
      predictedCategory: 'benign',
      categoryBreakdown: [
        { category: 'phishing', label: CATEGORY_NAME.phishing, rawPoints: 0, share: 0 },
        { category: 'digital_arrest', label: CATEGORY_NAME.digital_arrest, rawPoints: 0, share: 0 },
        { category: 'malicious_app', label: CATEGORY_NAME.malicious_app, rawPoints: 0, share: 0 },
      ],
      isUrlOnlyMode: false,
      wordCount: 0,
      urls: [],
      features: FEATURE_METADATA.map((m) => ({
        key: m.key,
        label: m.label,
        shortLabel: m.shortLabel,
        rawScore: 0,
        weight: weights[m.key],
        effectiveWeight: weights[m.key],
        contribution: 0,
        findings: [],
      })),
      highlights: [],
      advice: [],
      summary: 'Paste a suspected message or link to begin analysis.',
    };
  }

  const lower = input.toLowerCase();
  const words = input.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. URL Extraction & Analysis
  const urlMatches = [...input.matchAll(URL_REGEX)].map((m) => ({
    raw: m[0],
    index: m.index ?? 0,
  }));

  const urls: UrlAnalysis[] = [];
  const highlights: HighlightSpan[] = [];
  const seenUrls = new Set<string>();

  for (const m of urlMatches) {
    // Avoid matching plain file names like "invitation.apk" or abbreviations
    const cleaned = m.raw.replace(/[.,;:!?)]+$/, '');
    if (/\.apk$/i.test(cleaned) && !cleaned.includes('/') && !/^https?:\/\//i.test(cleaned)) {
      continue;
    }
    // Skip very short false domain matches like "9.30" or "rs.250"
    if (/^\d+\.\d+$/.test(cleaned) || /^rs\.\d/i.test(cleaned)) {
      continue;
    }
    const analysis = parseSingleUrl(cleaned);
    if (!seenUrls.has(analysis.raw)) {
      seenUrls.add(analysis.raw);
      urls.push(analysis);
    }
    if (analysis.score > 0) {
      highlights.push({
        start: m.index,
        end: m.index + cleaned.length,
        text: cleaned,
        type: 'url',
        reason: analysis.flags[0] ?? 'Suspicious link structure',
        points: analysis.score,
      });
    }
  }

  const nonUrlText = input.replace(URL_REGEX, ' ').trim();
  const isUrlOnlyMode = urls.length > 0 && nonUrlText.split(/\s+/).filter(Boolean).length <= 3;

  // 2. High-Risk Keyword Feature
  let keywordRaw = 0;
  const keywordFindings: string[] = [];
  const matchedKeywordPhrases = new Set<string>();
  const categoryScores: Record<ThreatCategory, number> = {
    phishing: 0,
    digital_arrest: 0,
    malicious_app: 0,
  };

  // Match longer phrases first to prevent double-counting subsets (e.g. "update your kyc" before "kyc")
  const sortedKeywords = [...KEYWORD_RULES].sort((a, b) => b.phrase.length - a.phrase.length);
  const occupiedRanges: Array<[number, number]> = [];
  const isRangeFree = (start: number, end: number) =>
    !occupiedRanges.some(([s, e]) => start < e && end > s);

  for (const rule of sortedKeywords) {
    const matches = findPhraseMatches(input, rule.phrase);
    if (matches.length === 0) continue;
    const validMatch = matches.find((m) => isRangeFree(m.start, m.end));
    if (!validMatch) continue;

    occupiedRanges.push([validMatch.start, validMatch.end]);
    matchedKeywordPhrases.add(rule.phrase);
    keywordRaw += rule.weight;
    categoryScores[rule.category] += rule.weight;
    keywordFindings.push(`“${rule.phrase}” (+${rule.weight} · ${CATEGORY_NAME[rule.category]})`);

    // Only highlight inside non-URL text to avoid overlapping clean URL highlights
    const insideUrl = urlMatches.some(
      (u) => validMatch.start >= u.index && validMatch.end <= u.index + u.raw.length,
    );
    if (!insideUrl) {
      highlights.push({
        start: validMatch.start,
        end: validMatch.end,
        text: validMatch.matchText,
        type: rule.category === 'malicious_app' ? 'app' : 'keyword',
        reason: rule.reason,
        points: rule.weight,
      });
    }
  }

  // Also credit category signals found inside suspicious URLs
  for (const u of urls) {
    if (!u.isOfficial && u.score > 0) {
      if (/\.apk($|\?)/i.test(u.raw)) {
        categoryScores.malicious_app += 45;
      } else if (/(cbi|trai|court|arrest|customs|police)/i.test(u.raw)) {
        categoryScores.digital_arrest += 30;
      } else {
        categoryScores.phishing += Math.round(u.score * 0.6);
      }
    }
  }

  const keywordScore = clamp(keywordRaw, 0, 100);

  // 3. URL Feature
  const urlScore = urls.length > 0 ? Math.max(...urls.map((u) => u.score)) : 0;
  const urlFindings: string[] = [];
  for (const u of urls) {
    if (u.flags.length > 0) {
      urlFindings.push(`${u.hostname}: ${u.flags.join('; ')}`);
    }
  }

  // 4. Urgency & Fear Feature
  let urgencyRaw = 0;
  const urgencyFindings: string[] = [];
  const urgencyOccupied: Array<[number, number]> = [];
  const sortedUrgency = [...URGENCY_PHRASES].sort((a, b) => b.phrase.length - a.phrase.length);

  for (const rule of sortedUrgency) {
    const matches = findPhraseMatches(input, rule.phrase);
    if (matches.length === 0) continue;
    const validMatch = matches.find(
      (m) => !urgencyOccupied.some(([s, e]) => m.start < e && m.end > s),
    );
    if (!validMatch) continue;
    urgencyOccupied.push([validMatch.start, validMatch.end]);
    urgencyRaw += rule.weight;
    urgencyFindings.push(`“${rule.phrase}” (+${rule.weight})`);

    const insideUrl = urlMatches.some(
      (u) => validMatch.start >= u.index && validMatch.end <= u.index + u.raw.length,
    );
    if (!insideUrl) {
      highlights.push({
        start: validMatch.start,
        end: validMatch.end,
        text: validMatch.matchText,
        type: 'urgency',
        reason: rule.reason,
        points: rule.weight,
      });
    }
  }
  const urgencyScore = clamp(urgencyRaw, 0, 100);

  // 5. Financial / Credential Request Feature
  let sensitiveRaw = 0;
  const sensitiveFindings: string[] = [];
  const sensitiveOccupied: Array<[number, number]> = [];
  const sortedSensitive = [...SENSITIVE_REQUEST_PHRASES].sort(
    (a, b) => b.phrase.length - a.phrase.length,
  );

  for (const rule of sortedSensitive) {
    const matches = findPhraseMatches(input, rule.phrase);
    if (matches.length === 0) continue;
    const validMatch = matches.find(
      (m) => !sensitiveOccupied.some(([s, e]) => m.start < e && m.end > s),
    );
    if (!validMatch) continue;
    sensitiveOccupied.push([validMatch.start, validMatch.end]);
    sensitiveRaw += rule.weight;
    sensitiveFindings.push(`“${rule.phrase}” (+${rule.weight})`);

    if (!['aadhaar', 'pan card'].includes(rule.phrase)) {
      categoryScores.phishing += Math.round(rule.weight * 0.25);
    }

    const insideUrl = urlMatches.some(
      (u) => validMatch.start >= u.index && validMatch.end <= u.index + u.raw.length,
    );
    if (!insideUrl) {
      highlights.push({
        start: validMatch.start,
        end: validMatch.end,
        text: validMatch.matchText,
        type: 'sensitive',
        reason: rule.reason,
        points: rule.weight,
      });
    }
  }
  const sensitiveScore = clamp(sensitiveRaw, 0, 100);

  // 6. App Sideloading & Formatting Feature
  let formattingRaw = 0;
  const formattingFindings: string[] = [];
  const hasApk = /\.apk\b/i.test(input);
  if (hasApk) {
    formattingRaw += 60;
    formattingFindings.push('Contains .apk Android package reference (+60)');
  }

  const matchedRemoteApp = REMOTE_APPS.find((app) => lower.includes(app));
  if (matchedRemoteApp) {
    formattingRaw += 55;
    formattingFindings.push(`Mentions remote-access app “${matchedRemoteApp}” (+55)`);
  }

  const letters = nonUrlText.replace(/[^a-zA-Z]/g, '');
  const upperLetters = nonUrlText.replace(/[^A-Z]/g, '');
  if (letters.length >= 20) {
    const capsRatio = upperLetters.length / letters.length;
    if (capsRatio > 0.35) {
      formattingRaw += 25;
      formattingFindings.push(`High uppercase ratio (${Math.round(capsRatio * 100)}%) (+25)`);
    }
  }

  const exclamations = (input.match(/!/g) ?? []).length;
  if (exclamations >= 2) {
    const pts = Math.min(25, exclamations * 8);
    formattingRaw += pts;
    formattingFindings.push(`Multiple exclamation marks (${exclamations}) (+${pts})`);
  }

  const hasUrgentCurrency = /(?:rs\.?|inr|₹)\s?\d{3,}/i.test(input) && (urgencyScore > 0 || keywordScore > 0);
  if (hasUrgentCurrency) {
    formattingRaw += 20;
    formattingFindings.push('Pairs a specific money amount with threat/reward wording (+20)');
  }

  const formattingScore = clamp(formattingRaw, 0, 100);

  // 7. Compute Weighted Final Risk Score
  const rawMap: Record<FeatureKey, number> = {
    keywords: keywordScore,
    urls: urlScore,
    urgency: urgencyScore,
    sensitive: sensitiveScore,
    formatting: formattingScore,
  };

  // Modality-aware weight normalization:
  // 1) Standalone URL mode: scale down prose weights so a bare phishing link dominates.
  // 2) Text-only mode (no URL present): redistribute the URL feature weight across active
  //    text features so link-less scams (such as Digital Arrest scripts) are not penalized.
  const hasAnyUrl = urls.length > 0;
  const activeWeightMap: Record<FeatureKey, number> = isUrlOnlyMode
    ? {
        urls: weights.urls > 0 ? Math.max(weights.urls, 70) : 0,
        keywords: keywordScore > 0 ? weights.keywords * 0.5 : 0,
        urgency: urgencyScore > 0 ? weights.urgency * 0.5 : 0,
        sensitive: sensitiveScore > 0 ? weights.sensitive * 0.5 : 0,
        formatting: formattingScore > 0 ? weights.formatting : 0,
      }
    : !hasAnyUrl
      ? {
          keywords: weights.keywords * 1.4,
          urls: 0,
          urgency: weights.urgency * 1.25,
          sensitive: weights.sensitive * 1.15,
          formatting: weights.formatting,
        }
      : { ...weights };

  const totalEffectiveWeight = Object.values(activeWeightMap).reduce((sum, w) => sum + w, 0) || 1;

  const features: FeatureBreakdown[] = FEATURE_METADATA.map((meta) => {
    const effectiveWeight = (activeWeightMap[meta.key] / totalEffectiveWeight) * 100;
    const contribution = (rawMap[meta.key] * effectiveWeight) / 100;
    const findingsMap: Record<FeatureKey, string[]> = {
      keywords: keywordFindings,
      urls: urlFindings,
      urgency: urgencyFindings,
      sensitive: sensitiveFindings,
      formatting: formattingFindings,
    };
    return {
      key: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      rawScore: Math.round(rawMap[meta.key]),
      weight: weights[meta.key],
      effectiveWeight: Math.round(effectiveWeight * 10) / 10,
      contribution: Math.round(contribution * 10) / 10,
      findings: findingsMap[meta.key],
    };
  });

  const weightedSum = features.reduce((sum, f) => sum + f.contribution, 0);

  // Mild multi-signal boost when 3+ distinct risk features fire simultaneously
  // (helps reflect compounding real-world scam signals clearly for the panel)
  const strongSignals = features.filter((f) => f.rawScore >= 25).length;
  const multiSignalBonus = !isUrlOnlyMode && strongSignals >= 3 ? (strongSignals - 2) * 8 : 0;

  // Give strong text-only explicit threats (like Digital Arrest scripts scoring 100 raw keyword pts)
  // a small floor boost when no URL is present so they clearly register as High Risk.
  const explicitKeywordBonus =
    !hasAnyUrl && keywordScore >= 90 && (urgencyScore >= 20 || sensitiveScore >= 20 || formattingScore >= 20)
      ? 16
      : !hasAnyUrl && keywordScore >= 90
        ? 10
        : 0;

  const riskScore = Math.round(clamp(weightedSum + multiSignalBonus + explicitKeywordBonus, 0, 100));

  const riskLevel: RiskLevel =
    riskScore >= 60 ? 'High Risk' : riskScore >= 28 ? 'Medium Risk' : 'Low Risk';

  // 8. Category Breakdown
  const totalCatPoints =
    categoryScores.phishing + categoryScores.digital_arrest + categoryScores.malicious_app;

  const categoryBreakdown: CategoryConfidence[] = (
    ['phishing', 'digital_arrest', 'malicious_app'] as ThreatCategory[]
  )
    .map((cat) => ({
      category: cat,
      label: CATEGORY_NAME[cat],
      rawPoints: categoryScores[cat],
      share: totalCatPoints > 0 ? Math.round((categoryScores[cat] / totalCatPoints) * 100) : 0,
    }))
    .sort((a, b) => b.rawPoints - a.rawPoints);

  const topCategory = categoryBreakdown[0];
  const predictedCategory: ThreatCategory | 'benign' =
    riskScore < 28 || topCategory.rawPoints === 0 ? 'benign' : topCategory.category;

  const summary =
    riskLevel === 'High Risk'
      ? `Strong ${CATEGORY_NAME[topCategory.category].toLowerCase()} pattern detected across ${strongSignals || 1} risk feature${strongSignals === 1 ? '' : 's'}. Treat as unsafe.`
      : riskLevel === 'Medium Risk'
        ? `Suspicious cues detected (${predictedCategory === 'benign' ? 'mixed patterns' : CATEGORY_NAME[predictedCategory].toLowerCase()}). Verify through an official channel before acting.`
        : 'Few or no known scam signals were found. Still stay cautious with unexpected links or payments.';

  return {
    input,
    riskScore,
    riskLevel,
    predictedCategory,
    categoryBreakdown,
    isUrlOnlyMode,
    wordCount,
    urls,
    features,
    highlights: mergeHighlights(highlights),
    advice: buildAdvice(riskLevel, predictedCategory, hasApk),
    summary,
  };
}

export function evaluateDataset(
  dataset: DatasetItem[],
  weights: FeatureWeights = DEFAULT_WEIGHTS,
  threshold = 28,
): EvaluationMetrics {
  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;
  let categoryCorrect = 0;

  const predictions = dataset.map((item) => {
    const result = analyzeInput(item.text, weights);
    const predictedIsScam = result.riskScore >= threshold;
    const isCorrectBinary = predictedIsScam === item.isScam;

    if (item.isScam && predictedIsScam) tp++;
    else if (!item.isScam && !predictedIsScam) tn++;
    else if (!item.isScam && predictedIsScam) fp++;
    else fn++;

    const expectedCat = item.label === 'safe' ? 'benign' : item.label;
    if (result.predictedCategory === expectedCat) {
      categoryCorrect++;
    }

    return { item, result, predictedIsScam, isCorrectBinary };
  });

  const total = dataset.length || 1;
  const accuracy = (tp + tn) / total;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const categoryAccuracy = categoryCorrect / total;

  return {
    total: dataset.length,
    tp,
    tn,
    fp,
    fn,
    accuracy,
    precision,
    recall,
    f1,
    categoryAccuracy,
    predictions,
  };
}
