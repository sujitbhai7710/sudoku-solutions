'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useSudokuStore } from '@/lib/sudoku-store';

const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export default function SudokuGrid() {
  const {
    grid,
    selectedCell,
    editCandidates,
    hintCells,
    hintUnitCells,
    difficultyRatings,
    setSelectedCell,
    setCellValue,
    clearCell,
    toggleCandidate,
    moveSelection,
  } = useSudokuStore();

  const gridRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const key = e.key;
      if (key >= '1' && key <= '9') {
        e.preventDefault();
        if (editCandidates) {
          toggleCandidate(parseInt(key));
        } else {
          setCellValue(parseInt(key));
        }
      } else if (key === 'Delete' || key === 'Backspace') {
        e.preventDefault();
        clearCell();
      } else if (key === 'ArrowUp') {
        e.preventDefault();
        moveSelection(-1, 0);
      } else if (key === 'ArrowDown') {
        e.preventDefault();
        moveSelection(1, 0);
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        moveSelection(0, -1);
      } else if (key === 'ArrowRight') {
        e.preventDefault();
        moveSelection(0, 1);
      }
    },
    [editCandidates, setCellValue, clearCell, toggleCandidate, moveSelection]
  );

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    el.addEventListener('keydown', handleKeyDown as unknown as EventListener);
    return () => el.removeEventListener('keydown', handleKeyDown as unknown as EventListener);
  }, [handleKeyDown]);

  const isHintCell = (row: number, col: number) => hintCells.has(`${row},${col}`);
  const isUnitCell = (row: number, col: number) => hintUnitCells.has(`${row},${col}`);
  const isSelected = (row: number, col: number) =>
    selectedCell?.row === row && selectedCell?.col === col;
  const isSameRowCol = (row: number, col: number) =>
    selectedCell && (selectedCell.row === row || selectedCell.col === col);
  const isSameBox = (row: number, col: number) =>
    selectedCell &&
    Math.floor(selectedCell.row / 3) === Math.floor(row / 3) &&
    Math.floor(selectedCell.col / 3) === Math.floor(col / 3);

  const getCellBgColor = (row: number, col: number) => {
    const cell = grid[row][col];
    const rating = difficultyRatings.get(`${row},${col}`);

    if (rating) {
      switch (rating.difficulty) {
        case 'Simple': return '#90ee90';
        case 'Easy': return '#ffff99';
        case 'Medium': return '#ffb366';
        case 'Hard': return '#ff6666';
      }
    }

    if (isHintCell(row, col) && cell.value === 0) {
      return '#fff599';
    }
    if (isHintCell(row, col) && cell.value !== 0 && !cell.isGiven) {
      return '#90ee90';
    }
    if (isUnitCell(row, col)) {
      return '#d7d7d7';
    }
    if (isSelected(row, col)) {
      return '#B3D4FC';
    }
    if (isSameRowCol(row, col) || isSameBox(row, col)) {
      return '#e8f0fe';
    }
    return '#ffffff';
  };

  const getTextColor = (row: number, col: number) => {
    const cell = grid[row][col];
    if (cell.isGiven) return '#000000';
    if (isHintCell(row, col) && cell.value !== 0) return '#186cb3';
    return '#186cb3';
  };

  const getBorderLeft = (col: number) => (col % 3 === 0 ? 3 : 1);
  const getBorderTop = (row: number) => (row % 3 === 0 ? 3 : 1);

  const handleCandidateClick = (e: React.MouseEvent, row: number, col: number, value: number) => {
    e.stopPropagation();
    if (editCandidates && isSelected(row, col)) {
      toggleCandidate(value);
    } else {
      setSelectedCell(row, col);
    }
  };

  return (
    <div ref={gridRef} tabIndex={0} className="outline-none">
      {/* Column labels */}
      <div className="flex" style={{ marginLeft: '24px' }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className="grid-column-label"
          >
            {i + 1}
          </div>
        ))}
      </div>

      {/* Grid rows */}
      {grid.map((row, r) => (
        <div key={r} className="flex">
          {/* Row label */}
          <div className="grid-row-label">{ROW_LABELS[r]}</div>

          {/* Cells */}
          {row.map((cell, c) => {
            const bg = getCellBgColor(r, c);
            const textColor = getTextColor(r, c);
            const bl = getBorderLeft(c);
            const bt = getBorderTop(r);

            return (
              <div
                key={c}
                className="border cursor-pointer"
                style={{
                  borderLeftWidth: `${bl}px`,
                  borderTopWidth: `${bt}px`,
                  borderRightWidth: c === 8 ? '3px' : '0px',
                  borderBottomWidth: r === 8 ? '3px' : '0px',
                  borderColor: '#194972',
                  background: bg,
                }}
                onClick={() => setSelectedCell(r, c)}
              >
                <div className="grid-cell-container">
                  {cell.value !== 0 ? (
                    <div
                      className="grid-cell-value"
                      style={{ color: textColor }}
                    >
                      {cell.value}
                    </div>
                  ) : (
                    <div className="grid-candidate-container">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                        <div
                          key={n}
                          className={`grid-cell-candidate ${
                            cell.candidates.has(n) ? 'visible' : 'hidden'
                          } ${editCandidates && isSelected(r, c) ? 'clickable' : ''}`}
                          onClick={(e) => handleCandidateClick(e, r, c, n)}
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
