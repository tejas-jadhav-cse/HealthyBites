/** Letter widths of Bowlby One, in ems. Read from the font file. */
const WIDTHS: Record<string, number> = {
  0: 0.71, 1: 0.77, 2: 0.71, 3: 0.71, 4: 0.7, 5: 0.72, 6: 0.71, 7: 0.71, 8: 0.71, 9: 0.71,
  A: 0.8, B: 0.77, C: 0.76, D: 0.8, E: 0.64, F: 0.62, G: 0.82, H: 0.81, I: 0.41, J: 0.68, K: 0.8, L: 0.62, M: 1.07,
  N: 0.84, O: 0.8, P: 0.75, Q: 0.8, R: 0.76, S: 0.72, T: 0.64, U: 0.79, V: 0.76, W: 1.04, X: 0.78, Y: 0.74, Z: 0.68,
  " ": 0.35, ".": 0.38, ",": 0.36, "!": 0.39, "?": 0.55, "’": 0.35, "-": 0.42,
};
/** Devanagari in the wide Anek cut, measured in the browser and rounded up: a letter, and a matra that stands beside it. */
const LETTER = 0.9;
const SIDE_MATRA = 0.32;
/** A halant joins two letters into a narrower one. */
const HALANT = -0.3;

const lineWidth = (line: string) =>
  [...line.toUpperCase()].reduce((sum, letter) => {
    if (letter === "\u094D") return sum + HALANT;
    if (/[\u0903\u093E\u093F\u0940\u0949\u094B\u094C]/.test(letter)) return sum + SIDE_MATRA;
    if (/\p{M}/u.test(letter)) return sum;
    return sum + (WIDTHS[letter] ?? LETTER);
  }, 0);

/** Width of the longest line in ems, with a little to spare. CSS uses it to keep lines on the screen. */
export const longest = (lines: string[]) => (Math.max(1, ...lines.map(lineWidth)) * 1.05).toFixed(2);
