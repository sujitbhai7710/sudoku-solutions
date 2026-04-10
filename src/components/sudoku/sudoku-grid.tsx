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
    computing,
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
        case 'Simple': return 'linear-gradient(135deg, #bbf7d0, #86efac)';
        case 'Easy': return 'linear-gradient(135deg, #fef08a, #fde047)';
        case 'Medium': return 'linear-gradient(135deg, #fdba74, #fb923c)';
        case 'Hard': return 'linear-gradient(135deg, #fca5a5, #f87171)';
      }
    }

    if (isHintCell(row, col) && cell.value === 0) {
      return 'linear-gradient(135deg, #fef3c7, #fde68a)';
    }
    if (isHintCell(row, col) && cell.value !== 0 && !cell.isGiven) {
      return 'linear-gradient(135deg, #bbf7d0, #86efac)';
    }
    if (isUnitCell(row, col)) {
      return 'linear-gradient(135deg, #e0e7ff, #c7d2fe)';
    }
    if (isSelected(row, col)) {
      return 'linear-gradient(135deg, #e0e7ff, #c7d2fe)';
    }
    if (isSameRowCol(row, col) || isSameBox(row, col)) {
      return 'linear-gradient(135deg, #f5f3ff, #ede9fe)';
    }
    return '#ffffff';
  };

  const getTextColor = (row: number, col: number) => {
    const cell = grid[row][col];
    if (cell.isGiven) return '#1e1b4b';
    if (isHintCell(row, col) && cell.value !== 0) return '#059669';
    return '#4f46e5';
  };

  const getCellClass = (row: number, col: number) => {
    const cell = grid[row][col];
    const classes: string[] = [];

    if (isSelected(row, col)) {
      classes.push('cell-selected');
    } else if (isSameRowCol(row, col) || isSameBox(row, col)) {
      classes.push('cell-same-box');
    }

    if (isHintCell(row, col)) {
      classes.push('cell-hint');
    }

    return classes.join(' ');
  };

  const getValueClass = (row: number, col: number) => {
    const cell = grid[row][col];
    if (cell.isGiven) return 'grid-cell-value given';
    if (isHintCell(row, col) && cell.value !== 0) return 'grid-cell-value hint-value solved';
    return 'grid-cell-value solved';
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
    <div ref={gridRef} tabIndex={0} className={`outline-none ${computing ? 'pointer-events-none opacity-60' : ''}`}>
      {/* Column labels */}
      <div className="flex" style={{ marginLeft: '26px' }}>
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
            const cellClass = getCellClass(r, c);
            const valueClass = getValueClass(r, c);
            const isBorderRight = c === 8 ? 3 : 0;
            const isBorderBottom = r === 8 ? 3 : 0;

            return (
              <div
                key={c}
                className={`border cursor-pointer ${cellClass}`}
                style={{
                  borderLeftWidth: `${bl}px`,
                  borderTopWidth: `${bt}px`,
                  borderRightWidth: `${isBorderRight}px`,
                  borderBottomWidth: `${isBorderBottom}px`,
                  borderColor: '#818cf8',
                  background: bg,
                  transition: 'background 0.15s ease, box-shadow 0.15s ease',
                }}
                onClick={() => setSelectedCell(r, c)}
              >
                <div className="grid-cell-container">
                  {cell.value !== 0 ? (
                    <div
                      className={valueClass}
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
