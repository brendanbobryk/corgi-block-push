// Numeric IDs preserve the original bestMoves keys. Keep IDs stable when reordering.
// . grass, # hedge, C corgi, B crate, T treat, H home, X hazard
export const campaign = [
  { id: 'first', name: 'Level 1', difficulty: 'Starter',
    rows: ['..#.H', '.T.B.', '.#.#.', 'C.B..', '..#..'] },
  { id: 'trail', name: 'Level 2', difficulty: 'Starter',
    rows: ['#...H', '..#.#', 'CB..T', '#.#B.', '..#..'] },
  { id: 'paws', name: 'Level 3', difficulty: 'Starter',
    rows: ['.B..T', '.#.#.', '..X..', '#B.#.', 'C..H.'] },
  { id: '3', name: 'Level 4', difficulty: 'Easy',
    rows: ['C#..H', 'B..##', '..#.T', '#.#B.', 'B.B..'] },
  { id: '4', name: 'Level 5', difficulty: 'Easy',
    rows: ['.#H..', 'B.##.', 'TB.B.', '#.#..', 'C..B.'] },
  { id: '5', name: 'Level 6', difficulty: 'Easy',
    rows: ['H..#B', '#....', '#.B..', '#B##.', '..C#T'] },
  { id: '6', name: 'Level 7', difficulty: 'Medium',
    rows: ['....H', '.#B##', '.B.#X', '.B...', '.C#.T'] },
  { id: '7', name: 'Level 8', difficulty: 'Medium',
    rows: ['C.#.T', '.B.B.', '#.#.#', '.BXB.', 'B.#.H'] },
  { id: '8', name: 'Level 9', difficulty: 'Medium',
    rows: ['.B..H', '.#.#.', '.#TB.', '.B#..', 'C..B.'] },
  { id: '9', name: 'Level 10', difficulty: 'Hard',
    rows: ['.H#..', 'B.#.B', 'X....', '#B##.', 'T.C..'] },
  { id: '10', name: 'Level 11', difficulty: 'Hard',
    rows: ['X.#.H', 'B.#.X', '.B.B.', '#.#.#', 'T.C..'] },
  { id: '11', name: 'Level 12', difficulty: 'Hard',
    rows: ['H.B.T', '#.#.#', '.B.B.', 'B#.#.', '..B.C'] },
  { id: '12', name: 'Level 13', difficulty: 'Expert',
    rows: ['T..#H', '#.B..', '.B.B#', '##.#.', 'C.B.B'] },
  { id: 'sprint', name: 'Level 14', difficulty: 'Expert',
    rows: ['C##.T', 'HB..#', '.#..X', '.BB..', '..B.#'] },
  { id: 'master', name: 'Level 15', difficulty: 'Expert',
    rows: ['C#T..', '.X..#', '..#.#', '.B#BB', 'HB...'] },
]

export const practice = [
  { id: '0', name: 'First walk', difficulty: 'Practice',
    rows: ['#####', '#####', 'C.T.H', '#####', '#####'] },
  { id: '1', name: 'Watch your step', difficulty: 'Practice',
    rows: ['#####', '#.T.#', 'C.X.H', '#####', '#####'] },
  { id: '2', name: 'Push a crate', difficulty: 'Practice',
    rows: ['#####', '..#.#', 'CBTBH', '#...#', '#####'] },
  { id: '13', name: 'Playground', difficulty: 'Practice',
    rows: ['.....', '.....', '.CTH.', '..BX.', '.....'] },
]

export const levels = [...campaign, ...practice]
