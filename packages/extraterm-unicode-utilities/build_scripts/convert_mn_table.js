/**
 * Convert the Unicode DerivedGeneralCategory.txt file into a table of
 * Mn (Nonspacing Mark) code point ranges.
 *
 */

import {default as fs} from "node:fs";

const log = console.log.bind(console);

const mnRanges = new Set();  // Set<number> - code points in the Mn general category

function main() {

  loadGeneralCategoryData();
  dumpMnRanges();
}

function loadGeneralCategoryData() {
  const generalCategoryFile = fs.readFileSync("build_scripts/DerivedGeneralCategory.txt", {encoding: "utf8"});
  const lines = generalCategoryFile.split("\n");

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine === "" || trimmedLine.startsWith("#")) {
      continue;
    }

    const parts = line.split(" ").filter(p => p !== "");

    const codeRange = parts[0];
    const category = parts[2];

    if (category !== "Mn") {
      continue;
    }

    let startCodePoint;
    let endCodePoint;

    if (codeRange.indexOf("..") !== -1) {
      const rangeParts = codeRange.split("..");
      startCodePoint = parseInt(rangeParts[0], 16);
      endCodePoint = parseInt(rangeParts[1], 16);
    } else {
      startCodePoint = parseInt(codeRange, 16);
      endCodePoint = startCodePoint;
    }

    for (let i=startCodePoint; i<=endCodePoint; i++) {
      mnRanges.add(i);
    }
  }
}

function dumpMnRanges() {
  const mnCodePoints = Array.from(mnRanges).sort( (a,b) => a === b ? 0 : (a <b ? -1 : 1));

  const ranges = codePointsToRanges(mnCodePoints);

  log(`// WARNING: This is a generated file. Do not modify it, or commit it.`);
  log(`export const mnRanges = new Uint32Array([`);
  dumpRanges(ranges);
  log(`]);`);
}

function codePointsToRanges(codePoints) {
  let rangeStart = codePoints[0];
  let rangeEnd = codePoints[0];

  const ranges = [];

  for (let i=1; i<codePoints.length; i++) {
    const nextCodePoint = codePoints[i];
    if (nextCodePoint === rangeEnd+1) {
      rangeEnd++;
    } else {
      ranges.push({
        start: rangeStart,
        end: rangeEnd
      });
      rangeStart = nextCodePoint;
      rangeEnd = rangeStart;
    }
  }

  ranges.push({
    start: rangeStart,
    end: rangeEnd
  });

  return ranges;
}

function dumpRanges(ranges) {
  for (const range of ranges) {
    log(`  0x${range.start.toString(16)}, 0x${range.end.toString(16)},`);
  }
}

main();