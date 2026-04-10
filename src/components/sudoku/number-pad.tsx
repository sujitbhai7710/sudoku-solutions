'use client';

import React from 'react';
import { useSudokuStore } from '@/lib/sudoku-store';

export default function NumberPad() {
  const {
    selectedCell,
    editCandidates,
    setCellValue,
    clearCell,
    toggleCandidate,
  } = useSudokuStore();

  const handleNumber = (num: number) => {
    if (!selectedCell) return;
    if (editCandidates) {
      toggleCandidate(num);
    } else {
      setCellValue(num);
    }
  };

  const handleDelete = () => {
    clearCell();
  };

  return (
    <div className="number-pad">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
        <button
          key={num}
          className="number-pad-button"
          onClick={() => handleNumber(num)}
          aria-label={`Number ${num}`}
        >
          {num}
        </button>
      ))}
      <button
        className="number-pad-button delete-btn"
        onClick={handleDelete}
        aria-label="Delete"
        style={{ gridColumn: '2' }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>
    </div>
  );
}
