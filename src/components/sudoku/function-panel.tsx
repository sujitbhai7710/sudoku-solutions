'use client';

import React from 'react';
import { useSudokuStore } from '@/lib/sudoku-store';
import { Switch } from '@/components/ui/switch';

export default function FunctionPanel() {
  const {
    editCandidates,
    toggleEditCandidates,
    solvePuzzle,
    solveSingleCell,
    solvePartial,
    checkPuzzle,
    getHint,
    generateCandidates: genCands,
    removeCandidates,
    rateDifficultyAction,
    clearGrid,
    undo,
    message,
    computing,
    computingMessage,
    setShowPreferences,
    setShowLoadDialog,
    setShowSaveDialog,
    setShowSeedDialog,
  } = useSudokuStore();

  return (
    <div className="function-panel">
      {/* Message */}
      <div className="response-message">
        {computing && <span className="computing-spinner" />}
        {computing ? computingMessage : message}
      </div>

      {/* Solve Group */}
      <div className="function-group">
        <div className="function-group-title">Solve</div>
        <div className="function-buttons-grid">
          <button className="function-button" onClick={solveSingleCell} disabled={computing}>
            Solve Cell
          </button>
          <button className="function-button" onClick={solvePuzzle} disabled={computing}>
            Solve
          </button>
          <button className="function-button full-width" onClick={solvePartial} disabled={computing}>
            Solve Partially
          </button>
        </div>
      </div>

      {/* Help Group */}
      <div className="function-group">
        <div className="function-group-title">Help</div>
        <div className="function-buttons-grid">
          <button className="function-button" onClick={checkPuzzle} disabled={computing}>
            Check
          </button>
          <button className="function-button" onClick={rateDifficultyAction} disabled={computing}>
            Rate Difficulty
          </button>
          <button className="function-button full-width" onClick={() => getHint()} disabled={computing}>
            Hint
          </button>
        </div>
      </div>

      {/* Candidates Group */}
      <div className="function-group">
        <div className="function-group-title">Candidates</div>
        <div className="function-buttons-grid">
          <button className="function-button" onClick={genCands} disabled={computing}>
            Generate
          </button>
          <button className="function-button" onClick={removeCandidates}>
            Remove
          </button>
          <div className="full-width flex items-center gap-2 mt-1 px-1">
            <Switch
              checked={editCandidates}
              onCheckedChange={toggleEditCandidates}
              id="edit-candidates"
            />
            <label htmlFor="edit-candidates" className="text-xs font-medium text-gray-600 cursor-pointer">
              Edit Candidates
            </label>
          </div>
        </div>
      </div>

      {/* Puzzle Group */}
      <div className="function-group">
        <div className="function-group-title">Puzzle</div>
        <div className="function-buttons-grid">
          <button className="function-button" onClick={() => setShowLoadDialog(true)}>
            Load
          </button>
          <button className="function-button" onClick={() => setShowSaveDialog(true)}>
            Save
          </button>
          <button className="function-button" onClick={() => setShowSeedDialog(true)}>
            Seed
          </button>
          <button className="function-button" onClick={() => window.print()}>
            Print
          </button>
          <button className="function-button" onClick={clearGrid}>
            Clear
          </button>
          <button className="function-button" onClick={undo}>
            Undo
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className="function-group">
        <div className="function-buttons-grid">
          <button className="function-button full-width" onClick={() => setShowPreferences(true)}>
            Preferences
          </button>
        </div>
      </div>

      {/* Sample Puzzles */}
      <div className="function-group">
        <div className="function-group-title">Sample Puzzles</div>
        <SamplePuzzleButtons />
      </div>
    </div>
  );
}

function SamplePuzzleButtons() {
  const { loadPuzzle } = useSudokuStore();

  const puzzles = {
    Simple: [
      { id: 's1', label: 'Simple 1' },
      { id: 's2', label: 'Simple 2' },
      { id: 's3', label: 'Simple 3' },
    ],
    Easy: [
      { id: 'e1', label: 'Easy 1' },
      { id: 'e2', label: 'Easy 2' },
      { id: 'e3', label: 'Easy 3' },
    ],
    Medium: [
      { id: 'm1', label: 'Medium 1' },
      { id: 'm2', label: 'Medium 2' },
      { id: 'm3', label: 'Medium 3' },
    ],
    Hard: [
      { id: 'h1', label: 'Hard 1' },
      { id: 'h2', label: 'Hard 2' },
      { id: 'h3', label: 'Hard 3' },
    ],
  };

  const puzzleStrings: Record<string, string> = {
    s1: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    s2: '004300209005009001070060043006002087349000010050870600800500107000040090060503002',
    s3: '209003040000090500308500000600017000000620000000093006000005903004020000060800107',
    e1: '003020600900305001001806400008102900700000008006708200002609500800203009005010300',
    e2: '200080300060001000000050407800000601000090000506000003907000005000100000020004600',
    e3: '080004500600002000030700086000500000700080900000001000560002090000700001002500800',
    m1: '200000080000309000000506040000000070508000030000000060205000000901000080000006002',
    m2: '000000000007463800462891003906000207038040000509000406700209061204100030000000000',
    m3: '060000120500003000000070000000500000300040006000007000000060000000400003021000050',
    h1: '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
    h2: '000000000000003085001020000000507000004000100090000005000000800000703000020060000',
    h3: '600120384008409500450830060831005720005000600270001490064080053003506020000294001',
  };

  return (
    <div className="space-y-2.5">
      {Object.entries(puzzles).map(([difficulty, items]) => (
        <div key={difficulty}>
          <div className="text-xs font-semibold text-indigo-500 mb-1.5 tracking-wide">{difficulty}</div>
          <div className="sample-puzzles-scroll">
            <div className="sample-puzzles-row flex flex-wrap gap-1.5">
              {items.map(p => (
                <button
                  key={p.id}
                  className="sample-button"
                  onClick={() => loadPuzzle(puzzleStrings[p.id])}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
