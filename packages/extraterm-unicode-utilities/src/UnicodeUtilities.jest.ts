/*
 * Copyright 2019 Simon Edwards <simon@simonzone.com>
 *
 * This source code is licensed under the MIT license which is detailed in the LICENSE.txt file.
 */
import { utf16LengthOfCodePoint, isEmojiWide, isMn } from "./UnicodeUtilities.js";

describe.each([
  ["A".codePointAt(0), 1],
  [0x1F346, 2],

])("UTF16 cases", (codePoint: number, length: number) => {

  test("utf16LengthOfCodePoint", done => {
    expect(utf16LengthOfCodePoint(codePoint)).toBe(length);
    done();
  });

});


describe.each([
  ["A", false],
  [0x2319, false],
  [0x231a, true],
  [0x231b, true],
  [0x231c, false],
  [0x1facf, false],
  [0x1fad0, true],
  [0x1fad6, true],
  [0x1fad7, true],
  [0x1f515, true],
  [0x1f516, true],
  [0x1f53d, true],
  [0x1f53e, false],
])("isEmojiWide case", (codePointOrString: number | string, isWide: boolean) => {

  const codePoint = (typeof codePointOrString == "string") ?
    codePointOrString.charCodeAt(0) : codePointOrString;

  test(isWide ? `Code point ${codePoint} is wide` : `Code point ${codePoint} is not wide`, done => {
    expect(isEmojiWide(codePoint)).toBe(isWide);
    done();
  });
});

describe.each([
  [0x300, true],   // COMBINING GRAVE ACCENT - start of Mn range.
  [0x36F, true],   // End of first Mn range.
  [0x952, true],
  [0x17C9, true],
  [0xFE00, true],  // VARIATION SELECTOR-1 - reclassified to Mn in Unicode 15.1.
  [0xFE0E, true],
  [0xFE0F, true],

  ["A", false],
  [0x2FF, false],  // Just before the first Mn range (Sk).
  [0x370, false],  // Just after the first Mn range (Lu).
  [0x93E, false],  // Mc - similar category to Mn but not a combining mark.
  [0x116AC, false],// Hangul tone mark - looks Mn-ish but is Mc.
  [0x2500, false], // So
])("isMn case", (codePointOrString: number | string, expectedIsMn: boolean) => {

  const codePoint = (typeof codePointOrString == "string") ?
    codePointOrString.charCodeAt(0) : codePointOrString;

  test(expectedIsMn ? `Code point ${codePoint} is Mn` : `Code point ${codePoint} is not Mn`, done => {
    expect(isMn(codePoint)).toBe(expectedIsMn);
    done();
  });
});
