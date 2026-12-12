/**
 * How wide a giant amount is, in ems of its font size, so the poster can shrink a long balance to
 * fit its row instead of cutting it off (text that carries money is never covered).
 *
 * Measured in Chromium on the built app's poster Home (.dp .dp-giant: Manrope 600, tabular
 * numerals, tracking -.065em, the ₦ sign at .46em), 12 Dec 2026: a digit is .555em, a comma or a
 * point .227em, the sign with its margin .388em, a minus .476em. ₦999,999,999 measured 5.833em.
 * The result carries a 3% margin for rounding and a fallback ₦ glyph.
 */
const EM = { digit: 0.555, separator: 0.227, sign: 0.388, minus: 0.476 };
const MARGIN = 1.03;

/** The width in em of an amount as formatNaira writes it, e.g. '₦999,999,999' or '−₦2,500.50'. */
export function giantMoneyEm(text: string): number {
  let em = 0;
  for (const ch of text) {
    if (ch >= '0' && ch <= '9') em += EM.digit;
    else if (ch === ',' || ch === '.') em += EM.separator;
    else if (ch === '₦') em += EM.sign;
    else if (ch === '−' || ch === '-') em += EM.minus;
    else em += EM.digit;
  }
  return Math.round(em * MARGIN * 1000) / 1000;
}
