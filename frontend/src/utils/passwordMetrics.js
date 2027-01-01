const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;
const SECONDS_PER_YEAR = 365.25 * SECONDS_PER_DAY;

export const estimateCharsetEntropy = (length, charsetSize) => (
  length > 0 && charsetSize > 0
    ? Math.round(length * Math.log2(charsetSize) * 100) / 100
    : 0
);

export const estimateEntropy = (password) => {
  if (!password) return 0;

  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (Array.from(password).some((character) => /[!-~]/.test(character) && !/[A-Za-z0-9]/.test(character))) {
    charsetSize += 32;
  }

  return estimateCharsetEntropy(Array.from(password).length, charsetSize);
};

export const formatCrackTimeAtRate = (entropyBits, guessesPerSecond) => {
  if (!Number.isFinite(entropyBits) || entropyBits <= 0) return 'Unknown';
  if (entropyBits > 1024) return 'Effectively unbounded';

  const averageGuesses = 2 ** Math.min(entropyBits - 1, 1023);
  const seconds = averageGuesses / guessesPerSecond;

  if (seconds < 1) return '< 1 sec';
  if (seconds < SECONDS_PER_MINUTE) return `${Math.ceil(seconds)} sec`;
  if (seconds < SECONDS_PER_HOUR) return `${Math.ceil(seconds / SECONDS_PER_MINUTE)} min`;
  if (seconds < SECONDS_PER_DAY) return `${Math.ceil(seconds / SECONDS_PER_HOUR)} hrs`;
  if (seconds < SECONDS_PER_YEAR) return `${Math.ceil(seconds / SECONDS_PER_DAY)} days`;

  const years = seconds / SECONDS_PER_YEAR;
  if (years >= 1_000_000_000_000) return `${years.toExponential(1)} yrs`;
  if (years >= 1_000_000_000) return `${(years / 1_000_000_000).toPrecision(2)}B yrs`;
  if (years >= 1_000_000) return `${(years / 1_000_000).toPrecision(2)}M yrs`;
  if (years >= 10_000) return `${(years / 1_000).toPrecision(2)}k yrs`;
  if (years >= 1_000) return `${Number((years / 100).toPrecision(2))} centuries`;
  return `${Math.round(years)} yrs`;
};

export const formatCrackTime = (entropyBits) => formatCrackTimeAtRate(entropyBits, 10_000_000_000);

export const evaluateLocalStrength = (password) => {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = Array.from(password).some((character) => /[!-~]/.test(character) && !/[A-Za-z0-9]/.test(character));
  const commonPatterns = ['password', '123456', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou'];
  const hasCommonPattern = commonPatterns.some((pattern) => password.toLowerCase().includes(pattern));
  const passwordLength = Array.from(password).length;
  const score = Math.max(0, Math.min(100,
    Math.min(passwordLength * 4, 30)
      + (hasUpper ? 10 : 0)
      + (hasLower ? 10 : 0)
      + (hasDigit ? 15 : 0)
      + (hasSymbol ? 15 : 0)
      + ([hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length >= 3 ? 10 : 0)
      - (hasCommonPattern ? 20 : 0)
  ));
  const feedback = [];
  if (passwordLength < 12) feedback.push('Increase length to at least 12+ characters.');
  if (!hasUpper) feedback.push('Add uppercase letters.');
  if (!hasLower) feedback.push('Add lowercase letters.');
  if (!hasDigit) feedback.push('Add digits.');
  if (!hasSymbol) feedback.push('Add special characters.');
  if (hasCommonPattern) feedback.push('Avoid common patterns or sequences.');
  if (!feedback.length) feedback.push('Looks solid. Keep it unique per site.');

  return {
    score,
    label: score < 40 ? 'Weak' : score < 70 ? 'Medium' : 'Strong',
    feedback,
    entropy: estimateEntropy(password),
    characterPool: [
      { label: 'Lowercase', enabled: hasLower, size: 26 },
      { label: 'Uppercase', enabled: hasUpper, size: 26 },
      { label: 'Numbers', enabled: hasDigit, size: 10 },
      { label: 'Symbols', enabled: hasSymbol, size: 32 },
    ],
  };
};
