// Self-contained Sudoku Solver Web Worker
// All solver logic inlined - no external dependencies

const TECHNIQUE_DIFFICULTY = {
  nakedSingle: 'Simple', hiddenSingle: 'Simple',
  nakedPair: 'Easy', hiddenPair: 'Easy', pointingPair: 'Easy',
  nakedTriple: 'Medium', nakedQuad: 'Medium', pointingTriple: 'Medium', hiddenTriple: 'Medium', hiddenQuad: 'Medium',
  xwing: 'Hard', swordfish: 'Hard', jellyfish: 'Hard', xywing: 'Hard', xyzwing: 'Hard'
};

// ==================== UTILITY ====================

function cloneGrid(grid) {
  return grid.map(row => row.map(cell => ({
    ...cell,
    candidates: [...cell.candidates]
  })));
}

function parseGridString(str) {
  const grid = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      const val = parseInt(str[r * 9 + c]) || 0;
      row.push({ value: val, candidates: [], isGiven: val !== 0, row: r, col: c });
    }
    grid.push(row);
  }
  return grid;
}

function gridToString(grid) {
  let s = '';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) s += grid[r][c].value;
  return s;
}

function getPeers(row, col) {
  const peers = [];
  for (let i = 0; i < 9; i++) {
    if (i !== col) peers.push({ row, col: i });
    if (i !== row) peers.push({ row: i, col });
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (r !== row || c !== col) {
        if (!peers.some(p => p.row === r && p.col === c)) peers.push({ row: r, col: c });
      }
    }
  }
  return peers;
}

function getRowCells(grid, row) { return grid[row]; }
function getColCells(grid, col) { return grid.map(row => row[col]); }

function getBoxCells(grid, row, col) {
  const br = Math.floor(row / 3) * 3, bc = Math.floor(col / 3) * 3;
  const cells = [];
  for (let r = br; r < br + 3; r++) for (let c = bc; c < bc + 3; c++) cells.push(grid[r][c]);
  return cells;
}

function generateCandidates(grid) {
  const g = cloneGrid(grid);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (g[r][c].value === 0) {
        g[r][c].candidates = [];
        const peers = getPeers(r, c);
        for (let n = 1; n <= 9; n++) {
          let conflict = false;
          for (const p of peers) { if (g[p.row][p.col].value === n) { conflict = true; break; } }
          if (!conflict) g[r][c].candidates.push(n);
        }
      } else {
        g[r][c].candidates = [];
      }
    }
  }
  return g;
}

function eliminateCandidate(grid, row, col, val) {
  const idx = grid[row][col].candidates.indexOf(val);
  if (idx >= 0) { grid[row][col].candidates.splice(idx, 1); return true; }
  return false;
}

function setCellValueWorker(grid, row, col, val) {
  grid[row][col].value = val;
  grid[row][col].candidates = [];
  const peers = getPeers(row, col);
  for (const p of peers) eliminateCandidate(grid, p.row, p.col, val);
}

function hasCandidate(grid, row, col, val) {
  return grid[row][col].candidates.indexOf(val) >= 0;
}

// ==================== BACKTRACKING ====================

function solveWithBacktracking(grid, maxSolutions = 1) {
  const solutions = [];
  const g = cloneGrid(grid);

  function solve() {
    let minCands = 10, bestR = -1, bestC = -1;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (g[r][c].value === 0) {
          const peers = getPeers(r, c);
          const cands = [];
          for (let n = 1; n <= 9; n++) {
            let conflict = false;
            for (const p of peers) { if (g[p.row][p.col].value === n) { conflict = true; break; } }
            if (!conflict) cands.push(n);
          }
          if (cands.length === 0) return false;
          if (cands.length < minCands) { minCands = cands.length; bestR = r; bestC = c; g[r][c].candidates = cands; }
        }
      }
    }
    if (bestR === -1) { solutions.push(cloneGrid(g)); return solutions.length >= maxSolutions; }
    for (const val of g[bestR][bestC].candidates) {
      const saved = cloneGrid(g);
      setCellValueWorker(g, bestR, bestC, val);
      if (solve()) return true;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) g[r][c] = saved[r][c];
    }
    return false;
  }
  solve();
  return solutions;
}

// ==================== TECHNIQUE FINDERS ====================

function findNakedSingles(grid) {
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (grid[r][c].value === 0 && grid[r][c].candidates.length === 1) {
      return { technique: 'nakedSingle', solvedCells: [{ row: r, col: c, value: grid[r][c].candidates[0] }], eliminated: [], unitCells: [], message: 'Naked Single: Cell R' + (r+1) + 'C' + (c+1) + ' has only one candidate ' + grid[r][c].candidates[0] + '.' };
    }
  }
  return null;
}

function findHiddenSingles(grid) {
  for (let r = 0; r < 9; r++) for (let n = 1; n <= 9; n++) {
    const positions = [];
    for (let c = 0; c < 9; c++) {
      if (grid[r][c].value === n) { positions.length = 0; break; }
      if (grid[r][c].candidates.indexOf(n) >= 0) positions.push(c);
    }
    if (positions.length === 1) return { technique: 'hiddenSingle', solvedCells: [{ row: r, col: positions[0], value: n }], eliminated: [], unitCells: [], message: 'Hidden Single: Row ' + (r+1) + ' - ' + n + ' can only go in column ' + (positions[0]+1) + '.' };
  }
  for (let c = 0; c < 9; c++) for (let n = 1; n <= 9; n++) {
    const positions = [];
    for (let r = 0; r < 9; r++) {
      if (grid[r][c].value === n) { positions.length = 0; break; }
      if (grid[r][c].candidates.indexOf(n) >= 0) positions.push(r);
    }
    if (positions.length === 1) return { technique: 'hiddenSingle', solvedCells: [{ row: positions[0], col: c, value: n }], eliminated: [], unitCells: [], message: 'Hidden Single: Column ' + (c+1) + ' - ' + n + ' can only go in row ' + (positions[0]+1) + '.' };
  }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) for (let n = 1; n <= 9; n++) {
    const positions = []; let found = false;
    for (let r = br; r < br + 3; r++) { for (let c = bc; c < bc + 3; c++) {
      if (grid[r][c].value === n) { found = true; break; }
      if (grid[r][c].candidates.indexOf(n) >= 0) positions.push({ row: r, col: c });
    } if (found) break; }
    if (!found && positions.length === 1) return { technique: 'hiddenSingle', solvedCells: [{ row: positions[0].row, col: positions[0].col, value: n }], eliminated: [], unitCells: [], message: 'Hidden Single: Box - ' + n + ' can only go at R' + (positions[0].row+1) + 'C' + (positions[0].col+1) + '.' };
  }
  return null;
}

function findNakedPairs(grid) {
  function findInCells(cells, unitName, unitCells) {
    const empty = cells.filter(c => c.value === 0 && c.candidates.length === 2);
    for (let i = 0; i < empty.length; i++) for (let j = i + 1; j < empty.length; j++) {
      const c1 = empty[i], c2 = empty[j];
      if (c1.candidates.length === 2 && c2.candidates.length === 2 && c1.candidates[0] === c2.candidates[0] && c1.candidates[1] === c2.candidates[1]) {
        const vals = c1.candidates;
        const eliminated = [];
        for (const c of cells) {
          if (c.value === 0 && (c.row !== c1.row || c.col !== c1.col) && (c.row !== c2.row || c.col !== c2.col)) {
            for (const v of vals) if (c.candidates.indexOf(v) >= 0) eliminated.push({ row: c.row, col: c.col, candidate: v });
          }
        }
        if (eliminated.length > 0) return { technique: 'nakedPair', solvedCells: [], eliminated, unitCells: [{ row: c1.row, col: c1.col }, { row: c2.row, col: c2.col }], message: 'Naked Pair: ' + unitName + ' - {' + vals.join(',') + '}.' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInCells(getRowCells(grid, r), 'Row ' + (r+1)); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInCells(getColCells(grid, c), 'Col ' + (c+1)); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInCells(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function findHiddenPairs(grid) {
  function findInCells(cells, unitName) {
    const empty = cells.filter(c => c.value === 0);
    for (let n1 = 1; n1 <= 8; n1++) for (let n2 = n1 + 1; n2 <= 9; n2++) {
      const pos1 = empty.filter(c => c.candidates.indexOf(n1) >= 0);
      const pos2 = empty.filter(c => c.candidates.indexOf(n2) >= 0);
      const common = pos1.filter(c1 => pos2.some(c2 => c1.row === c2.row && c1.col === c2.col));
      if (common.length === 2 && pos1.length === 2 && pos2.length === 2) {
        const eliminated = [];
        for (const cell of common) for (const v of cell.candidates) if (v !== n1 && v !== n2) eliminated.push({ row: cell.row, col: cell.col, candidate: v });
        if (eliminated.length > 0) return { technique: 'hiddenPair', solvedCells: [], eliminated, unitCells: common.map(c => ({ row: c.row, col: c.col })), message: 'Hidden Pair: ' + unitName + '. ' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInCells(getRowCells(grid, r), 'Row ' + (r+1)); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInCells(getColCells(grid, c), 'Col ' + (c+1)); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInCells(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function findPointingPairs(grid) {
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) for (let n = 1; n <= 9; n++) {
    const positions = [];
    for (let r = br; r < br + 3; r++) for (let c = bc; c < bc + 3; c++) if (grid[r][c].candidates.indexOf(n) >= 0) positions.push({ row: r, col: c });
    if (positions.length >= 2 && positions.length <= 3) {
      const rows = [...new Set(positions.map(p => p.row))];
      if (rows.length === 1) {
        const eliminated = [];
        for (let c = 0; c < 9; c++) if ((c < bc || c >= bc + 3) && grid[rows[0]][c].candidates.indexOf(n) >= 0) eliminated.push({ row: rows[0], col: c, candidate: n });
        if (eliminated.length > 0) return { technique: 'pointingPair', solvedCells: [], eliminated, unitCells: positions, message: 'Pointing Pair: ' + n + ' in row ' + (rows[0]+1) + '.' };
      }
      const cols = [...new Set(positions.map(p => p.col))];
      if (cols.length === 1) {
        const eliminated = [];
        for (let r = 0; r < 9; r++) if ((r < br || r >= br + 3) && grid[r][cols[0]].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: cols[0], candidate: n });
        if (eliminated.length > 0) return { technique: 'pointingPair', solvedCells: [], eliminated, unitCells: positions, message: 'Pointing Pair: ' + n + ' in column ' + (cols[0]+1) + '.' };
      }
    }
  }
  return null;
}

function findNakedTriples(grid) {
  function findInUnit(cells, unitName) {
    const empty = cells.filter(c => c.value === 0 && c.candidates.length >= 2 && c.candidates.length <= 3);
    for (let i = 0; i < empty.length; i++) for (let j = i + 1; j < empty.length; j++) for (let k = j + 1; k < empty.length; k++) {
      const union = new Set([...empty[i].candidates, ...empty[j].candidates, ...empty[k].candidates]);
      if (union.size === 3) {
        const vals = [...union], tripleCells = [empty[i], empty[j], empty[k]], eliminated = [];
        for (const c of cells) if (c.value === 0 && !tripleCells.some(tc => tc.row === c.row && tc.col === c.col)) for (const v of vals) if (c.candidates.indexOf(v) >= 0) eliminated.push({ row: c.row, col: c.col, candidate: v });
        if (eliminated.length > 0) return { technique: 'nakedTriple', solvedCells: [], eliminated, unitCells: tripleCells.map(c => ({ row: c.row, col: c.col })), message: 'Naked Triple: ' + unitName + '.' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInUnit(getRowCells(grid, r), 'Row ' + (r+1)); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInUnit(getColCells(grid, c), 'Col ' + (c+1)); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInUnit(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function findNakedQuads(grid) {
  function findInUnit(cells, unitName) {
    const empty = cells.filter(c => c.value === 0 && c.candidates.length >= 2 && c.candidates.length <= 4);
    if (empty.length < 4) return null;
    for (let i = 0; i < empty.length - 3; i++) for (let j = i + 1; j < empty.length - 2; j++) for (let k = j + 1; k < empty.length - 1; k++) for (let l = k + 1; l < empty.length; l++) {
      const union = new Set([...empty[i].candidates, ...empty[j].candidates, ...empty[k].candidates, ...empty[l].candidates]);
      if (union.size === 4) {
        const vals = [...union], quadCells = [empty[i], empty[j], empty[k], empty[l]], eliminated = [];
        for (const c of cells) if (c.value === 0 && !quadCells.some(tc => tc.row === c.row && tc.col === c.col)) for (const v of vals) if (c.candidates.indexOf(v) >= 0) eliminated.push({ row: c.row, col: c.col, candidate: v });
        if (eliminated.length > 0) return { technique: 'nakedQuad', solvedCells: [], eliminated, unitCells: quadCells.map(c => ({ row: c.row, col: c.col })), message: 'Naked Quad: ' + unitName + '.' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInUnit(getRowCells(grid, r), 'Row ' + (r+1)); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInUnit(getColCells(grid, c), 'Col ' + (c+1)); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInUnit(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function findPointingTriples(grid) {
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) for (let n = 1; n <= 9; n++) {
    const positions = [];
    for (let r = br; r < br + 3; r++) for (let c = bc; c < bc + 3; c++) if (grid[r][c].candidates.indexOf(n) >= 0) positions.push({ row: r, col: c });
    if (positions.length === 3) {
      const rows = [...new Set(positions.map(p => p.row))];
      if (rows.length === 1) {
        const eliminated = [];
        for (let c = 0; c < 9; c++) if ((c < bc || c >= bc + 3) && grid[rows[0]][c].candidates.indexOf(n) >= 0) eliminated.push({ row: rows[0], col: c, candidate: n });
        if (eliminated.length > 0) return { technique: 'pointingTriple', solvedCells: [], eliminated, unitCells: positions, message: 'Pointing Triple: Box.' };
      }
      const cols = [...new Set(positions.map(p => p.col))];
      if (cols.length === 1) {
        const eliminated = [];
        for (let r = 0; r < 9; r++) if ((r < br || r >= br + 3) && grid[r][cols[0]].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: cols[0], candidate: n });
        if (eliminated.length > 0) return { technique: 'pointingTriple', solvedCells: [], eliminated, unitCells: positions, message: 'Pointing Triple: Box.' };
      }
    }
  }
  return null;
}

function findHiddenTriples(grid) {
  function findInUnit(cells, unitName) {
    const empty = cells.filter(c => c.value === 0);
    const allCands = new Set(); for (const c of empty) for (const v of c.candidates) allCands.add(v);
    const cands = [...allCands];
    for (let i = 0; i < cands.length - 2; i++) for (let j = i + 1; j < cands.length - 1; j++) for (let k = j + 1; k < cands.length; k++) {
      const trio = [cands[i], cands[j], cands[k]];
      const pos1 = empty.filter(c => c.candidates.indexOf(trio[0]) >= 0);
      const pos2 = empty.filter(c => c.candidates.indexOf(trio[1]) >= 0);
      const pos3 = empty.filter(c => c.candidates.indexOf(trio[2]) >= 0);
      const commonSet = new Set();
      for (const c of pos1) commonSet.add(c.row + ',' + c.col);
      for (const c of pos2) commonSet.add(c.row + ',' + c.col);
      for (const c of pos3) commonSet.add(c.row + ',' + c.col);
      if (commonSet.size === 3 && pos1.length <= 3 && pos2.length <= 3 && pos3.length <= 3) {
        const common = [...commonSet].map(s => { const [r, c] = s.split(',').map(Number); return empty.find(e => e.row === r && e.col === c); });
        const eliminated = [];
        for (const cell of common) for (const v of cell.candidates) if (!trio.includes(v)) eliminated.push({ row: cell.row, col: cell.col, candidate: v });
        if (eliminated.length > 0) return { technique: 'hiddenTriple', solvedCells: [], eliminated, unitCells: common.map(c => ({ row: c.row, col: c.col })), message: 'Hidden Triple: ' + unitName + '.' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInUnit(getRowCells(grid, r), 'Row'); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInUnit(getColCells(grid, c), 'Col'); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInUnit(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function findHiddenQuads(grid) {
  function findInUnit(cells, unitName) {
    const empty = cells.filter(c => c.value === 0);
    const allCands = new Set(); for (const c of empty) for (const v of c.candidates) allCands.add(v);
    const cands = [...allCands];
    if (cands.length < 4) return null;
    for (let i = 0; i < cands.length - 3; i++) for (let j = i + 1; j < cands.length - 2; j++) for (let k = j + 1; k < cands.length - 1; k++) for (let l = k + 1; l < cands.length; l++) {
      const quad = [cands[i], cands[j], cands[k], cands[l]];
      const pos = quad.map(n => empty.filter(c => c.candidates.indexOf(n) >= 0));
      const commonSet = new Set();
      for (const p of pos) for (const c of p) commonSet.add(c.row + ',' + c.col);
      if (commonSet.size === 4) {
        const common = [...commonSet].map(s => { const [r, c] = s.split(',').map(Number); return empty.find(e => e.row === r && e.col === c); });
        const eliminated = [];
        for (const cell of common) for (const v of cell.candidates) if (!quad.includes(v)) eliminated.push({ row: cell.row, col: cell.col, candidate: v });
        if (eliminated.length > 0) return { technique: 'hiddenQuad', solvedCells: [], eliminated, unitCells: common.map(c => ({ row: c.row, col: c.col })), message: 'Hidden Quad: ' + unitName + '.' };
      }
    }
    return null;
  }
  for (let r = 0; r < 9; r++) { const res = findInUnit(getRowCells(grid, r), 'Row'); if (res) return res; }
  for (let c = 0; c < 9; c++) { const res = findInUnit(getColCells(grid, c), 'Col'); if (res) return res; }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) { const res = findInUnit(getBoxCells(grid, br, bc), 'Box'); if (res) return res; }
  return null;
}

function getCombinations(arr, size) {
  if (size === 0) return [[]];
  if (arr.length === 0) return [];
  const [first, ...rest] = arr;
  return [...getCombinations(rest, size - 1).map(c => [first, ...c]), ...getCombinations(rest, size)];
}

function findXWing(grid) {
  for (let n = 1; n <= 9; n++) {
    const rowPos = [];
    for (let r = 0; r < 9; r++) { const cols = []; for (let c = 0; c < 9; c++) if (grid[r][c].candidates.indexOf(n) >= 0) cols.push(c); if (cols.length === 2) rowPos.push({ row: r, cols }); }
    for (let i = 0; i < rowPos.length; i++) for (let j = i + 1; j < rowPos.length; j++) {
      if (rowPos[i].cols[0] === rowPos[j].cols[0] && rowPos[i].cols[1] === rowPos[j].cols[1]) {
        const eliminated = [];
        for (const c of rowPos[i].cols) for (let r = 0; r < 9; r++) if (r !== rowPos[i].row && r !== rowPos[j].row && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) return { technique: 'xwing', solvedCells: [], eliminated, unitCells: [{ row: rowPos[i].row, col: rowPos[i].cols[0] }, { row: rowPos[i].row, col: rowPos[i].cols[1] }, { row: rowPos[j].row, col: rowPos[j].cols[0] }, { row: rowPos[j].row, col: rowPos[j].cols[1] }], message: 'X-Wing: ' + n + '.' };
      }
    }
    const colPos = [];
    for (let c = 0; c < 9; c++) { const rows = []; for (let r = 0; r < 9; r++) if (grid[r][c].candidates.indexOf(n) >= 0) rows.push(r); if (rows.length === 2) colPos.push({ col: c, rows }); }
    for (let i = 0; i < colPos.length; i++) for (let j = i + 1; j < colPos.length; j++) {
      if (colPos[i].rows[0] === colPos[j].rows[0] && colPos[i].rows[1] === colPos[j].rows[1]) {
        const eliminated = [];
        for (const r of colPos[i].rows) for (let c = 0; c < 9; c++) if (c !== colPos[i].col && c !== colPos[j].col && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) return { technique: 'xwing', solvedCells: [], eliminated, unitCells: [{ row: colPos[i].rows[0], col: colPos[i].col }, { row: colPos[i].rows[1], col: colPos[i].col }, { row: colPos[j].rows[0], col: colPos[j].col }, { row: colPos[j].rows[1], col: colPos[j].col }], message: 'X-Wing: ' + n + '.' };
      }
    }
  }
  return null;
}

function findSwordfish(grid) {
  for (let n = 1; n <= 9; n++) {
    const rowPos = [];
    for (let r = 0; r < 9; r++) { const cols = []; for (let c = 0; c < 9; c++) if (grid[r][c].candidates.indexOf(n) >= 0) cols.push(c); if (cols.length >= 2 && cols.length <= 3) rowPos.push({ row: r, cols }); }
    const combos = getCombinations(rowPos, 3);
    for (const combo of combos) {
      const allCols = new Set(); for (const rp of combo) for (const c of rp.cols) allCols.add(c);
      if (allCols.size === 3) {
        const cols = [...allCols], rows = combo.map(rp => rp.row), eliminated = [];
        for (const c of cols) for (let r = 0; r < 9; r++) if (!rows.includes(r) && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) { const uc = []; for (const rp of combo) for (const c of rp.cols) uc.push({ row: rp.row, col: c }); return { technique: 'swordfish', solvedCells: [], eliminated, unitCells: uc, message: 'Swordfish: ' + n + '.' }; }
      }
    }
    const colPos = [];
    for (let c = 0; c < 9; c++) { const rows = []; for (let r = 0; r < 9; r++) if (grid[r][c].candidates.indexOf(n) >= 0) rows.push(r); if (rows.length >= 2 && rows.length <= 3) colPos.push({ col: c, rows }); }
    const combos2 = getCombinations(colPos, 3);
    for (const combo of combos2) {
      const allRows = new Set(); for (const cp of combo) for (const r of cp.rows) allRows.add(r);
      if (allRows.size === 3) {
        const rows = [...allRows], cols = combo.map(cp => cp.col), eliminated = [];
        for (const r of rows) for (let c = 0; c < 9; c++) if (!cols.includes(c) && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) { const uc = []; for (const cp of combo) for (const r of cp.rows) uc.push({ row: r, col: cp.col }); return { technique: 'swordfish', solvedCells: [], eliminated, unitCells: uc, message: 'Swordfish: ' + n + '.' }; }
      }
    }
  }
  return null;
}

function findJellyfish(grid) {
  for (let n = 1; n <= 9; n++) {
    const rowPos = [];
    for (let r = 0; r < 9; r++) { const cols = []; for (let c = 0; c < 9; c++) if (grid[r][c].candidates.indexOf(n) >= 0) cols.push(c); if (cols.length >= 2 && cols.length <= 4) rowPos.push({ row: r, cols }); }
    const combos = getCombinations(rowPos, 4);
    for (const combo of combos) {
      const allCols = new Set(); for (const rp of combo) for (const c of rp.cols) allCols.add(c);
      if (allCols.size === 4) {
        const cols = [...allCols], rows = combo.map(rp => rp.row), eliminated = [];
        for (const c of cols) for (let r = 0; r < 9; r++) if (!rows.includes(r) && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) { const uc = []; for (const rp of combo) for (const c of rp.cols) uc.push({ row: rp.row, col: c }); return { technique: 'jellyfish', solvedCells: [], eliminated, unitCells: uc, message: 'Jellyfish: ' + n + '.' }; }
      }
    }
    const colPos = [];
    for (let c = 0; c < 9; c++) { const rows = []; for (let r = 0; r < 9; r++) if (grid[r][c].candidates.indexOf(n) >= 0) rows.push(r); if (rows.length >= 2 && rows.length <= 4) colPos.push({ col: c, rows }); }
    const combos2 = getCombinations(colPos, 4);
    for (const combo of combos2) {
      const allRows = new Set(); for (const cp of combo) for (const r of cp.rows) allRows.add(r);
      if (allRows.size === 4) {
        const rows = [...allRows], cols = combo.map(cp => cp.col), eliminated = [];
        for (const r of rows) for (let c = 0; c < 9; c++) if (!cols.includes(c) && grid[r][c].candidates.indexOf(n) >= 0) eliminated.push({ row: r, col: c, candidate: n });
        if (eliminated.length > 0) { const uc = []; for (const cp of combo) for (const r of cp.rows) uc.push({ row: r, col: cp.col }); return { technique: 'jellyfish', solvedCells: [], eliminated, unitCells: uc, message: 'Jellyfish: ' + n + '.' }; }
      }
    }
  }
  return null;
}

function findXYWing(grid) {
  const biCells = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (grid[r][c].value === 0 && grid[r][c].candidates.length === 2) biCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates] });
  for (let i = 0; i < biCells.length; i++) {
    const pivot = biCells[i], pivotPeers = getPeers(pivot.row, pivot.col);
    for (const wing1 of biCells) {
      if (wing1.row === pivot.row && wing1.col === pivot.col) continue;
      if (!pivotPeers.some(p => p.row === wing1.row && p.col === wing1.col)) continue;
      const shared1 = pivot.candidates.filter(c => wing1.candidates.indexOf(c) >= 0);
      if (shared1.length !== 1) continue;
      for (const wing2 of biCells) {
        if (wing2.row === pivot.row && wing2.col === pivot.col) continue;
        if (wing2.row === wing1.row && wing2.col === wing1.col) continue;
        if (!pivotPeers.some(p => p.row === wing2.row && p.col === wing2.col)) continue;
        const shared2 = pivot.candidates.filter(c => wing2.candidates.indexOf(c) >= 0);
        if (shared2.length !== 1 || shared1[0] === shared2[0]) continue;
        const wingShared = wing1.candidates.filter(c => wing2.candidates.indexOf(c) >= 0);
        if (wingShared.length !== 1) continue;
        const target = wingShared[0];
        if (pivot.candidates.indexOf(target) >= 0) continue;
        const w1p = new Set(getPeers(wing1.row, wing1.col).map(p => p.row + ',' + p.col));
        const w2p = new Set(getPeers(wing2.row, wing2.col).map(p => p.row + ',' + p.col));
        const eliminated = [];
        for (const pos of w1p) if (w2p.has(pos)) { const [r, c] = pos.split(',').map(Number); if (grid[r][c].candidates.indexOf(target) >= 0 && (r !== pivot.row || c !== pivot.col)) eliminated.push({ row: r, col: c, candidate: target }); }
        if (eliminated.length > 0) return { technique: 'xywing', solvedCells: [], eliminated, unitCells: [{ row: pivot.row, col: pivot.col }, { row: wing1.row, col: wing1.col }, { row: wing2.row, col: wing2.col }], message: 'XY-Wing.' };
      }
    }
  }
  return null;
}

function findXYZWing(grid) {
  const triCells = [], biCells = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (grid[r][c].value === 0 && grid[r][c].candidates.length === 3) triCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates].sort() });
    if (grid[r][c].value === 0 && grid[r][c].candidates.length === 2) biCells.push({ row: r, col: c, candidates: [...grid[r][c].candidates].sort() });
  }
  for (const pivot of triCells) {
    const pivotPeers = new Set(getPeers(pivot.row, pivot.col).map(p => p.row + ',' + p.col));
    for (const wing1 of biCells) {
      if (!pivotPeers.has(wing1.row + ',' + wing1.col)) continue;
      const shared1 = wing1.candidates.filter(c => pivot.candidates.indexOf(c) >= 0);
      if (shared1.length !== 2) continue;
      for (const wing2 of biCells) {
        if (wing2.row === wing1.row && wing2.col === wing1.col) continue;
        if (!pivotPeers.has(wing2.row + ',' + wing2.col)) continue;
        const shared2 = wing2.candidates.filter(c => pivot.candidates.indexOf(c) >= 0);
        if (shared2.length !== 2) continue;
        const commonWithBoth = wing1.candidates.filter(c => wing2.candidates.indexOf(c) >= 0 && pivot.candidates.indexOf(c) < 0);
        if (commonWithBoth.length !== 1) continue;
        const target = commonWithBoth[0], eliminated = [];
        const w1p = new Set(getPeers(wing1.row, wing1.col).map(p => p.row + ',' + p.col));
        const w2p = new Set(getPeers(wing2.row, wing2.col).map(p => p.row + ',' + p.col));
        const ppAll = getPeers(pivot.row, pivot.col);
        for (const pos of ppAll) if (w1p.has(pos.row + ',' + pos.col) || w2p.has(pos.row + ',' + pos.col)) if (grid[pos.row][pos.col].candidates.indexOf(target) >= 0) eliminated.push({ row: pos.row, col: pos.col, candidate: target });
        if (eliminated.length > 0) return { technique: 'xyzwing', solvedCells: [], eliminated, unitCells: [{ row: pivot.row, col: pivot.col }, { row: wing1.row, col: wing1.col }, { row: wing2.row, col: wing2.col }], message: 'XYZ-Wing.' };
      }
    }
  }
  return null;
}

// ==================== TECHNIQUE REGISTRY ====================

const TECHNIQUE_FINDER = [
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

// ==================== GRID CONVERSION ====================

// Convert grid from main thread format (Sets -> arrays) for worker
function gridFromMain(grid) {
  return grid.map(row => row.map(cell => ({
    value: cell.value,
    candidates: cell.candidates ? [...cell.candidates].sort() : [],
    isGiven: cell.isGiven,
    row: cell.row,
    col: cell.col
  })));
}

// Convert grid back to main thread format (arrays -> Sets are handled on main side)
function gridToMain(grid) {
  return grid;
}

// ==================== MESSAGE HANDLER ====================

self.onmessage = function(e) {
  const { id, type, payload } = e.data;
  try {
    let result;
    const grid = payload.grid ? gridFromMain(payload.grid) : null;
    const preferences = payload.preferences || {};

    switch (type) {
      case 'solve': {
        const solutions = solveWithBacktracking(grid, 1);
        if (solutions.length === 0) {
          result = { error: 'No solution found. Puzzle may be invalid.' };
        } else {
          result = { grid: gridToMain(solutions[0]) };
        }
        break;
      }
      case 'solveCell': {
        const g = generateCandidates(grid);
        let tempGrid = cloneGrid(g);
        for (const { finder } of TECHNIQUE_FINDER) {
          const res = finder(tempGrid);
          if (res) {
            if (res.solvedCells.length > 0) {
              if (res.solvedCells[0].row === payload.row && res.solvedCells[0].col === payload.col) {
                result = { value: res.solvedCells[0].value, message: 'Cell solved: ' + res.message };
                break;
              }
              for (const cell of res.solvedCells) setCellValueWorker(tempGrid, cell.row, cell.col, cell.value);
            } else if (res.eliminated.length > 0) {
              for (const { row: er, col: ec, candidate } of res.eliminated) eliminateCandidate(tempGrid, er, ec, candidate);
            }
          }
        }
        if (!result) {
          const solution = solveWithBacktracking(tempGrid, 1);
          if (solution.length > 0 && solution[0][payload.row][payload.col].value !== 0) {
            result = { value: solution[0][payload.row][payload.col].value, message: 'Cell solved using backtracking.' };
          } else {
            result = { value: null, message: 'Cannot solve this cell.' };
          }
        }
        break;
      }
      case 'solvePartial': {
        let g = generateCandidates(grid);
        let madeProgress = true, steps = 0;
        while (madeProgress && steps < 100) {
          madeProgress = false; steps++;
          for (const { technique, finder } of TECHNIQUE_FINDER) {
            if (preferences[technique] === false) continue;
            const res = finder(g);
            if (res) {
              if (res.solvedCells.length > 0) {
                for (const cell of res.solvedCells) setCellValueWorker(g, cell.row, cell.col, cell.value);
                madeProgress = true; break;
              } else if (res.eliminated.length > 0) {
                for (const { row: er, col: ec, candidate } of res.eliminated) eliminateCandidate(g, er, ec, candidate);
                madeProgress = true; break;
              }
            }
          }
        }
        const remaining = g.flat().filter(c => c.value === 0).length;
        result = { grid: gridToMain(g), message: remaining === 0 ? 'Puzzle solved using selected techniques!' : 'No further progress. ' + remaining + ' cells remaining.' };
        break;
      }
      case 'generateCandidates': {
        result = { grid: gridToMain(generateCandidates(grid)) };
        break;
      }
      case 'rateDifficulty': {
        const ratings = [];
        let g = generateCandidates(grid);
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
          if (g[r][c].value !== 0) continue;
          let solved = false;
          for (const { technique, finder } of TECHNIQUE_FINDER) {
            const res = finder(g);
            if (res && res.solvedCells.length > 0) {
              ratings.push({ row: res.solvedCells[0].row, col: res.solvedCells[0].col, difficulty: TECHNIQUE_DIFFICULTY[technique], technique });
              setCellValueWorker(g, res.solvedCells[0].row, res.solvedCells[0].col, res.solvedCells[0].value);
              solved = true; break;
            } else if (res && res.eliminated.length > 0) {
              for (const { row: er, col: ec, candidate } of res.eliminated) eliminateCandidate(g, er, ec, candidate);
            }
          }
          if (!solved) {
            const solution = solveWithBacktracking(g, 1);
            if (solution.length > 0 && solution[0][r][c].value !== 0) {
              setCellValueWorker(g, r, c, solution[0][r][c].value);
              ratings.push({ row: r, col: c, difficulty: 'Hard', technique: 'backtracking' });
            }
          }
        }
        result = { ratings };
        break;
      }
      case 'findHint': {
        const g = generateCandidates(grid);
        for (const { technique, finder } of TECHNIQUE_FINDER) {
          if (preferences[technique] === false) continue;
          const res = finder(g);
          if (res) {
            if (res.solvedCells.length > 0) {
              const cell = res.solvedCells[0];
              result = { type: 'solve', technique, cells: res.unitCells.length > 0 ? res.unitCells : [{ row: cell.row, col: cell.col }], solvedCell: cell, eliminatedCandidates: res.eliminated, unitCells: res.unitCells, message: res.message };
            } else if (res.eliminated.length > 0) {
              result = { type: 'reduce', technique, cells: res.unitCells, eliminatedCandidates: res.eliminated, unitCells: res.unitCells, message: res.message };
            }
            break;
          }
        }
        if (!result) result = { error: 'No hint available.' };
        break;
      }
      case 'validate': {
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
          const val = grid[r][c].value; if (val === 0) continue;
          const peers = getPeers(r, c);
          for (const p of peers) if (grid[p.row][p.col].value === val) { result = { valid: false, message: 'Invalid puzzle: conflicting values found.' }; break; }
          if (result) break;
        }
        if (!result) {
          const countEmpty = grid.flat().filter(c => c.value === 0).length;
          if (countEmpty === 0) { result = { valid: true, message: 'Puzzle is already solved.' }; }
          else {
            const solution = solveWithBacktracking(grid, 1);
            if (!solution) result = { valid: true, solvable: false, message: 'Puzzle is valid but has no solution.' };
            else {
              const solution2 = solveWithBacktracking(grid, 2);
              if (solution2.length > 1) result = { valid: true, solvable: true, unique: false, message: 'Puzzle has multiple solutions.' };
              else result = { valid: true, solvable: true, unique: true, message: 'Puzzle is valid and has a unique solution.' };
            }
          }
        }
        break;
      }
      default:
        result = { error: 'Unknown operation: ' + type };
    }
    self.postMessage({ id, result });
  } catch (err) {
    self.postMessage({ id, error: err.message || 'Unknown error' });
  }
};
