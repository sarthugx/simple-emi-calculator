/**
 * Validate inputs and compute reducing-balance monthly EMI and totals.
 */
function calculateEmi({ amount, rate, tenureValue, tenureUnit = 'years' }) {
  const principal = Number(amount);
  const annualRate = Number(rate);
  const rawTenure = Number(tenureValue);
  const unit = tenureUnit === 'months' ? 'months' : 'years';

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('Loan amount must be greater than 0.');
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100) {
    throw new Error('Interest rate must be between 0% and 100%.');
  }
  if (!Number.isFinite(rawTenure) || rawTenure <= 0) {
    throw new Error('Loan tenure must be greater than 0.');
  }

  const tenureMonths = unit === 'years' ? Math.round(rawTenure * 12) : Math.round(rawTenure);
  if (tenureMonths <= 0 || tenureMonths > 600) {
    throw new Error('Loan tenure must be between 1 and 600 months.');
  }

  let exactEmi = 0;
  if (annualRate === 0) {
    exactEmi = principal / tenureMonths;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    exactEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayable = exactEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayable - principal);

  return {
    amount: Math.round(principal),
    rate: Math.round(annualRate * 10) / 10,
    tenureValue: unit === 'years' ? Math.round(rawTenure) : tenureMonths,
    tenureUnit: unit,
    tenureMonths,
    monthlyEmi: Math.round(exactEmi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
  };
}

module.exports = { calculateEmi };
