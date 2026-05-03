function crosswordSolver(puzzle, words) {
  // --- Input Validation ---

  // Both inputs must be the right types
  if (typeof puzzle !== 'string' || !Array.isArray(words)) {
    console.log('Error');
    return;
  }

  // Puzzle must not be empty
  if (puzzle.trim() === '') {
    console.log('Error');
    return;
  }

  // No duplicate words allowed
  if (new Set(words).size !== words.length) {
    console.log('Error');
    return;
  }

  // --- Build the Grid ---
  const grid = puzzle.split('\n').map(row => row.split(''));

  // --- Find All Word Slots ---
  // A slot is a horizontal or vertical run of cells where one word goes.
  // We only start a slot at a numbered cell if there's no filled cell behind it
  // (meaning it's a genuine start, not the middle of a word).

  const slots = [];

  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const cell = grid[row][col];

      // Only numbered cells can be slot starts
      if (cell === '0' || cell === '.') continue;

      const startCount = parseInt(cell);

      // Numbers on the puzzle must only be 1 or 2
      if (startCount < 1 || startCount > 2) {
        console.log('Error');
        return;
      }

      let slotsAtThisCell = 0;

      // A valid HORIZONTAL start: edge/dot to the left AND non-dot to the right
      const isHStart =
        (col === 0 || grid[row][col - 1] === '.') &&
        col + 1 < grid[row].length &&
        grid[row][col + 1] !== '.';

      // A valid VERTICAL start: edge/dot above AND non-dot below
      const isVStart =
        (row === 0 || !grid[row - 1] || grid[row - 1][col] === '.') &&
        row + 1 < grid.length &&
        grid[row + 1] &&
        grid[row + 1][col] !== '.';

      if (isHStart) {
        let len = 0, c = col;
        while (c < grid[row].length && grid[row][c] !== '.') { len++; c++; }
        slots.push({ row, col, direction: 'H', length: len });
        slotsAtThisCell++;
      }

      if (isVStart) {
        let len = 0, r = row;
        while (r < grid.length && grid[r] && grid[r][col] !== '.') { len++; r++; }
        slots.push({ row, col, direction: 'V', length: len });
        slotsAtThisCell++;
      }

      // The number on the cell must exactly match how many slots start there
      if (slotsAtThisCell !== startCount) {
        console.log('Error');
        return;
      }
    }
  }

  // Total number of slots must match total number of words
  if (slots.length !== words.length) {
    console.log('Error');
    return;
  }

  // --- Backtracking Solver ---

  const used = new Array(words.length).fill(false);
  let solutionCount = 0;
  let solution = null;

  // Check if a word fits in a slot without conflicting with already-placed letters
  function fits(word, slot) {
    const { row, col, direction, length } = slot;
    if (word.length !== length) return false;

    for (let i = 0; i < length; i++) {
      const r = direction === 'H' ? row : row + i;
      const c = direction === 'H' ? col + i : col;
      const cell = grid[r][c];
      const isPlaceholder = cell === '0' || cell === '1' || cell === '2';
      if (!isPlaceholder && cell !== word[i]) return false;
    }
    return true;
  }

  // Write a word into the grid, return the original values so we can undo later
  function placeWord(word, slot) {
    const { row, col, direction, length } = slot;
    const backup = [];
    for (let i = 0; i < length; i++) {
      const r = direction === 'H' ? row : row + i;
      const c = direction === 'H' ? col + i : col;
      backup.push(grid[r][c]);
      grid[r][c] = word[i];
    }
    return backup;
  }

  // Restore the grid to what it was before placeWord
  function removeWord(slot, backup) {
    const { row, col, direction, length } = slot;
    for (let i = 0; i < length; i++) {
      const r = direction === 'H' ? row : row + i;
      const c = direction === 'H' ? col + i : col;
      grid[r][c] = backup[i];
    }
  }

  // Try placing a word in each slot, backtrack if it doesn't work
  function solve(slotIndex) {
    if (slotIndex === slots.length) {
      solutionCount++;
      if (solutionCount === 1) solution = grid.map(row => [...row]);
      return;
    }

    const slot = slots[slotIndex];

    for (let i = 0; i < words.length; i++) {
      if (used[i]) continue;

      if (fits(words[i], slot)) {
        const backup = placeWord(words[i], slot);
        used[i] = true;

        solve(slotIndex + 1);

        if (solutionCount > 1) return; // More than one solution means Error, stop early

        removeWord(slot, backup);
        used[i] = false;
      }
    }
  }

  solve(0);

  // We need exactly one unique solution
  if (solutionCount !== 1) {
    console.log('Error');
    return;
  }

  console.log(solution.map(row => row.join('')).join('\n'));
}


// --- Test ---
const puzzle = '2001\n0..0\n1000\n0..0';
const words = ['casa', 'alan', 'ciao', 'anta'];
crosswordSolver(puzzle, words);