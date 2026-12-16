import React from 'react';

export default function Header() {
  return (
    <header className="site-header">
      <nav className="container nav-bar" aria-label="Brand header">
        <a href="#emi-calculator" className="brand-link" aria-label="Credit Samadhaan — EMI Calculator">
          <img
            src="/assets/credit-samadhaan-logo.png"
            alt="Credit Samadhaan — We Fix Credit Score"
            width="1500"
            height="630"
            className="brand-logo"
          />
        </a>
      </nav>
    </header>
  );
}
