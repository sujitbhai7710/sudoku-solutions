import { create } from 'zustand';
import {
  Grid,
  SudokuCell,
  HintResult,
  DifficultyRating,
  TechniquePreferences,
  DEFAULT_PREFERENCES,
} from './sudoku-types';
import {
  cloneGrid,
  parseGridString,
  gridToString,
  generateCandidates,
  solveWithBacktracking,
  validateGrid,
  findHint,
  applyHint,
  solvePartially,
  rateDifficulty,
  solveCell as solveCellFn,
} from './sudoku-solver';

interface UndoState {
  grid: Grid;
  message: string;
}

interface SudokuState {
  grid: Grid;
  selectedCell: { row: number; col: number } | null;
  editCandidates: boolean;
  hintCells: Set<string>;
  hintUnitCells: Set<string>;
  difficultyRatings: Map<string, { difficulty: string; technique: string }>;
  preferences: TechniquePreferences;
  message: string;
  undoStack: UndoState[];
  showPreferences: boolean;
  showLoadDialog: boolean;
  showSaveDialog: boolean;
  showSeedDialog: boolean;

  // Actions
  setSelectedCell: (row: number, col: number) => void;
  setCellValue: (value: number) => void;
  clearCell: () => void;
  toggleCandidate: (value: number) => void;
  toggleEditCandidates: () => void;
  solvePuzzle: () => void;
  solveSingleCell: () => void;
  solvePartial: () => void;
  checkPuzzle: () => string;
  getHint: () => HintResult | null;
  generateCandidates: () => void;
  removeCandidates: () => void;
  clearHintHighlights: () => void;
  rateDifficultyAction: () => void;
  clearGrid: () => void;
  undo: () => void;
  loadPuzzle: (puzzle: string) => void;
  seedPuzzle: (str: string) => void;
  savePuzzle: (id: string, comment: string) => void;
  loadSavedPuzzle: (id: string) => boolean;
  getSavedPuzzles: () => { id: string; comment: string; timestamp: number }[];
  setPreferences: (prefs: TechniquePreferences) => void;
  setMessage: (msg: string) => void;
  setShowPreferences: (show: boolean) => void;
  setShowLoadDialog: (show: boolean) => void;
  setShowSaveDialog: (show: boolean) => void;
  setShowSeedDialog: (show: boolean) => void;
  moveSelection: (dr: number, dc: number) => void;
}

function createEmptyGrid(): Grid {
  const grid: Grid = [];
  for (let r = 0; r < 9; r++) {
    const row: SudokuCell[] = [];
    for (let c = 0; c < 9; c++) {
      row.push({
        value: 0 as SudokuCell['value'],
        candidates: new Set<number>(),
        isGiven: false,
        row: r,
        col: c,
      });
    }
    grid.push(row);
  }
  return grid;
}

function pushUndo(state: SudokuState, message: string): Grid {
  const oldGrid = cloneGrid(state.grid);
  const newStack = [...state.undoStack, { grid: oldGrid, message }];
  if (newStack.length > 100) newStack.shift();
  (state as unknown as { undoStack: UndoState[] }).undoStack = newStack;
  return oldGrid;
}

export const useSudokuStore = create<SudokuState>((set, get) => ({
  grid: createEmptyGrid(),
  selectedCell: null,
  editCandidates: false,
  hintCells: new Set<string>(),
  hintUnitCells: new Set<string>(),
  difficultyRatings: new Map(),
  preferences: DEFAULT_PREFERENCES,
  message: 'Welcome to Sudoku Solver. Enter a puzzle or load a sample.',
  undoStack: [],
  showPreferences: false,
  showLoadDialog: false,
  showSaveDialog: false,
  showSeedDialog: false,

  setSelectedCell: (row, col) => set({ selectedCell: { row, col } }),

  setCellValue: (value) => {
    const { selectedCell, editCandidates, grid } = get();
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (grid[row][col].isGiven) return;

    if (editCandidates) {
      // Toggle candidate
      const newGrid = cloneGrid(grid);
      if (newGrid[row][col].value !== 0) {
        newGrid[row][col].value = 0 as SudokuCell['value'];
      }
      if (newGrid[row][col].candidates.has(value)) {
        newGrid[row][col].candidates.delete(value);
      } else {
        newGrid[row][col].candidates.add(value);
      }
      pushUndo(get(), `Set value`);
      set({ grid: newGrid });
    } else {
      // Set value
      const newGrid = cloneGrid(grid);
      newGrid[row][col].value = value as SudokuCell['value'];
      newGrid[row][col].candidates = new Set<number>();
      // Remove value from peers' candidates
      const peers = [
        ...Array.from({ length: 9 }, (_, i) => ({ row, col: i })),
        ...Array.from({ length: 9 }, (_, i) => ({ row: i, col })),
      ].filter(p => !(p.row === row && p.col === col));
      const br = Math.floor(row / 3) * 3;
      const bc = Math.floor(col / 3) * 3;
      for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
          if (!(r === row && c === col)) {
            peers.push({ row: r, col: c });
          }
        }
      }
      const uniquePeers = [...new Map(peers.map(p => [`${p.row},${p.col}`, p])).values()];
      for (const p of uniquePeers) {
        newGrid[p.row][p.col].candidates.delete(value);
      }
      pushUndo(get(), `Set value ${value}`);
      set({ grid: newGrid, hintCells: new Set(), hintUnitCells: new Set(), difficultyRatings: new Map() });
    }
  },

  clearCell: () => {
    const { selectedCell, grid } = get();
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (grid[row][col].isGiven) return;
    const newGrid = cloneGrid(grid);
    newGrid[row][col].value = 0 as SudokuCell['value'];
    newGrid[row][col].candidates = new Set<number>();
    pushUndo(get(), 'Clear cell');
    set({ grid: newGrid, hintCells: new Set(), hintUnitCells: new Set(), difficultyRatings: new Map() });
  },

  toggleCandidate: (value) => {
    const { selectedCell, grid } = get();
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (grid[row][col].isGiven) return;
    const newGrid = cloneGrid(grid);
    if (newGrid[row][col].value !== 0) return;
    if (newGrid[row][col].candidates.has(value)) {
      newGrid[row][col].candidates.delete(value);
    } else {
      newGrid[row][col].candidates.add(value);
    }
    pushUndo(get(), `Toggle candidate ${value}`);
    set({ grid: newGrid });
  },

  toggleEditCandidates: () => set(s => ({ editCandidates: !s.editCandidates })),

  solvePuzzle: () => {
    const { grid } = get();
    const solutions = solveWithBacktracking(grid, 1);
    if (solutions.length === 0) {
      set({ message: 'No solution found. Puzzle may be invalid.' });
      return;
    }
    pushUndo(get(), 'Solve puzzle');
    set({ grid: solutions[0], message: 'Puzzle solved!', hintCells: new Set(), hintUnitCells: new Set(), difficultyRatings: new Map() });
  },

  solveSingleCell: () => {
    const { selectedCell, grid } = get();
    if (!selectedCell) {
      set({ message: 'Please select a cell first.' });
      return;
    }
    if (grid[selectedCell.row][selectedCell.col].isGiven) {
      set({ message: 'This cell is a given value.' });
      return;
    }
    if (grid[selectedCell.row][selectedCell.col].value !== 0) {
      set({ message: 'This cell already has a value.' });
      return;
    }
    const result = solveCellFn(grid, selectedCell.row, selectedCell.col);
    if (result.value) {
      const newGrid = cloneGrid(grid);
      newGrid[selectedCell.row][selectedCell.col].value = result.value as SudokuCell['value'];
      newGrid[selectedCell.row][selectedCell.col].candidates = new Set<number>();
      pushUndo(get(), 'Solve cell');
      const hintCells = new Set<string>();
      hintCells.add(`${selectedCell.row},${selectedCell.col}`);
      set({ grid: newGrid, message: result.message, hintCells, hintUnitCells: new Set() });
    } else {
      set({ message: result.message });
    }
  },

  solvePartial: () => {
    const { grid, preferences } = get();
    const result = solvePartially(grid, preferences);
    pushUndo(get(), 'Solve partially');
    set({ grid: result.grid, message: result.message, hintCells: new Set(), hintUnitCells: new Set(), difficultyRatings: new Map() });
  },

  checkPuzzle: () => {
    const { grid } = get();
    const result = validateGrid(grid);
    set({ message: result.message });
    return result.message;
  },

  getHint: () => {
    const { grid, preferences } = get();
    const hint = findHint(grid, preferences);
    if (hint) {
      const hintCells = new Set<string>();
      const hintUnitCells = new Set<string>();
      if (hint.solvedCell) {
        hintCells.add(`${hint.solvedCell.row},${hint.solvedCell.col}`);
      }
      if (hint.eliminatedCandidates) {
        for (const { row, col } of hint.eliminatedCandidates) {
          hintCells.add(`${row},${col}`);
        }
      }
      if (hint.unitCells) {
        for (const { row, col } of hint.unitCells) {
          hintUnitCells.add(`${row},${col}`);
        }
      }
      set({ hintCells, hintUnitCells, message: hint.message });
      return hint;
    }
    set({ message: 'No hint available. Try generating candidates first.' });
    return null;
  },

  generateCandidates: () => {
    const { grid } = get();
    const newGrid = generateCandidates(grid);
    pushUndo(get(), 'Generate candidates');
    set({ grid: newGrid, message: 'Candidates generated.', hintCells: new Set(), hintUnitCells: new Set(), difficultyRatings: new Map() });
  },

  removeCandidates: () => {
    const { grid } = get();
    const newGrid = cloneGrid(grid);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        newGrid[r][c].candidates = new Set<number>();
      }
    }
    pushUndo(get(), 'Remove candidates');
    set({ grid: newGrid, message: 'All candidates removed.', difficultyRatings: new Map() });
  },

  clearHintHighlights: () => set({ hintCells: new Set(), hintUnitCells: new Set() }),

  rateDifficultyAction: () => {
    const { grid } = get();
    const ratings = rateDifficulty(grid);
    const map = new Map<string, { difficulty: string; technique: string }>();
    for (const r of ratings) {
      map.set(`${r.row},${r.col}`, { difficulty: r.difficulty, technique: r.technique });
    }
    set({ difficultyRatings: map, message: `Rated ${ratings.length} cells. Colors: Simple=green, Easy=yellow, Medium=orange, Hard=red.` });
  },

  clearGrid: () => {
    pushUndo(get(), 'Clear grid');
    set({
      grid: createEmptyGrid(),
      selectedCell: null,
      hintCells: new Set(),
      hintUnitCells: new Set(),
      difficultyRatings: new Map(),
      message: 'Grid cleared.',
    });
  },

  undo: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) {
      set({ message: 'Nothing to undo.' });
      return;
    }
    const lastState = undoStack[undoStack.length - 1];
    const newStack = undoStack.slice(0, -1);
    set({
      grid: lastState.grid,
      undoStack: newStack,
      message: `Undone: ${lastState.message}`,
      hintCells: new Set(),
      hintUnitCells: new Set(),
      difficultyRatings: new Map(),
    });
  },

  loadPuzzle: (puzzle: string) => {
    const grid = parseGridString(puzzle);
    pushUndo(get(), 'Load puzzle');
    set({
      grid,
      selectedCell: null,
      hintCells: new Set(),
      hintUnitCells: new Set(),
      difficultyRatings: new Map(),
      message: 'Puzzle loaded.',
    });
  },

  seedPuzzle: (str: string) => {
    if (str.length !== 81) {
      set({ message: 'Invalid seed: must be exactly 81 characters.' });
      return;
    }
    if (!/^[0-9]{81}$/.test(str)) {
      set({ message: 'Invalid seed: must contain only digits 0-9.' });
      return;
    }
    get().loadPuzzle(str);
  },

  savePuzzle: (id: string, comment: string) => {
    const { grid } = get();
    const str = gridToString(grid);
    let saves: { id: string; grid: string; comment: string; timestamp: number }[] = [];
    try {
      saves = JSON.parse(localStorage.getItem('sudokuSaves') || '[]');
    } catch { /* empty */ }
    const existing = saves.findIndex(s => s.id === id);
    const entry = { id, grid: str, comment, timestamp: Date.now() };
    if (existing >= 0) {
      saves[existing] = entry;
    } else {
      saves.push(entry);
    }
    localStorage.setItem('sudokuSaves', JSON.stringify(saves));
    set({ message: `Puzzle saved with ID: ${id}`, showSaveDialog: false });
  },

  loadSavedPuzzle: (id: string) => {
    let saves: { id: string; grid: string; comment: string; timestamp: number }[] = [];
    try {
      saves = JSON.parse(localStorage.getItem('sudokuSaves') || '[]');
    } catch { /* empty */ }
    const entry = saves.find(s => s.id === id);
    if (entry) {
      get().loadPuzzle(entry.grid);
      set({ showLoadDialog: false });
      return true;
    }
    set({ message: `Puzzle not found: ${id}` });
    return false;
  },

  getSavedPuzzles: () => {
    if (typeof window === 'undefined') return [];
    try {
      const saves: { id: string; grid: string; comment: string; timestamp: number }[] =
        JSON.parse(localStorage.getItem('sudokuSaves') || '[]');
      return saves.map(s => ({ id: s.id, comment: s.comment, timestamp: s.timestamp }));
    } catch {
      return [];
    }
  },

  setPreferences: (prefs) => set({ preferences: prefs }),

  setMessage: (msg) => set({ message: msg }),

  setShowPreferences: (show) => set({ showPreferences: show }),
  setShowLoadDialog: (show) => set({ showLoadDialog: show }),
  setShowSaveDialog: (show) => set({ showSaveDialog: show }),
  setShowSeedDialog: (show) => set({ showSeedDialog: show }),

  moveSelection: (dr, dc) => {
    const { selectedCell } = get();
    if (!selectedCell) {
      set({ selectedCell: { row: 0, col: 0 } });
      return;
    }
    const newRow = Math.max(0, Math.min(8, selectedCell.row + dr));
    const newCol = Math.max(0, Math.min(8, selectedCell.col + dc));
    set({ selectedCell: { row: newRow, col: newCol } });
  },
}));
