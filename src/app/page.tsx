'use client';

import React from 'react';
import SudokuGrid from '@/components/sudoku/sudoku-grid';
import FunctionPanel from '@/components/sudoku/function-panel';
import NumberPad from '@/components/sudoku/number-pad';
import PreferencesDialog from '@/components/sudoku/preferences-dialog';
import LoadDialog from '@/components/sudoku/load-dialog';
import SaveDialog from '@/components/sudoku/save-dialog';
import SeedDialog from '@/components/sudoku/seed-dialog';
import FAQSection from '@/components/sudoku/faq-section';
import CommentSection from '@/components/sudoku/comment-section';
import CookieConsent from '@/components/sudoku/cookie-consent';
import SiteMenu from '@/components/sudoku/site-menu';

export default function SudokuPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Animated Background */}
      <div className="app-bg" aria-hidden="true" />

      {/* Header */}
      <header className="site-header">
        <div className="max-w-[1100px] mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SiteMenu />
            <div className="flex items-center gap-2.5">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="1" y="1" width="26" height="26" rx="5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5"/>
                <rect x="1" y="1" width="26" height="8" rx="1" stroke="rgba(255,255,255,0.85)" strokeWidth="0" fill="rgba(255,255,255,0.15)"/>
                <rect x="1" y="10" width="8" height="8" rx="0" stroke="rgba(255,255,255,0.85)" strokeWidth="0" fill="rgba(255,255,255,0.08)"/>
                <rect x="10" y="10" width="8" height="8" rx="0" stroke="rgba(255,255,255,0.85)" strokeWidth="0" fill="rgba(255,255,255,0.08)"/>
                <line x1="10" y1="1" x2="10" y2="27" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
                <line x1="19" y1="1" x2="19" y2="27" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
                <line x1="1" y1="10" x2="27" y2="10" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
                <line x1="1" y1="19" x2="27" y2="19" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
              </svg>
              <h1 className="header-title">Sudoku Solutions</h1>
            </div>
          </div>
          <div className="header-subtitle">
            Solver &amp; Helper
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-[1100px] mx-auto px-4 py-6">
          <div className="content-box">
            {/* Top section: Grid + Function Panel */}
            <div className="main-layout">
              <div className="grid-section">
                <SudokuGrid />
                {/* Number Pad - visible only on mobile */}
                <NumberPad />
              </div>
              <div className="function-section">
                <FunctionPanel />
              </div>
            </div>

            {/* Bottom section: FAQ + Comments */}
            <div className="bottom-layout mt-6">
              <div className="flex-1">
                <FAQSection />
              </div>
              <div className="w-full max-w-sm">
                <CommentSection />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="site-footer mt-auto">
        <div className="site-footer-gradient-line" />
        <div className="max-w-[1100px] mx-auto px-4 py-4 text-center">
          <p className="text-sm text-gray-600 font-medium">
            Sudoku Solutions &mdash; Free online Sudoku Solver &amp; Helper
          </p>
          <p className="text-xs text-gray-400 mt-1">
            &copy; 2024 Sudoku Solutions. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Dialogs */}
      <PreferencesDialog />
      <LoadDialog />
      <SaveDialog />
      <SeedDialog />
      <CookieConsent />
    </div>
  );
}
