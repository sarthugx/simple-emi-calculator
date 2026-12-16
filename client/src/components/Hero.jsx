import React from 'react';

export default function Hero() {
  return (
    <section className="hero-header">
      <div className="hero-orb" aria-hidden="true" />
      <div className="container hero-inner">
        <p className="hero-eyebrow">Loan planning tool</p>
        <h1 className="hero-title">Simple EMI Calculator</h1>
        <p className="hero-subtitle">
          Enter your loan amount, annual interest rate, and tenure to calculate your monthly EMI.
        </p>
      </div>
    </section>
  );
}
