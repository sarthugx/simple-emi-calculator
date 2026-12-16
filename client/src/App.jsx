import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import EmiCalculator from './components/EmiCalculator.jsx';
import Footer from './components/Footer.jsx';
import { DEFAULTS, LIMITS, clamp, calculateEmiClient } from './utils/emi.js';

export default function App() {
  const [amount, setAmount] = useState(DEFAULTS.amount);
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [tenureValue, setTenureValue] = useState(DEFAULTS.tenureValue);
  const [tenureUnit, setTenureUnit] = useState(DEFAULTS.tenureUnit);
  const [serverResult, setServerResult] = useState(null);

  const tenureMonths = tenureUnit === 'years' ? tenureValue * 12 : tenureValue;

  const clientResult = useMemo(
    () => calculateEmiClient(amount, rate, tenureMonths),
    [amount, rate, tenureMonths]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/emi/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ amount, rate, tenureValue, tenureUnit }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setServerResult({
          emi: data.monthlyEmi,
          totalInterest: data.totalInterest,
          totalPayable: data.totalPayable,
        });
      } catch {
        // Fallback to instant client calculation when offline
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [amount, rate, tenureValue, tenureUnit]);

  const emiResult = serverResult || clientResult;

  function handleTenureUnitSwitch(targetUnit) {
    if (tenureUnit === targetUnit) return;
    if (targetUnit === 'months') {
      setTenureValue(clamp(tenureValue * 12, LIMITS.months.min, LIMITS.months.max));
    } else {
      setTenureValue(clamp(Math.max(1, Math.round(tenureValue / 12)), LIMITS.years.min, LIMITS.years.max));
    }
    setTenureUnit(targetUnit);
    setServerResult(null);
  }

  function handleReset() {
    setAmount(DEFAULTS.amount);
    setRate(DEFAULTS.rate);
    setTenureValue(DEFAULTS.tenureValue);
    setTenureUnit(DEFAULTS.tenureUnit);
    setServerResult(null);
  }

  return (
    <div className="app-shell">
      <Header />
      <Hero />
      <main className="container main-content" id="emi-calculator">
        <EmiCalculator
          amount={amount}
          rate={rate}
          tenureValue={tenureValue}
          tenureUnit={tenureUnit}
          tenureMonths={tenureMonths}
          emiResult={emiResult}
          onAmountChange={(val) => {
            setAmount(val);
            setServerResult(null);
          }}
          onRateChange={(val) => {
            setRate(val);
            setServerResult(null);
          }}
          onTenureValueChange={(val) => {
            setTenureValue(val);
            setServerResult(null);
          }}
          onTenureUnitSwitch={handleTenureUnitSwitch}
          onReset={handleReset}
        />
      </main>
      <Footer />
    </div>
  );
}
