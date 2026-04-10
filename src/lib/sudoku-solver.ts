import {
  Grid,
  SudokuCell,
  HintResult,
  DifficultyRating,
  CheckResult,
  TechniqueName,
  TechniquePreferences,
  TECHNIQUE_DIFFICULTY,
} from './sudoku-types';

// ==================== UTILITY FUNCTIONS ====================

function cloneGrid(grid: Grid): Grid {
  return grid.map(row =>
    row.map(cell => ({
      ...cell,
      candidates: new Set(cell.candidates),
    }))
  );
}

function parseGridString(str: string): Grid {
  const grid: Grid = [];
  for (let r = 0; r < 9; r++) {
    const row: SudokuCell[] = [];
    for (let c = 0; c < 9; c++) {
      const val = parseInt(str[r * 9 + c]) || 0;
      row.push({
        value: val as SudokuCell['value'],
        candidates: new Set<number>(),
        isGiven: val !== 0,
        row: r,
        col: c,
      });
    }
    grid.push(row);
  }
  return grid;
}

function gridToString(grid: Grid): string {
  let s = '';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      s += grid[r][c].value;
    }
  }
  return s;
}

function getPeers(row: number, col: number): { row: number; col: number }[] {
  const peers: { row: number; col: number }[] = [];
  for (let i = 0; i < 9; i++) {
    if (i !== col) peers.push({ row, col: i });
    if (i !== row) peers.push({ row: i, col });
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (r !== row || c !== col) {
        if (!peers.some(p => p.row === r && p.col === c)) {
          peers.push({ row: r, col: c });
        }
      }
    }
  }
  return peers;
}

function getRowCells(grid: Grid, row: number): SudokuCell[] {
  return grid[row];
}

function getColCells(grid: Grid, col: number): SudokuCell[] {
  return grid.map(row => row[col]);
}

function getBoxCells(grid: Grid, row: number, col: number): SudokuCell[] {
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  const cells: SudokuCell[] = [];
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      cells.push(grid[r][c]);
    }
  }
  return cells;
}

function generateCandidates(grid: Grid): Grid {
  const g = cloneGrid(grid);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (g[r][c].value === 0) {
        g[r][c].candidates = new Set<number>();
        const peers = getPeers(r, c);
        for (let n = 1; n <= 9; n++) {
          let conflict = false;
          for (const p of peers) {
            if (g[p.row][p.col].value === n) {
              conflict = true;
              break;
            }
          }
          if (!conflict) {
            g[r][c].candidates.add(n);
          }
        }
      } else {
        g[r][c].candidates = new Set<number>();
      }
    }
  }
  return g;
}

function eliminateCandidate(grid: Grid, row: number, col: number, val: number): boolean {
  if (grid[row][col].candidates.has(val)) {
    grid[row][col].candidates.delete(val);
    return true;
  }
  return false;
}

function setCellValue(grid: Grid, row: number, col: number, val: number): void {
  grid[row][col].value = val as SudokuCell['value'];
  grid[row][col].candidates = new Set<number>();
  // Remove from peers
  const peers = getPeers(row, col);
  for (const p of peers) {
    eliminateCandidate(grid, p.row, p.col, val);
  }
}

// ==================== VALIDATION ====================

export function validateGrid(grid: Grid): CheckResult {
  // Check for conflicts
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c].value;
      if (val === 0) continue;
      const peers = getPeers(r, c);
      for (const p of peers) {
        if (grid[p.row][p.col].value === val) {
          return { valid: false, solvable: false, unique: false, message: 'Invalid puzzle: conflicting values found.' };
        }
      }
    }
  }

  const countEmpty = grid.flat().filter(c => c.value === 0).length;
  if (countEmpty === 0) {
    return { valid: true, solvable: true, unique: true, message: 'Puzzle is already solved.' };
  }

  // Check solvability
  const solution = solveWithBacktracking(grid);
  if (!solution) {
    return { valid: true, solvable: false, unique: false, message: 'Puzzle is valid but has no solution.' };
  }

  // Check uniqueness
  const solution2 = solveWithBacktracking(grid, 2);
  if (solution2.length > 1) {
    return { valid: true, solvable: true, unique: false, message: 'Puzzle has multiple solutions.' };
  }

  return { valid: true, solvable: true, unique: true, message: 'Puzzle is valid and has a unique solution.' };
}

// ==================== BACKTRACKING SOLVER ====================

export function solveWithBacktracking(grid: Grid, maxSolutions = 1): Grid[] {
  const solutions: Grid[] = [];
  const g = cloneGrid(grid);

  function solve(): boolean {
    // Find first empty cell
    let minCandidates = 10;
    let bestR = -1, bestC = -1;

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c].value === 0) {
          // Compute candidates for this cell
          const peers = getPeers(r, c);
          const cands = new Set<number>();
          for (let n = 1; n <= 9; n++) {
            let conflict = false;
            for (const p of peers) {
              if (g[p.row][p.col].value === n) { conflict = true; break; }
            }
            if (!conflict) cands.add(n);
          }
          if (cands.size === 0) return false;
          if (cands.size < minCandidates) {
            minCandidates = cands.size;
            bestR = r;
            bestC = c;
            g[r][c].candidates = cands;
          }
        }
      }
    }

    if (bestR === -1) {
      // Puzzle is solved
      solutions.push(cloneGrid(g));
      return solutions.length >= maxSolutions;
    }

    const candidates = Array.from(g[bestR][bestC].candidates);
    for (const val of candidates) {
      const saved = cloneGrid(g);
      setCellValue(g, bestR, bestC, val);
      if (solve()) return true;
      // Restore
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          g[r][c] = saved[r][c];
        }
      }
    }
    return false;
  }

  solve();
  return solutions;
}

// ==================== TECHNIQUE SOLVERS ====================

interface TechniqueResult {
  technique: TechniqueName;
  solvedCells: { row: number; col: number; value: number }[];
  eliminated: { row: number; col: number; candidate: number }[];
  unitCells: { row: number; col: number }[];
  message: string;
}

// --- Naked Single ---
function findNakedSingles(grid: Grid): TechniqueResult | null {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].value === 0 && grid[r][c].candidates.size === 1) {
        const val = Array.from(grid[r][c].candidates)[0];
        return {
          technique: 'nakedSingle',
          solvedCells: [{ row: r, col: c, value: val }],
          eliminated: [],
          unitCells: [],
          message: `Naked Single: Cell R${r + 1}C${c + 1} has only one candidate ${val}.`,
        };
      }
    }
  }
  return null;
}

// --- Hidden Single ---
function findHiddenSingles(grid: Grid): TechniqueResult | null {
  // Check rows
  for (let r = 0; r < 9; r++) {
    for (let n = 1; n <= 9; n++) {
      const positions: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (grid[r][c].value === n) { positions.length = 0; break; }
        if (grid[r][c].candidates.has(n)) positions.push(c);
      }
      if (positions.length === 1) {
        const c = positions[0];
        return {
          technique: 'hiddenSingle',
          solvedCells: [{ row: r, col: c, value: n }],
          eliminated: [],
          unitCells: [],
          message: `Hidden Single: Row ${r + 1} - ${n} can only go in column ${c + 1}.`,
        };
      }
    }
  }

  // Check cols
  for (let c = 0; c < 9; c++) {
    for (let n = 1; n <= 9; n++) {
      const positions: number[] = [];
      for (let r = 0; r < 9; r++) {
        if (grid[r][c].value === n) { positions.length = 0; break; }
        if (grid[r][c].candidates.has(n)) positions.push(r);
      }
      if (positions.length === 1) {
        const r = positions[0];
        return {
          technique: 'hiddenSingle',
          solvedCells: [{ row: r, col: c, value: n }],
          eliminated: [],
          unitCells: [],
          message: `Hidden Single: Column ${c + 1} - ${n} can only go in row ${r + 1}.`,
        };
      }
    }
  }

  // Check boxes
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      for (let n = 1; n <= 9; n++) {
        const positions: { row: number; col: number }[] = [];
        let found = false;
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            if (grid[r][c].value === n) { found = true; break; }
            if (grid[r][c].candidates.has(n)) positions.push({ row: r, col: c });
          }
          if (found) break;
        }
        if (!found && positions.length === 1) {
          const { row: r, col: c } = positions[0];
          return {
            technique: 'hiddenSingle',
            solvedCells: [{ row: r, col: c, value: n }],
            eliminated: [],
            unitCells: [],
            message: `Hidden Single: Box ${Math.floor(br / 3) * 3 + bc / 3 + 1} - ${n} can only go at R${r + 1}C${c + 1}.`,
          };
        }
      }
    }
  }
  return null;
}

// --- Naked Pairs ---
function findNakedPairs(grid: Grid): TechniqueResult | null {
  // Rows
  for (let r = 0; r < 9; r++) {
    const emptyCells = getRowCells(grid, r).filter(c => c.value === 0 && c.candidates.size === 2);
    for (let i = 0; i < emptyCells.length; i++) {
      for (let j = i + 1; j < emptyCells.length; j++) {
        const c1 = emptyCells[i], c2 = emptyCells[j];
        const set1 = new Set(c1.candidates), set2 = new Set(c2.candidates);
        if (set1.size === 2 && set2.size === 2 && [...set1].every(v => set2.has(v))) {
          const vals = [...set1];
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (let c = 0; c < 9; c++) {
            if (grid[r][c].value === 0 && c !== c1.col && c !== c2.col) {
              for (const v of vals) {
                if (grid[r][c].candidates.has(v)) {
                  eliminated.push({ row: r, col: c, candidate: v });
                }
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'nakedPair',
              solvedCells: [],
              eliminated,
              unitCells: [{ row: r, col: c1.col }, { row: r, col: c2.col }],
              message: `Naked Pair: Row ${r + 1} - {${vals[0]},${vals[1]}} in columns ${c1.col + 1} and ${c2.col + 1}.`,
            };
          }
        }
      }
    }
  }

  // Columns
  for (let c = 0; c < 9; c++) {
    const emptyCells = getColCells(grid, c).filter(cell => cell.value === 0 && cell.candidates.size === 2);
    for (let i = 0; i < emptyCells.length; i++) {
      for (let j = i + 1; j < emptyCells.length; j++) {
        const c1 = emptyCells[i], c2 = emptyCells[j];
        const set1 = new Set(c1.candidates), set2 = new Set(c2.candidates);
        if (set1.size === 2 && set2.size === 2 && [...set1].every(v => set2.has(v))) {
          const vals = [...set1];
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (let r = 0; r < 9; r++) {
            if (grid[r][c].value === 0 && r !== c1.row && r !== c2.row) {
              for (const v of vals) {
                if (grid[r][c].candidates.has(v)) {
                  eliminated.push({ row: r, col: c, candidate: v });
                }
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'nakedPair',
              solvedCells: [],
              eliminated,
              unitCells: [{ row: c1.row, col: c }, { row: c2.row, col: c }],
              message: `Naked Pair: Column ${c + 1} - {${vals[0]},${vals[1]}} in rows ${c1.row + 1} and ${c2.row + 1}.`,
            };
          }
        }
      }
    }
  }

  // Boxes
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const boxCells = getBoxCells(grid, br, bc).filter(c => c.value === 0 && c.candidates.size === 2);
      for (let i = 0; i < boxCells.length; i++) {
        for (let j = i + 1; j < boxCells.length; j++) {
          const c1 = boxCells[i], c2 = boxCells[j];
          const set1 = new Set(c1.candidates), set2 = new Set(c2.candidates);
          if (set1.size === 2 && set2.size === 2 && [...set1].every(v => set2.has(v))) {
            const vals = [...set1];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (let r = br; r < br + 3; r++) {
              for (let cc = bc; cc < bc + 3; cc++) {
                if (grid[r][cc].value === 0 && (r !== c1.row || cc !== c1.col) && (r !== c2.row || cc !== c2.col)) {
                  for (const v of vals) {
                    if (grid[r][cc].candidates.has(v)) {
                      eliminated.push({ row: r, col: cc, candidate: v });
                    }
                  }
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'nakedPair',
                solvedCells: [],
                eliminated,
                unitCells: [{ row: c1.row, col: c1.col }, { row: c2.row, col: c2.col }],
                message: `Naked Pair: Box - {${vals[0]},${vals[1]}} at R${c1.row + 1}C${c1.col + 1} and R${c2.row + 1}C${c2.col + 1}.`,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

// --- Hidden Pairs ---
function findHiddenPairs(grid: Grid): TechniqueResult | null {
  // Rows
  for (let r = 0; r < 9; r++) {
    const emptyCells = getRowCells(grid, r).filter(c => c.value === 0);
    for (let n1 = 1; n1 <= 8; n1++) {
      for (let n2 = n1 + 1; n2 <= 9; n2++) {
        const pos1 = emptyCells.filter(c => c.candidates.has(n1));
        const pos2 = emptyCells.filter(c => c.candidates.has(n2));
        const common = pos1.filter(c1 => pos2.some(c2 => c1.col === c2.col));
        if (common.length === 2 && pos1.length === 2 && pos2.length === 2) {
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (const cell of common) {
            for (const v of cell.candidates) {
              if (v !== n1 && v !== n2) {
                eliminated.push({ row: cell.row, col: cell.col, candidate: v });
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'hiddenPair',
              solvedCells: [],
              eliminated,
              unitCells: common.map(c => ({ row: c.row, col: c.col })),
              message: `Hidden Pair: Row ${r + 1} - {${n1},${n2}} only in columns ${common[0].col + 1} and ${common[1].col + 1}.`,
            };
          }
        }
      }
    }
  }

  // Columns
  for (let c = 0; c < 9; c++) {
    const emptyCells = getColCells(grid, c).filter(cell => cell.value === 0);
    for (let n1 = 1; n1 <= 8; n1++) {
      for (let n2 = n1 + 1; n2 <= 9; n2++) {
        const pos1 = emptyCells.filter(cell => cell.candidates.has(n1));
        const pos2 = emptyCells.filter(cell => cell.candidates.has(n2));
        const common = pos1.filter(c1 => pos2.some(c2 => c1.row === c2.row));
        if (common.length === 2 && pos1.length === 2 && pos2.length === 2) {
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (const cell of common) {
            for (const v of cell.candidates) {
              if (v !== n1 && v !== n2) {
                eliminated.push({ row: cell.row, col: cell.col, candidate: v });
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'hiddenPair',
              solvedCells: [],
              eliminated,
              unitCells: common.map(c => ({ row: c.row, col: c.col })),
              message: `Hidden Pair: Column ${c + 1} - {${n1},${n2}} only in rows ${common[0].row + 1} and ${common[1].row + 1}.`,
            };
          }
        }
      }
    }
  }

  // Boxes
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const boxCells = getBoxCells(grid, br, bc).filter(c => c.value === 0);
      for (let n1 = 1; n1 <= 8; n1++) {
        for (let n2 = n1 + 1; n2 <= 9; n2++) {
          const pos1 = boxCells.filter(c => c.candidates.has(n1));
          const pos2 = boxCells.filter(c => c.candidates.has(n2));
          const common = pos1.filter(c1 => pos2.some(c2 => c1.row === c2.row && c1.col === c2.col));
          if (common.length === 2 && pos1.length === 2 && pos2.length === 2) {
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (const cell of common) {
              for (const v of cell.candidates) {
                if (v !== n1 && v !== n2) {
                  eliminated.push({ row: cell.row, col: cell.col, candidate: v });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'hiddenPair',
                solvedCells: [],
                eliminated,
                unitCells: common.map(c => ({ row: c.row, col: c.col })),
                message: `Hidden Pair: Box - {${n1},${n2}} at R${common[0].row + 1}C${common[0].col + 1} and R${common[1].row + 1}C${common[1].col + 1}.`,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

// --- Pointing Pairs/Triples ---
function findPointingPairs(grid: Grid): TechniqueResult | null {
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      for (let n = 1; n <= 9; n++) {
        const positions: { row: number; col: number }[] = [];
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            if (grid[r][c].candidates.has(n)) positions.push({ row: r, col: c });
          }
        }
        if (positions.length >= 2 && positions.length <= 3) {
          // Check if all in same row
          const rows = [...new Set(positions.map(p => p.row))];
          if (rows.length === 1) {
            const row = rows[0];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (let c = 0; c < 9; c++) {
              if (c < bc || c >= bc + 3) {
                if (grid[row][c].candidates.has(n)) {
                  eliminated.push({ row, col: c, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'pointingPair',
                solvedCells: [],
                eliminated,
                unitCells: positions,
                message: `Pointing Pair: Box - ${n} in row ${row + 1} eliminates from other columns.`,
              };
            }
          }
          // Check if all in same col
          const cols = [...new Set(positions.map(p => p.col))];
          if (cols.length === 1) {
            const col = cols[0];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (let r = 0; r < 9; r++) {
              if (r < br || r >= br + 3) {
                if (grid[r][col].candidates.has(n)) {
                  eliminated.push({ row: r, col, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'pointingPair',
                solvedCells: [],
                eliminated,
                unitCells: positions,
                message: `Pointing Pair: Box - ${n} in column ${col + 1} eliminates from other rows.`,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

// --- Naked Triple ---
function findNakedTriples(grid: Grid): TechniqueResult | null {
  type TCell = { value: number; row: number; col: number; candidates: Set<number> };
  
  function findInUnit(cells: TCell[], unitName: string): TechniqueResult | null {
    const empty = cells.filter(c => c.value === 0 && c.candidates.size >= 2 && c.candidates.size <= 3);
    for (let i = 0; i < empty.length; i++) {
      for (let j = i + 1; j < empty.length; j++) {
        for (let k = j + 1; k < empty.length; k++) {
          const union = new Set([...empty[i].candidates, ...empty[j].candidates, ...empty[k].candidates]);
          if (union.size === 3) {
            const vals = [...union];
            const tripleCells = [empty[i], empty[j], empty[k]];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (const c of cells) {
              if (c.value === 0 && !tripleCells.some(tc => tc.row === c.row && tc.col === c.col)) {
                for (const v of vals) {
                  if (c.candidates.has(v)) {
                    eliminated.push({ row: c.row, col: c.col, candidate: v });
                  }
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'nakedTriple',
                solvedCells: [],
                eliminated,
                unitCells: tripleCells.map(c => ({ row: c.row, col: c.col })),
                message: `Naked Triple: ${unitName} - {${vals.join(',')}} eliminates ${eliminated.length} candidates.`,
              };
            }
          }
        }
      }
    }
    return null;
  }

  // Rows
  for (let r = 0; r < 9; r++) {
    const result = findInUnit(getRowCells(grid, r), `Row ${r + 1}`);
    if (result) return result;
  }
  // Columns
  for (let c = 0; c < 9; c++) {
    const result = findInUnit(getColCells(grid, c), `Column ${c + 1}`);
    if (result) return result;
  }
  // Boxes
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const result = findInUnit(getBoxCells(grid, br, bc), `Box`);
      if (result) return result;
    }
  }
  return null;
}

// --- Naked Quad ---
function findNakedQuads(grid: Grid): TechniqueResult | null {
  type TCell = { value: number; row: number; col: number; candidates: Set<number> };

  function findInUnit(cells: TCell[], unitName: string): TechniqueResult | null {
    const empty = cells.filter(c => c.value === 0 && c.candidates.size >= 2 && c.candidates.size <= 4);
    if (empty.length < 4) return null;
    
    for (let i = 0; i < empty.length - 3; i++) {
      for (let j = i + 1; j < empty.length - 2; j++) {
        for (let k = j + 1; k < empty.length - 1; k++) {
          for (let l = k + 1; l < empty.length; l++) {
            const union = new Set([
              ...empty[i].candidates, ...empty[j].candidates,
              ...empty[k].candidates, ...empty[l].candidates
            ]);
            if (union.size === 4) {
              const vals = [...union];
              const quadCells = [empty[i], empty[j], empty[k], empty[l]];
              const eliminated: { row: number; col: number; candidate: number }[] = [];
              for (const c of cells) {
                if (c.value === 0 && !quadCells.some(tc => tc.row === c.row && tc.col === c.col)) {
                  for (const v of vals) {
                    if (c.candidates.has(v)) {
                      eliminated.push({ row: c.row, col: c.col, candidate: v });
                    }
                  }
                }
              }
              if (eliminated.length > 0) {
                return {
                  technique: 'nakedQuad',
                  solvedCells: [],
                  eliminated,
                  unitCells: quadCells.map(c => ({ row: c.row, col: c.col })),
                  message: `Naked Quad: ${unitName} - {${vals.join(',')}} eliminates ${eliminated.length} candidates.`,
                };
              }
            }
          }
        }
      }
    }
    return null;
  }

  for (let r = 0; r < 9; r++) {
    const result = findInUnit(getRowCells(grid, r), `Row ${r + 1}`);
    if (result) return result;
  }
  for (let c = 0; c < 9; c++) {
    const result = findInUnit(getColCells(grid, c), `Column ${c + 1}`);
    if (result) return result;
  }
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const result = findInUnit(getBoxCells(grid, br, bc), `Box`);
      if (result) return result;
    }
  }
  return null;
}

// --- Pointing Triples ---
function findPointingTriples(grid: Grid): TechniqueResult | null {
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      for (let n = 1; n <= 9; n++) {
        const positions: { row: number; col: number }[] = [];
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            if (grid[r][c].candidates.has(n)) positions.push({ row: r, col: c });
          }
        }
        if (positions.length === 3) {
          const rows = [...new Set(positions.map(p => p.row))];
          const cols = [...new Set(positions.map(p => p.col))];
          if (rows.length === 1) {
            const row = rows[0];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (let c = 0; c < 9; c++) {
              if (c < bc || c >= bc + 3) {
                if (grid[row][c].candidates.has(n)) {
                  eliminated.push({ row, col: c, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'pointingTriple',
                solvedCells: [],
                eliminated,
                unitCells: positions,
                message: `Pointing Triple: Box - ${n} confined to row ${row + 1}.`,
              };
            }
          }
          if (cols.length === 1) {
            const col = cols[0];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (let r = 0; r < 9; r++) {
              if (r < br || r >= br + 3) {
                if (grid[r][col].candidates.has(n)) {
                  eliminated.push({ row: r, col, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'pointingTriple',
                solvedCells: [],
                eliminated,
                unitCells: positions,
                message: `Pointing Triple: Box - ${n} confined to column ${col + 1}.`,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

// --- Hidden Triple ---
function findHiddenTriples(grid: Grid): TechniqueResult | null {
  type TCell = { value: number; row: number; col: number; candidates: Set<number> };

  function findInUnit(cells: TCell[], unitName: string): TechniqueResult | null {
    const empty = cells.filter(c => c.value === 0);
    const allCandidates = new Set<number>();
    for (const c of empty) for (const v of c.candidates) allCandidates.add(v);
    
    const cands = [...allCandidates];
    for (let i = 0; i < cands.length - 2; i++) {
      for (let j = i + 1; j < cands.length - 1; j++) {
        for (let k = j + 1; k < cands.length; k++) {
          const trio = [cands[i], cands[j], cands[k]];
          const pos1 = empty.filter(c => c.candidates.has(trio[0]));
          const pos2 = empty.filter(c => c.candidates.has(trio[1]));
          const pos3 = empty.filter(c => c.candidates.has(trio[2]));
          
          const commonSet = new Set<string>();
          for (const c of pos1) commonSet.add(`${c.row},${c.col}`);
          for (const c of pos2) commonSet.add(`${c.row},${c.col}`);
          for (const c of pos3) commonSet.add(`${c.row},${c.col}`);
          
          if (commonSet.size === 3 && pos1.length <= 3 && pos2.length <= 3 && pos3.length <= 3) {
            const common = [...commonSet].map(s => {
              const [r, c] = s.split(',').map(Number);
              return empty.find(e => e.row === r && e.col === c)!;
            });
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (const cell of common) {
              for (const v of cell.candidates) {
                if (!trio.includes(v)) {
                  eliminated.push({ row: cell.row, col: cell.col, candidate: v });
                }
              }
            }
            if (eliminated.length > 0) {
              return {
                technique: 'hiddenTriple',
                solvedCells: [],
                eliminated,
                unitCells: common.map(c => ({ row: c.row, col: c.col })),
                message: `Hidden Triple: ${unitName} - {${trio.join(',')}}.`,
              };
            }
          }
        }
      }
    }
    return null;
  }

  for (let r = 0; r < 9; r++) {
    const result = findInUnit(getRowCells(grid, r), `Row ${r + 1}`);
    if (result) return result;
  }
  for (let c = 0; c < 9; c++) {
    const result = findInUnit(getColCells(grid, c), `Column ${c + 1}`);
    if (result) return result;
  }
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const result = findInUnit(getBoxCells(grid, br, bc), `Box`);
      if (result) return result;
    }
  }
  return null;
}

// --- Hidden Quad ---
function findHiddenQuads(grid: Grid): TechniqueResult | null {
  type TCell = { value: number; row: number; col: number; candidates: Set<number> };

  function findInUnit(cells: TCell[], unitName: string): TechniqueResult | null {
    const empty = cells.filter(c => c.value === 0);
    const allCandidates = new Set<number>();
    for (const c of empty) for (const v of c.candidates) allCandidates.add(v);
    
    const cands = [...allCandidates];
    if (cands.length < 4) return null;

    // Use combinations of 4 from all candidates
    for (let i = 0; i < cands.length - 3; i++) {
      for (let j = i + 1; j < cands.length - 2; j++) {
        for (let k = j + 1; k < cands.length - 1; k++) {
          for (let l = k + 1; l < cands.length; l++) {
            const quad = [cands[i], cands[j], cands[k], cands[l]];
            const pos = quad.map(n => empty.filter(c => c.candidates.has(n)));
            
            // Union of all positions
            const commonSet = new Set<string>();
            for (const p of pos) for (const c of p) commonSet.add(`${c.row},${c.col}`);
            
            if (commonSet.size === 4) {
              const common = [...commonSet].map(s => {
                const [r, c] = s.split(',').map(Number);
                return empty.find(e => e.row === r && e.col === c)!;
              });
              const eliminated: { row: number; col: number; candidate: number }[] = [];
              for (const cell of common) {
                for (const v of cell.candidates) {
                  if (!quad.includes(v)) {
                    eliminated.push({ row: cell.row, col: cell.col, candidate: v });
                  }
                }
              }
              if (eliminated.length > 0) {
                return {
                  technique: 'hiddenQuad',
                  solvedCells: [],
                  eliminated,
                  unitCells: common.map(c => ({ row: c.row, col: c.col })),
                  message: `Hidden Quad: ${unitName} - {${quad.join(',')}}.`,
                };
              }
            }
          }
        }
      }
    }
    return null;
  }

  for (let r = 0; r < 9; r++) {
    const result = findInUnit(getRowCells(grid, r), `Row ${r + 1}`);
    if (result) return result;
  }
  for (let c = 0; c < 9; c++) {
    const result = findInUnit(getColCells(grid, c), `Column ${c + 1}`);
    if (result) return result;
  }
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const result = findInUnit(getBoxCells(grid, br, bc), `Box`);
      if (result) return result;
    }
  }
  return null;
}

// --- X-Wing ---
function findXWing(grid: Grid): TechniqueResult | null {
  for (let n = 1; n <= 9; n++) {
    // Row X-Wing
    const rowPositions: { row: number; cols: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (grid[r][c].candidates.has(n)) cols.push(c);
      }
      if (cols.length === 2) rowPositions.push({ row: r, cols });
    }

    for (let i = 0; i < rowPositions.length; i++) {
      for (let j = i + 1; j < rowPositions.length; j++) {
        if (rowPositions[i].cols[0] === rowPositions[j].cols[0] &&
            rowPositions[i].cols[1] === rowPositions[j].cols[1]) {
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (const c of rowPositions[i].cols) {
            for (let r = 0; r < 9; r++) {
              if (r !== rowPositions[i].row && r !== rowPositions[j].row) {
                if (grid[r][c].candidates.has(n)) {
                  eliminated.push({ row: r, col: c, candidate: n });
                }
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'xwing',
              solvedCells: [],
              eliminated,
              unitCells: [
                { row: rowPositions[i].row, col: rowPositions[i].cols[0] },
                { row: rowPositions[i].row, col: rowPositions[i].cols[1] },
                { row: rowPositions[j].row, col: rowPositions[j].cols[0] },
                { row: rowPositions[j].row, col: rowPositions[j].cols[1] },
              ],
              message: `X-Wing: ${n} in rows ${rowPositions[i].row + 1} and ${rowPositions[j].row + 1}.`,
            };
          }
        }
      }
    }

    // Column X-Wing
    const colPositions: { col: number; rows: number[] }[] = [];
    for (let c = 0; c < 9; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 9; r++) {
        if (grid[r][c].candidates.has(n)) rows.push(r);
      }
      if (rows.length === 2) colPositions.push({ col: c, rows });
    }

    for (let i = 0; i < colPositions.length; i++) {
      for (let j = i + 1; j < colPositions.length; j++) {
        if (colPositions[i].rows[0] === colPositions[j].rows[0] &&
            colPositions[i].rows[1] === colPositions[j].rows[1]) {
          const eliminated: { row: number; col: number; candidate: number }[] = [];
          for (const r of colPositions[i].rows) {
            for (let c = 0; c < 9; c++) {
              if (c !== colPositions[i].col && c !== colPositions[j].col) {
                if (grid[r][c].candidates.has(n)) {
                  eliminated.push({ row: r, col: c, candidate: n });
                }
              }
            }
          }
          if (eliminated.length > 0) {
            return {
              technique: 'xwing',
              solvedCells: [],
              eliminated,
              unitCells: [
                { row: colPositions[i].rows[0], col: colPositions[i].col },
                { row: colPositions[i].rows[1], col: colPositions[i].col },
                { row: colPositions[j].rows[0], col: colPositions[j].col },
                { row: colPositions[j].rows[1], col: colPositions[j].col },
              ],
              message: `X-Wing: ${n} in columns ${colPositions[i].col + 1} and ${colPositions[j].col + 1}.`,
            };
          }
        }
      }
    }
  }
  return null;
}

// --- Swordfish ---
function findSwordfish(grid: Grid): TechniqueResult | null {
  for (let n = 1; n <= 9; n++) {
    // Row Swordfish
    const rowPositions: { row: number; cols: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (grid[r][c].candidates.has(n)) cols.push(c);
      }
      if (cols.length >= 2 && cols.length <= 3) rowPositions.push({ row: r, cols });
    }

    for (let i = 0; i < rowPositions.length; i++) {
      for (let j = i + 1; j < rowPositions.length; j++) {
        for (let k = j + 1; k < rowPositions.length; k++) {
          const allCols = new Set([...rowPositions[i].cols, ...rowPositions[j].cols, ...rowPositions[k].cols]);
          if (allCols.size === 3) {
            const cols = [...allCols];
            const rows = [rowPositions[i].row, rowPositions[j].row, rowPositions[k].row];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (const c of cols) {
              for (let r = 0; r < 9; r++) {
                if (!rows.includes(r) && grid[r][c].candidates.has(n)) {
                  eliminated.push({ row: r, col: c, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              const unitCells: { row: number; col: number }[] = [];
              for (const rp of [rowPositions[i], rowPositions[j], rowPositions[k]]) {
                for (const c of rp.cols) unitCells.push({ row: rp.row, col: c });
              }
              return {
                technique: 'swordfish',
                solvedCells: [],
                eliminated,
                unitCells,
                message: `Swordfish: ${n} in rows ${rows.map(r => r + 1).join(', ')}.`,
              };
            }
          }
        }
      }
    }

    // Column Swordfish
    const colPositions: { col: number; rows: number[] }[] = [];
    for (let c = 0; c < 9; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 9; r++) {
        if (grid[r][c].candidates.has(n)) rows.push(r);
      }
      if (rows.length >= 2 && rows.length <= 3) colPositions.push({ col: c, rows });
    }

    for (let i = 0; i < colPositions.length; i++) {
      for (let j = i + 1; j < colPositions.length; j++) {
        for (let k = j + 1; k < colPositions.length; k++) {
          const allRows = new Set([...colPositions[i].rows, ...colPositions[j].rows, ...colPositions[k].rows]);
          if (allRows.size === 3) {
            const rows = [...allRows];
            const cols = [colPositions[i].col, colPositions[j].col, colPositions[k].col];
            const eliminated: { row: number; col: number; candidate: number }[] = [];
            for (const r of rows) {
              for (let c = 0; c < 9; c++) {
                if (!cols.includes(c) && grid[r][c].candidates.has(n)) {
                  eliminated.push({ row: r, col: c, candidate: n });
                }
              }
            }
            if (eliminated.length > 0) {
              const unitCells: { row: number; col: number }[] = [];
              for (const cp of [colPositions[i], colPositions[j], colPositions[k]]) {
                for (const r of cp.rows) unitCells.push({ row: r, col: cp.col });
              }
              return {
                technique: 'swordfish',
                solvedCells: [],
                eliminated,
                unitCells,
                message: `Swordfish: ${n} in columns ${cols.map(c => c + 1).join(', ')}.`,
              };
            }
          }
        }
      }
    }
  }
  return null;
}

// --- Jellyfish ---
function findJellyfish(grid: Grid): TechniqueResult | null {
  for (let n = 1; n <= 9; n++) {
    // Row Jellyfish
    const rowPositions: { row: number; cols: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (grid[r][c].candidates.has(n)) cols.push(c);
      }
      if (cols.length >= 2 && cols.length <= 4) rowPositions.push({ row: r, cols });
    }

    const combos = getCombinations(rowPositions, 4);
    for (const combo of combos) {
      const allCols = new Set<number>();
      for (const rp of combo) for (const c of rp.cols) allCols.add(c);
      if (allCols.size === 4) {
        const cols = [...allCols];
        const rows = combo.map(rp => rp.row);
        const eliminated: { row: number; col: number; candidate: number }[] = [];
        for (const c of cols) {
          for (let r = 0; r < 9; r++) {
            if (!rows.includes(r) && grid[r][c].candidates.has(n)) {
              eliminated.push({ row: r, col: c, candidate: n });
            }
          }
        }
        if (eliminated.length > 0) {
          const unitCells: { row: number; col: number }[] = [];
          for (const rp of combo) {
            for (const c of rp.cols) unitCells.push({ row: rp.row, col: c });
          }
          return {
            technique: 'jellyfish',
            solvedCells: [],
            eliminated,
            unitCells,
            message: `Jellyfish: ${n} in rows ${rows.map(r => r + 1).join(', ')}.`,
          };
        }
      }
    }
  }
  return null;
}

function getCombinations<T>(arr: T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (arr.length === 0) return [];
  const [first, ...rest] = arr;
  const withFirst = getCombinations(rest, size - 1).map(c => [first, ...c]);
  const withoutFirst = getCombinations(rest, size);
  return [...withFirst, ...withoutFirst];
}

// --- XY-Wing ---
function findXYWing(grid: Grid): TechniqueResult | null {
  type BivalueCell = { row: number; col: number; candidates: number[] };
  
  const bivalueCells: BivalueCell[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].value === 0 && grid[r][c].candidates.size === 2) {
        bivalueCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates] });
      }
    }
  }

  for (let i = 0; i < bivalueCells.length; i++) {
    const pivot = bivalueCells[i];
    const pivotPeers = getPeers(pivot.row, pivot.col);
    
    for (const wing1 of bivalueCells) {
      if (wing1.row === pivot.row && wing1.col === pivot.col) continue;
      if (!pivotPeers.some(p => p.row === wing1.row && p.col === wing1.col)) continue;
      
      // wing1 shares exactly one candidate with pivot
      const shared1 = pivot.candidates.filter(c => wing1.candidates.includes(c));
      if (shared1.length !== 1) continue;

      for (const wing2 of bivalueCells) {
        if (wing2.row === pivot.row && wing2.col === pivot.col) continue;
        if (wing2.row === wing1.row && wing2.col === wing1.col) continue;
        if (!pivotPeers.some(p => p.row === wing2.row && p.col === wing2.col)) continue;
        
        const shared2 = pivot.candidates.filter(c => wing2.candidates.includes(c));
        if (shared2.length !== 1) continue;
        if (shared1[0] === shared2[0]) continue;

        // wing1 and wing2 should share a candidate not in pivot
        const wingShared = wing1.candidates.filter(c => wing2.candidates.includes(c));
        if (wingShared.length !== 1) continue;

        const target = wingShared[0];
        if (pivot.candidates.includes(target)) continue;

        // Eliminate target from cells that see both wings
        const wing1Peers = new Set(getPeers(wing1.row, wing1.col).map(p => `${p.row},${p.col}`));
        const wing2Peers = new Set(getPeers(wing2.row, wing2.col).map(p => `${p.row},${p.col}`));
        const eliminated: { row: number; col: number; candidate: number }[] = [];

        for (const pos of wing1Peers) {
          if (wing2Peers.has(pos)) {
            const [r, c] = pos.split(',').map(Number);
            if (grid[r][c].candidates.has(target)) {
              if (r !== pivot.row || c !== pivot.col) {
                eliminated.push({ row: r, col: c, candidate: target });
              }
            }
          }
        }

        if (eliminated.length > 0) {
          return {
            technique: 'xywing',
            solvedCells: [],
            eliminated,
            unitCells: [
              { row: pivot.row, col: pivot.col },
              { row: wing1.row, col: wing1.col },
              { row: wing2.row, col: wing2.col },
            ],
            message: `XY-Wing: Pivot R${pivot.row + 1}C${pivot.col + 1}, Wings R${wing1.row + 1}C${wing1.col + 1} and R${wing2.row + 1}C${wing2.col + 1} eliminates ${target}.`,
          };
        }
      }
    }
  }
  return null;
}

// --- XYZ-Wing ---
function findXYZWing(grid: Grid): TechniqueResult | null {
  type TriCell = { row: number; col: number; candidates: number[] };
  
  const triCells: TriCell[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].value === 0 && grid[r][c].candidates.size === 3) {
        triCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates].sort() });
      }
    }
  }

  const biCells: TriCell[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].value === 0 && grid[r][c].candidates.size === 2) {
        biCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates].sort() });
      }
    }
  }

  for (const pivot of triCells) {
    const pivotPeers = new Set(getPeers(pivot.row, pivot.col).map(p => `${p.row},${p.col}`));
    
    for (const wing1 of biCells) {
      if (!pivotPeers.has(`${wing1.row},${wing1.col}`)) continue;
      const shared1 = wing1.candidates.filter(c => pivot.candidates.includes(c));
      if (shared1.length !== 2) continue;

      for (const wing2 of biCells) {
        if (wing2.row === wing1.row && wing2.col === wing1.col) continue;
        if (!pivotPeers.has(`${wing2.row},${wing2.col}`)) continue;
        const shared2 = wing2.candidates.filter(c => pivot.candidates.includes(c));
        if (shared2.length !== 2) continue;

        // The common candidate between the two wings that is NOT shared with pivot
        const commonWithBoth = wing1.candidates.filter(c => wing2.candidates.includes(c) && !pivot.candidates.includes(c));
        if (commonWithBoth.length !== 1) continue;

        const target = commonWithBoth[0];
        const eliminated: { row: number; col: number; candidate: number }[] = [];
        
        const wing1Peers = new Set(getPeers(wing1.row, wing1.col).map(p => `${p.row},${p.col}`));
        const wing2Peers = new Set(getPeers(wing2.row, wing2.col).map(p => `${p.row},${p.col}`));
        const pivotPeersAll = getPeers(pivot.row, pivot.col);

        for (const pos of pivotPeersAll) {
          if (wing1Peers.has(`${pos.row},${pos.col}`) || wing2Peers.has(`${pos.row},${pos.col}`)) {
            if (grid[pos.row][pos.col].candidates.has(target)) {
              eliminated.push({ row: pos.row, col: pos.col, candidate: target });
            }
          }
        }

        if (eliminated.length > 0) {
          return {
            technique: 'xyzwing',
            solvedCells: [],
            eliminated,
            unitCells: [
              { row: pivot.row, col: pivot.col },
              { row: wing1.row, col: wing1.col },
              { row: wing2.row, col: wing2.col },
            ],
            message: `XYZ-Wing: Pivot R${pivot.row + 1}C${pivot.col + 1} eliminates ${target}.`,
          };
        }
      }
    }
  }
  return null;
}

// ==================== TECHNIQUE APPLICATION ====================

const TECHNIQUE_FINDER: { technique: TechniqueName; finder: (grid: Grid) => TechniqueResult | null }[] = [
  { technique: 'nakedSingle', finder: findNakedSingles },
  { technique: 'hiddenSingle', finder: findHiddenSingles },
  { technique: 'nakedPair', finder: findNakedPairs },
  { technique: 'hiddenPair', finder: findHiddenPairs },
  { technique: 'pointingPair', finder: findPointingPairs },
  { technique: 'nakedTriple', finder: findNakedTriples },
  { technique: 'nakedQuad', finder: findNakedQuads },
  { technique: 'pointingTriple', finder: findPointingTriples },
  { technique: 'hiddenTriple', finder: findHiddenTriples },
  { technique: 'hiddenQuad', finder: findHiddenQuads },
  { technique: 'xwing', finder: findXWing },
  { technique: 'swordfish', finder: findSwordfish },
  { technique: 'jellyfish', finder: findJellyfish },
  { technique: 'xywing', finder: findXYWing },
  { technique: 'xyzwing', finder: findXYZWing },
];

export function findHint(grid: Grid, preferences: TechniquePreferences): HintResult | null {
  const g = generateCandidates(grid);
  
  for (const { technique, finder } of TECHNIQUE_FINDER) {
    if (!preferences[technique]) continue;
    const result = finder(g);
    if (result) {
      if (result.solvedCells.length > 0) {
        const cell = result.solvedCells[0];
        return {
          type: 'solve',
          technique,
          cells: result.unitCells.length > 0 ? result.unitCells : [{ row: cell.row, col: cell.col }],
          solvedCell: cell,
          eliminatedCandidates: result.eliminated,
          unitCells: result.unitCells,
          message: result.message,
        };
      } else if (result.eliminated.length > 0) {
        return {
          type: 'reduce',
          technique,
          cells: result.unitCells,
          eliminatedCandidates: result.eliminated,
          unitCells: result.unitCells,
          message: result.message,
        };
      }
    }
  }
  return null;
}

export function applyHint(grid: Grid, hint: HintResult): Grid {
  const g = cloneGrid(grid);
  if (hint.solvedCell) {
    setCellValue(g, hint.solvedCell.row, hint.solvedCell.col, hint.solvedCell.value);
  }
  if (hint.eliminatedCandidates) {
    for (const { row, col, candidate } of hint.eliminatedCandidates) {
      eliminateCandidate(g, row, col, candidate);
    }
  }
  return g;
}

// ==================== SOLVE PARTIALLY ====================

export function solvePartially(grid: Grid, preferences: TechniquePreferences): { grid: Grid; message: string } {
  let g = generateCandidates(grid);
  let madeProgress = true;
  let steps = 0;
  
  while (madeProgress && steps < 100) {
    madeProgress = false;
    steps++;
    
    for (const { technique, finder } of TECHNIQUE_FINDER) {
      if (!preferences[technique]) continue;
      const result = finder(g);
      if (result) {
        if (result.solvedCells.length > 0) {
          for (const cell of result.solvedCells) {
            setCellValue(g, cell.row, cell.col, cell.value);
          }
          madeProgress = true;
          break;
        } else if (result.eliminated.length > 0) {
          for (const { row, col, candidate } of result.eliminated) {
            eliminateCandidate(g, row, col, candidate);
          }
          madeProgress = true;
          break;
        }
      }
    }
  }
  
  const remaining = g.flat().filter(c => c.value === 0).length;
  return {
    grid: g,
    message: remaining === 0
      ? 'Puzzle solved using selected techniques!'
      : `No further progress with selected techniques. ${remaining} cells remaining.`,
  };
}

// ==================== RATE DIFFICULTY ====================

export function rateDifficulty(grid: Grid): DifficultyRating[] {
  const ratings: DifficultyRating[] = [];
  let g = generateCandidates(grid);
  
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (g[r][c].value !== 0) continue;
      
      let solved = false;
      for (const { technique, finder } of TECHNIQUE_FINDER) {
        const result = finder(g);
        if (result && result.solvedCells.length > 0) {
          const cell = result.solvedCells[0];
          ratings.push({
            row: cell.row,
            col: cell.col,
            difficulty: TECHNIQUE_DIFFICULTY[technique],
            technique,
          });
          setCellValue(g, cell.row, cell.col, cell.value);
          solved = true;
          break;
        } else if (result && result.eliminated.length > 0) {
          for (const { row, col, candidate } of result.eliminated) {
            eliminateCandidate(g, row, col, candidate);
          }
          // Don't break - this elimination might enable another technique for the same cell
          // But to avoid infinite loops, just continue checking
          continue;
        }
      }
      
      if (!solved) {
        // Use backtracking for remaining cells
        const solution = solveWithBacktracking(g, 1);
        if (solution.length > 0) {
          const val = solution[0][r][c].value;
          if (val !== 0) {
            setCellValue(g, r, c, val);
            ratings.push({
              row: r,
              col: c,
              difficulty: 'Hard',
              technique: 'backtracking',
            });
          }
        }
      }
    }
  }
  
  return ratings;
}

// ==================== SOLVE CELL ====================

export function solveCell(grid: Grid, row: number, col: number): { value: number | null; message: string } {
  const g = generateCandidates(grid);
  
  // Try all techniques
  let tempGrid = cloneGrid(g);
  for (const { finder } of TECHNIQUE_FINDER) {
    const result = finder(tempGrid);
    if (result) {
      if (result.solvedCells.length > 0) {
        if (result.solvedCells[0].row === row && result.solvedCells[0].col === col) {
          return { value: result.solvedCells[0].value, message: `Cell solved: ${result.message}` };
        }
        // Solve other cells first to reduce candidates
        for (const cell of result.solvedCells) {
          setCellValue(tempGrid, cell.row, cell.col, cell.value);
        }
      } else if (result.eliminated.length > 0) {
        for (const { row: er, col: ec, candidate } of result.eliminated) {
          eliminateCandidate(tempGrid, er, ec, candidate);
        }
      }
    }
  }
  
  // If not solvable by techniques, use backtracking
  const solution = solveWithBacktracking(tempGrid, 1);
  if (solution.length > 0 && solution[0][row][col].value !== 0) {
    return { value: solution[0][row][col].value, message: `Cell solved using backtracking.` };
  }
  
  return { value: null, message: 'Cannot solve this cell.' };
}

// ==================== EXPORTS ====================

export {
  cloneGrid,
  parseGridString,
  gridToString,
  generateCandidates,
  getPeers,
  setCellValue,
  eliminateCandidate,
};
