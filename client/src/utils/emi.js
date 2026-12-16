export const DEFAULTS = {
  amount: 500000,
  rate: 10.5,
  tenureValue: 3,
  tenureUnit: 'years',
};

export const LIMITS = {
  amount: { min: 10000, max: 10000000, step: 5000 },
  rate: { min: 0, max: 36, sliderMin: 1, step: 0.1 },
  years: { min: 1, max: 30 },
  months: { min: 1, max: 360 },
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  return inrFormatter.format(Math.round(value || 0));
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function formatAmountWords(amount) {
  const formatted = formatINR(amount);
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    const label = Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, '');
    return `${formatted} (${label} Cr)`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    const label = Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2).replace(/\.?0+$/, '');
    return `${formatted} (${label} ${Number(label) === 1 ? 'Lakh' : 'Lakhs'})`;
  }
  const thousands = amount / 1000;
  const label = Number.isInteger(thousands) ? thousands : thousands.toFixed(1).replace(/\.0$/, '');
  return `${formatted} (${label} Thousand)`;
}

export function calculateEmiClient(principal, annualRate, months) {
  if (months <= 0 || principal <= 0) {
    return { emi: 0, totalInterest: 0, totalPayable: 0 };
  }
  if (annualRate === 0) {
    const emi = principal / months;
    return { emi, totalInterest: 0, totalPayable: principal };
  }
  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = emi * months;
  const totalInterest = Math.max(0, totalPayable - principal);
  return { emi, totalInterest, totalPayable };
}
