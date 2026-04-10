'use client';

import React from 'react';
import SudokuGrid from '@/components/sudoku/sudoku-grid';
import FunctionPanel from '@/components/sudoku/function-panel';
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
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="site-header">
        <div className="max-w-[1100px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SiteMenu />
            <h1 className="text-white text-xl font-bold">Sudoku Solutions</h1>
          </div>
          <div className="text-white/80 text-sm">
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
              </div>
              <div className="function-section">
                <FunctionPanel />
              </div>
            </div>

            {/* Response message area (mobile) */}
            <div className="response-area-mobile" />

            {/* Bottom section: FAQ + Comments */}
            <div className="bottom-layout mt-6">
              <div className="flex-1 mr-4">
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
      <footer className="bg-gray-200 py-4 mt-auto">
        <div className="max-w-[1100px] mx-auto px-4 text-center">
          <p className="text-sm text-gray-600">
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
