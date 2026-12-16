import React, { useState, useEffect } from 'react';
import {
  DEFAULTS,
  LIMITS,
  clamp,
  formatINR,
  formatAmountWords,
} from '../utils/emi.js';

const AMOUNT_PRESETS = [
  { value: 100000, label: '₹1L' },
  { value: 500000, label: '₹5L' },
  { value: 1000000, label: '₹10L' },
  { value: 2500000, label: '₹25L' },
  { value: 5000000, label: '₹50L' },
];

const RATE_PRESETS = [8.5, 10.5, 12, 15, 18];

function sliderBackground(value, min, max) {
  const safeVal = clamp(Number(value), min, max);
  const pct = max === min ? 0 : ((safeVal - min) / (max - min)) * 100;
  return `linear-gradient(to right, #2457a3 0%, #2457a3 ${pct}%, #d9e5f5 ${pct}%, #d9e5f5 100%)`;
}

export default function EmiCalculator({
  amount,
  rate,
  tenureValue,
  tenureUnit,
  tenureMonths,
  emiResult,
  onAmountChange,
  onRateChange,
  onTenureValueChange,
  onTenureUnitSwitch,
  onReset,
}) {
  const [amountDraft, setAmountDraft] = useState(String(amount));
  const [rateDraft, setRateDraft] = useState(String(rate));
  const [tenureDraft, setTenureDraft] = useState(String(tenureValue));

  useEffect(() => {
    setAmountDraft(String(amount));
  }, [amount]);

  useEffect(() => {
    setRateDraft(String(rate));
  }, [rate]);

  useEffect(() => {
    setTenureDraft(String(tenureValue));
  }, [tenureValue]);

  const tenureBounds = tenureUnit === 'years' ? LIMITS.years : LIMITS.months;

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const total = amount + emiResult.totalInterest;
  const principalRatio = total > 0 ? amount / total : 1;
  const interestRatio = total > 0 ? emiResult.totalInterest / total : 0;
  const principalLen = circumference * principalRatio;
  const interestLen = circumference * interestRatio;
  const principalPctText = `${(principalRatio * 100).toFixed(1)}%`;
  const interestPctText = `${(interestRatio * 100).toFixed(1)}%`;

  const rateLabel = Number.isInteger(rate)
    ? rate.toFixed(0)
    : rate.toFixed(1).replace(/\.0$/, '');

  return (
    <section className="calc-card" aria-label="EMI Calculator">
      <div className="calc-grid">
        {/* Left: Inputs */}
        <div>
          <div className="calc-inputs-header">
            <h2 className="calc-section-title">Loan details</h2>
            <button type="button" className="reset-btn" onClick={onReset}>
              Reset
            </button>
          </div>

          <div className="input-stack">
            {/* Loan Amount */}
            <div className="field-group">
              <div className="field-top">
                <label htmlFor="amountInput" className="field-label">Loan Amount</label>
                <div className="input-box">
                  <span className="input-prefix" aria-hidden="true">₹</span>
                  <input
                    id="amountInput"
                    type="number"
                    className="num-input"
                    min={LIMITS.amount.min}
                    max={LIMITS.amount.max}
                    step={LIMITS.amount.step}
                    value={amountDraft}
                    inputMode="numeric"
                    onChange={(e) => {
                      const val = e.target.value;
                      setAmountDraft(val);
                      const parsed = Number(val);
                      if (val.trim() !== '' && Number.isFinite(parsed)) {
                        onAmountChange(clamp(parsed, LIMITS.amount.min, LIMITS.amount.max));
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(amountDraft);
                      const next = Number.isFinite(parsed) && amountDraft.trim() !== ''
                        ? clamp(parsed, LIMITS.amount.min, LIMITS.amount.max)
                        : DEFAULTS.amount;
                      onAmountChange(next);
                      setAmountDraft(String(next));
                    }}
                  />
                </div>
              </div>

              <input
                type="range"
                className="range-slider"
                min={LIMITS.amount.min}
                max={LIMITS.amount.max}
                step={LIMITS.amount.step}
                value={amount}
                aria-label="Loan amount slider"
                style={{ background: sliderBackground(amount, LIMITS.amount.min, LIMITS.amount.max) }}
                onChange={(e) => onAmountChange(Number(e.target.value))}
              />

              <div className="range-meta">
                <span>₹10,000</span>
                <span className="amount-words">{formatAmountWords(amount)}</span>
                <span>₹1 Crore</span>
              </div>

              <div className="preset-row" aria-label="Quick loan amounts">
                {AMOUNT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    className={`preset-chip ${amount === preset.value ? 'is-active' : ''}`}
                    onClick={() => onAmountChange(preset.value)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interest Rate */}
            <div className="field-group">
              <div className="field-top">
                <label htmlFor="rateInput" className="field-label">Interest Rate (p.a.)</label>
                <div className="input-box">
                  <input
                    id="rateInput"
                    type="number"
                    className="num-input num-input--sm"
                    min={LIMITS.rate.min}
                    max={LIMITS.rate.max}
                    step={LIMITS.rate.step}
                    value={rateDraft}
                    inputMode="decimal"
                    onChange={(e) => {
                      const val = e.target.value;
                      setRateDraft(val);
                      const parsed = Number(val);
                      if (val.trim() !== '' && Number.isFinite(parsed)) {
                        onRateChange(clamp(parsed, LIMITS.rate.min, LIMITS.rate.max));
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(rateDraft);
                      const next = Number.isFinite(parsed) && rateDraft.trim() !== ''
                        ? clamp(Math.round(parsed * 10) / 10, LIMITS.rate.min, LIMITS.rate.max)
                        : DEFAULTS.rate;
                      onRateChange(next);
                      setRateDraft(String(next));
                    }}
                  />
                  <span className="input-suffix" aria-hidden="true">%</span>
                </div>
              </div>

              <input
                type="range"
                className="range-slider"
                min={LIMITS.rate.sliderMin}
                max={LIMITS.rate.max}
                step={LIMITS.rate.step}
                value={clamp(rate, LIMITS.rate.sliderMin, LIMITS.rate.max)}
                aria-label="Interest rate slider"
                style={{ background: sliderBackground(rate, LIMITS.rate.sliderMin, LIMITS.rate.max) }}
                onChange={(e) => onRateChange(Number(e.target.value))}
              />

              <div className="range-meta">
                <span>1%</span>
                <span>Typical rates: Home 8.5–9.5% · Personal 10.5–18%</span>
                <span>36%</span>
              </div>

              <div className="preset-row" aria-label="Quick interest rates">
                {RATE_PRESETS.map((presetRate) => (
                  <button
                    key={presetRate}
                    type="button"
                    className={`preset-chip ${rate === presetRate ? 'is-active' : ''}`}
                    onClick={() => onRateChange(presetRate)}
                  >
                    {presetRate}%
                  </button>
                ))}
              </div>
            </div>

            {/* Tenure */}
            <div className="field-group">
              <div className="field-top">
                <label htmlFor="tenureInput" className="field-label">Loan Tenure</label>
                <div className="field-controls">
                  <div className="unit-toggle" role="group" aria-label="Tenure unit">
                    <button
                      type="button"
                      className={`unit-btn ${tenureUnit === 'years' ? 'is-active' : ''}`}
                      onClick={() => onTenureUnitSwitch('years')}
                    >
                      Years
                    </button>
                    <button
                      type="button"
                      className={`unit-btn ${tenureUnit === 'months' ? 'is-active' : ''}`}
                      onClick={() => onTenureUnitSwitch('months')}
                    >
                      Months
                    </button>
                  </div>
                  <div className="input-box">
                    <input
                      id="tenureInput"
                      type="number"
                      className="num-input num-input--sm"
                      min={tenureBounds.min}
                      max={tenureBounds.max}
                      step={1}
                      value={tenureDraft}
                      inputMode="numeric"
                      onChange={(e) => {
                        const val = e.target.value;
                        setTenureDraft(val);
                        const parsed = Number(val);
                        if (val.trim() !== '' && Number.isFinite(parsed)) {
                          onTenureValueChange(clamp(Math.round(parsed), tenureBounds.min, tenureBounds.max));
                        }
                      }}
                      onBlur={() => {
                        const parsed = Number(tenureDraft);
                        const fallback = tenureUnit === 'years' ? DEFAULTS.tenureValue : DEFAULTS.tenureValue * 12;
                        const next = Number.isFinite(parsed) && tenureDraft.trim() !== ''
                          ? clamp(Math.round(parsed), tenureBounds.min, tenureBounds.max)
                          : fallback;
                        onTenureValueChange(next);
                        setTenureDraft(String(next));
                      }}
                    />
                    <span className="input-suffix" aria-hidden="true">
                      {tenureUnit === 'years' ? 'Yr' : 'Mo'}
                    </span>
                  </div>
                </div>
              </div>

              <input
                type="range"
                className="range-slider"
                min={tenureBounds.min}
                max={tenureBounds.max}
                step={1}
                value={tenureValue}
                aria-label="Loan tenure slider"
                style={{ background: sliderBackground(tenureValue, tenureBounds.min, tenureBounds.max) }}
                onChange={(e) => onTenureValueChange(Number(e.target.value))}
              />

              <div className="range-meta">
                <span>{tenureUnit === 'years' ? '1 Year' : '1 Month'}</span>
                <span className="amount-words">
                  {tenureMonths} monthly {tenureMonths === 1 ? 'payment' : 'payments'}
                </span>
                <span>{tenureUnit === 'years' ? '30 Years' : '360 Months'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Output Summary */}
        <div className="results-panel" aria-live="polite">
          <div className="emi-hero-box">
            <p className="emi-label">Your Monthly EMI</p>
            <p className="emi-value tabular-nums">{formatINR(emiResult.emi)}</p>
            <p className="emi-subnote">
              for {tenureMonths} {tenureMonths === 1 ? 'month' : 'months'} at {rateLabel}% p.a.
            </p>
          </div>

          <dl className="metrics-grid">
            <div className="metric-card">
              <dt className="metric-dt">Principal</dt>
              <dd className="metric-dd tabular-nums">{formatINR(amount)}</dd>
            </div>
            <div className="metric-card">
              <dt className="metric-dt">Total Interest</dt>
              <dd className="metric-dd metric-dd--interest tabular-nums">{formatINR(emiResult.totalInterest)}</dd>
            </div>
            <div className="metric-card">
              <dt className="metric-dt">Total Payable</dt>
              <dd className="metric-dd tabular-nums">{formatINR(emiResult.totalPayable)}</dd>
            </div>
          </dl>

          <div className="chart-box">
            <div className="donut-wrap" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="donut-svg">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#eef4fb"
                  strokeWidth="16"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#2457a3"
                  strokeWidth="16"
                  strokeDasharray={`${principalLen} ${circumference}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#25a163"
                  strokeWidth="16"
                  strokeDasharray={`${interestLen} ${circumference}`}
                  strokeDashoffset={-principalLen}
                />
              </svg>
              <div className="donut-center">
                <span className="donut-center-label">Interest</span>
                <span className="donut-center-val tabular-nums">{interestPctText}</span>
              </div>
            </div>

            <ul className="legend-list">
              <li className="legend-item">
                <span className="legend-key">
                  <span className="legend-dot legend-dot--principal" />
                  Principal
                </span>
                <span className="legend-pct tabular-nums">{principalPctText}</span>
              </li>
              <li className="legend-item">
                <span className="legend-key">
                  <span className="legend-dot legend-dot--interest" />
                  Total Interest
                </span>
                <span className="legend-pct tabular-nums">{interestPctText}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
