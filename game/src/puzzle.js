// puzzle.js — mesin state murni rantai puzzle 5 langkah berbentuk berlian.
// Cabang A (Buku Jaga -> sandi) dan Cabang B (Lukisan -> Kunci) independen,
// berkonvergensi di Peti, lalu Minyak, lalu Lampu. Tanpa DOM sama sekali.

export const PADLOCK_CODE = '4-7-2';
export const TOTAL_MILESTONES = 5;

export function createPuzzleState() {
  return {
    talkedToDarma: false,
    logbookRead: false,
    paintingShifted: false,
    keyTaken: false,
    chestOpen: false,
    oilTaken: false,
    lampLit: false,
  };
}

export function countMilestones(puzzle) {
  let n = 0;
  if (puzzle.logbookRead) n += 1;
  if (puzzle.keyTaken) n += 1;
  if (puzzle.chestOpen) n += 1;
  if (puzzle.oilTaken) n += 1;
  if (puzzle.lampLit) n += 1;
  return n;
}

export function isFinished(puzzle) {
  return puzzle.lampLit === true;
}

// Fase memori Pak Darma: dievaluasi dari prioritas tertinggi ke terendah.
export function darmaMemoryPhase(puzzle) {
  if (puzzle.lampLit) return 'lit';
  if (puzzle.oilTaken) return 'oil_ready';
  if (puzzle.chestOpen) return 'chest_open';
  if (puzzle.keyTaken && puzzle.logbookRead) return 'both_ready';
  if (puzzle.keyTaken) return 'only_key';
  if (puzzle.logbookRead) return 'only_logbook';
  if (puzzle.talkedToDarma) return 'reminded';
  return 'opening';
}

export function talkToDarma(puzzle) {
  const phase = darmaMemoryPhase(puzzle);
  puzzle.talkedToDarma = true;
  return phase;
}

export function readLogbook(puzzle) {
  if (puzzle.logbookRead) return 'reread';
  puzzle.logbookRead = true;
  return 'code_found';
}

export function inspectPainting(puzzle) {
  if (puzzle.keyTaken) return 'already';
  puzzle.paintingShifted = true;
  puzzle.keyTaken = true;
  return 'key_found';
}

export function interactChest(puzzle) {
  if (!puzzle.chestOpen) {
    if (!puzzle.keyTaken && !puzzle.logbookRead) return 'locked_both';
    if (puzzle.keyTaken && !puzzle.logbookRead) return 'need_code';
    if (!puzzle.keyTaken && puzzle.logbookRead) return 'need_key';
    puzzle.chestOpen = true;
    return 'opened';
  }
  if (!puzzle.oilTaken) {
    puzzle.oilTaken = true;
    return 'oil_taken';
  }
  return 'already_taken';
}

export function interactLamp(puzzle) {
  if (puzzle.lampLit) return 'already_lit';
  if (!puzzle.oilTaken) return 'dry';
  puzzle.lampLit = true;
  return 'lit';
}
