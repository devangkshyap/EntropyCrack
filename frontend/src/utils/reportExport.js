import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { evaluateLocalStrength, formatCrackTimeAtRate } from './passwordMetrics';

const sha1Hex = async (value) => {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
};

const sha256Hex = async (value) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const lookupBreachExposure = async (password) => {
  const sha1 = await sha1Hex(password);
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { 'Add-Padding': 'true' },
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        status: 'unavailable',
        is_leaked: null,
        message: `HIBP returned HTTP ${response.status}; exposure could not be confirmed.`,
        source: 'Have I Been Pwned',
      };
    }

    const matches = (await response.text()).split(/\r?\n/);
    const match = matches.find((line) => line.split(':')[0] === suffix);
    if (!match) {
      return {
        status: 'clear',
        is_leaked: false,
        message: 'No matching SHA-1 suffix was returned by the HIBP range lookup.',
        source: 'Have I Been Pwned k-anonymity lookup',
      };
    }

    const breachCount = Number(match.split(':')[1]) || 0;
    return {
      status: 'exposed',
      is_leaked: true,
      breach_count: breachCount,
      message: `This password appeared ${breachCount.toLocaleString()} times in known breaches.`,
      source: 'Have I Been Pwned k-anonymity lookup',
    };
  } catch (error) {
    const message = error.name === 'AbortError'
      ? 'HIBP lookup timed out; exposure could not be confirmed.'
      : 'HIBP lookup failed; exposure could not be confirmed.';
    return {
      status: 'unavailable',
      is_leaked: null,
      message,
      source: 'Have I Been Pwned',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
};

export const createLocalSecurityReport = async (password) => {
  const strength = evaluateLocalStrength(password);
  const characters = Array.from(password);
  const hasCommonPattern = ['password', '123456', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou']
    .some((pattern) => password.toLowerCase().includes(pattern));
  const characterClasses = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[!-~]/.test(password) && /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const [passwordHash, breachStatus] = await Promise.all([
    sha256Hex(password),
    lookupBreachExposure(password),
  ]);
  const grade = strength.label === 'Medium' ? 'Moderate' : strength.label;

  return {
    timestamp: new Date().toISOString(),
    password_hash: passwordHash.slice(0, 16),
    executive_summary: {
      score: strength.score,
      label: grade,
      verdict: strength.score >= 70 && breachStatus.status === 'clear' ? 'Pass' : 'Review',
    },
    detailed_analysis: {
      length: characters.length,
      entropy: strength.entropy,
      unique_characters: new Set(characters).size,
      character_types: {
        lowercase: characters.filter((character) => /[a-z]/i.test(character) && character === character.toLowerCase()).length,
        uppercase: characters.filter((character) => /[A-Z]/.test(character)).length,
        digits: characters.filter((character) => /\d/.test(character)).length,
        special: characters.filter((character) => /[!-~]/.test(character) && /[^A-Za-z0-9]/.test(character)).length,
      },
    },
    crack_resistance: {
      online_throttled: formatCrackTimeAtRate(strength.entropy, 100),
      offline_gpu_rig: formatCrackTimeAtRate(strength.entropy, 10_000_000_000),
      massive_cluster: formatCrackTimeAtRate(strength.entropy, 1_000_000_000_000),
    },
    breach_status: breachStatus,
    compliance: [
      { name: 'NIST SP 800-63B length baseline (15+ characters)', passed: characters.length >= 15 },
      { name: 'OWASP length baseline (12+ characters)', passed: characters.length >= 12 },
      { name: 'Character variety (3+ character classes)', passed: characterClasses >= 3 },
      { name: 'No common-pattern indicator', passed: !hasCommonPattern },
    ],
    recommendations: [
      ...(breachStatus.is_leaked === true ? ['Do not use this password; it appears in breach data.'] : []),
      ...strength.feedback,
    ],
  };
};

const makeTable = (doc, startY, head, body) => {
  autoTable(doc, {
    startY,
    head: [head],
    body,
    theme: 'grid',
    margin: { left: 14, right: 14 },
    styles: { font: 'helvetica', fontSize: 9, textColor: [210, 220, 224], fillColor: [13, 20, 24], lineColor: [42, 55, 62] },
    headStyles: { fillColor: [16, 45, 40], textColor: [110, 231, 183], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [10, 16, 19] },
  });
  return doc.lastAutoTable.finalY + 8;
};

const addDocumentFooter = (doc) => {
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(110, 125, 132);
    doc.text('Client-generated report | No plaintext password stored', 14, 286);
    doc.text(`${page} / ${pageCount}`, 196, 286, { align: 'right' });
  }
};

const triggerBlobDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const downloadSecurityReportPdf = (report) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(7, 11, 13);
  doc.rect(0, 0, pageWidth, 37, 'F');
  doc.setTextColor(52, 211, 153);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('EntropyCrack', 14, 16);
  doc.setTextColor(225, 232, 235);
  doc.setFontSize(10);
  doc.text('Executive Security Audit', 14, 25);
  doc.setFillColor(17, 70, 56);
  doc.roundedRect(111, 10, 85, 17, 3, 3, 'F');
  doc.setTextColor(167, 243, 208);
  doc.setFontSize(7);
  doc.text('ZERO-KNOWLEDGE AUDIT', 153.5, 17, { align: 'center' });
  doc.text('NO PLAINTEXT PASSWORD STORED', 153.5, 22, { align: 'center' });

  doc.setTextColor(45, 55, 60);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date(report.timestamp).toLocaleString()}`, 14, 46);
  doc.text(`SHA-256 fragment: ${report.password_hash}...`, 14, 52);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Overall score: ${report.executive_summary.score}/100  |  Grade: ${report.executive_summary.label}  |  ${report.executive_summary.verdict}`, 14, 62);

  let y = makeTable(doc, 70, ['Character pool', 'Count'], [
    ['Length', report.detailed_analysis.length],
    ['Uppercase', report.detailed_analysis.character_types.uppercase],
    ['Lowercase', report.detailed_analysis.character_types.lowercase],
    ['Digits', report.detailed_analysis.character_types.digits],
    ['Symbols', report.detailed_analysis.character_types.special],
    ['Entropy', `${report.detailed_analysis.entropy} bits`],
  ]);
  y = makeTable(doc, y, ['Attack model', 'Estimated crack time'], [
    ['Online throttled', report.crack_resistance.online_throttled],
    ['Offline GPU rig', report.crack_resistance.offline_gpu_rig],
    ['Massive cluster', report.crack_resistance.massive_cluster],
  ]);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(45, 55, 60);
  doc.text('Breach exposure', 14, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const breachText = `${report.breach_status.status.toUpperCase()} - ${report.breach_status.message} (${report.breach_status.source})`;
  doc.text(doc.splitTextToSize(breachText, 180), 14, y + 6);
  y += 18;

  y = makeTable(doc, y, ['Policy check (heuristic)', 'Result'], report.compliance.map((item) => [
    item.name,
    item.passed ? 'MEETS BASELINE' : 'REVIEW',
  ]));
  makeTable(doc, y, ['Actionable recommendation'], report.recommendations.map((item) => [item]));
  addDocumentFooter(doc);
  triggerBlobDownload(doc.output('blob'), `entropycrack-security-report-${report.timestamp.slice(0, 10)}.pdf`);
};

export const downloadSessionSummaryPdf = (history) => {
  const doc = new jsPDF();
  const average = Math.round(history.reduce((total, item) => total + Number(item.score || 0), 0) / history.length);
  const breached = history.filter((item) => item.breached === true).length;
  doc.setFillColor(7, 11, 13);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 32, 'F');
  doc.setTextColor(52, 211, 153);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('EntropyCrack', 14, 16);
  doc.setTextColor(225, 232, 235);
  doc.setFontSize(10);
  doc.text('Session Security Summary', 14, 25);
  doc.setTextColor(45, 55, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}  |  Checks: ${history.length}  |  Average score: ${average}/100  |  Known breached: ${breached}`, 14, 42);
  makeTable(doc, 50, ['Recorded at', 'Score', 'Grade', 'Entropy', 'Hash fragment'], history.map((item) => [
    new Date(item.timestamp).toLocaleString(),
    `${item.score}/100`,
    item.label || 'Unrated',
    `${item.entropy} bits`,
    item.password_hash || 'Unavailable',
  ]));
  addDocumentFooter(doc);
  triggerBlobDownload(doc.output('blob'), 'entropycrack-session-summary.pdf');
};

export const downloadReportJson = (report) => {
  const file = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `entropycrack-security-report-${report.timestamp.slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
};
