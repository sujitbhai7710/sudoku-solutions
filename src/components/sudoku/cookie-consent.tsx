'use client';

import React, { useState } from 'react';

function checkCookieConsent(): boolean {
  if (typeof window !== 'undefined') {
    return !localStorage.getItem('sudokuCookieConsent');
  }
  return false;
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(checkCookieConsent);

  const handleAccept = () => {
    localStorage.setItem('sudokuCookieConsent', 'true');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-300 shadow-lg p-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          This website uses cookies and local storage to save your puzzle data and preferences. By continuing to use this site, you agree to this.
        </p>
        <div className="flex gap-2 shrink-0">
          <button className="cookie-accept-btn" onClick={handleAccept}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
