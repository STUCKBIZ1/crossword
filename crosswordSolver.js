function crosswordSolver(puzzle, words) {
  if (typeof puzzle !== 'string' || !Array.isArray(words)) return console.log('Error')
  if (new Set(words).size !== words.length)                 return console.log('Error')
  if (puzzle.split('').some(c => !'012.\n'.includes(c)))    return console.log('Error')

  const grid     = puzzle.split('\n').map(r => r.split(''))
  const original = puzzle.split('\n').map(r => r.split(''))
  const slots = []
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {

      if (!'12'.includes(grid[r][c])) continue  

      const noLeft = c === 0 || grid[r][c - 1] === '.'              
      if (noLeft) {
        let len = 0
        while (c + len < grid[r].length && grid[r][c + len] !== '.') len++
        if (len > 1) slots.push({ r, c, dir: 'across', len })
      }

      const noAbove = r === 0 || grid[r - 1][c] === '.'
      if (noAbove) {
        let len = 0
        while (r + len < grid.length && grid[r + len][c] !== '.') len++
        if (len > 1) slots.push({ r, c, dir: 'down', len })
      }
    }
  }

  if (slots.length !== words.length) return console.log('Error')

  function place(word, slot, put) {
    for (let i = 0; i < word.length; i++) {
      const r = slot.r + (slot.dir === 'down'   ? i : 0)
      const c = slot.c + (slot.dir === 'across' ? i : 0)
      grid[r][c] = put ? word[i] : original[r][c]  // put=true → place, put=false → remove
    }
  }
  function fits(word, slot) {
    if (word.length !== slot.len) return false
    for (let i = 0; i < word.length; i++) {
      const r    = slot.r + (slot.dir === 'down'   ? i : 0)
      const c    = slot.c + (slot.dir === 'across' ? i : 0)
      const cell = grid[r][c]
      if (!'012'.includes(cell) && cell !== word[i]) return false  // letter conflict
    }
    return true
  }
  let solutions = 0
  let answer    = null

  function solve(index, remaining) {
    if (index === slots.length) {       
      solutions++
      answer = grid.map(r => r.join(''))
      return
    }

    for (let i = 0; i < remaining.length; i++) {
      const word = remaining[i]
      if (!fits(word, slots[index])) continue

      place(word, slots[index], true)                        
      solve(index + 1, remaining.filter((_, j) => j !== i))  
      place(word, slots[index], false)                       

      if (solutions > 1) return 
    }
  }

  solve(0, words)

  if (solutions !== 1) return console.log('Error')
  console.log(answer.join('\n'))
}
crosswordSolver(`2001
0..0
1000
0..0`, ['casa', 'alan', 'ciao', 'anta'])
