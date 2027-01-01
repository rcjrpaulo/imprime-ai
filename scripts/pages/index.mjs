// All the pages of the site, in the order they go into the sitemap. Each page is an object with the texts and
// the parameters of the sheet; what turns it into HTML is scripts/site/.
import { homePage } from './home.mjs';
import { wordSearchPages } from './word-search.mjs';
import { crosswordPages } from './crossword.mjs';
import { sudokuPages } from './sudoku.mjs';
import { mazePages } from './maze.mjs';
import { arithmeticPages } from './arithmetic.mjs';
import { timesTablePages } from './times-tables.mjs';
import { handwritingPages } from './handwriting.mjs';
import { bingoPages } from './bingo.mjs';
import { literacyPages } from './literacy.mjs';
import { playPages } from './play.mjs';
import { datePages } from './dates.mjs';
import { gradePages } from './grades.mjs';
import { institutionalPages } from './institutional.mjs';

const GROUPS = [
  wordSearchPages,
  crosswordPages,
  sudokuPages,
  mazePages,
  arithmeticPages,
  timesTablePages,
  handwritingPages,
  bingoPages,
  literacyPages,
  playPages,
  datePages,
  gradePages,
  institutionalPages,
];

export function allPages(ctx) {
  const pages = GROUPS.flatMap(group => group(ctx));
  return [homePage({ ...ctx, count: pages.length }), ...pages];
}
