/**
 * How wide a giant amount is, in ems of its font size, so the poster can shrink a long balance to
 * fit its row instead of cutting it off (text that carries money is never covered).
 *
 * Measured in Chromium with the app's Manrope at weight 600, tabular numerals, tracking -.065em,
 * the ₦ sign at .46em (dashboard-poster.css, .dp-giant): a digit is .435em, a comma or a point
 * .185em, the sign with its margin .37em, a minus .505em. ₦999,999,999 measured 4.654em.
 * The result carries a 3% margin for rounding and a fallback ₦ glyph.
 */
const EM = { digit: 0.435, separator: 0.185, sign: 0.37, minus: 0.505 };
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
