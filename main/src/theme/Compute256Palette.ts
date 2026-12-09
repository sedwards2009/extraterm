/*
 * Copyright 2026 Simon Edwards <simon@simonzone.com>
 *
 * This source code is licensed under the MIT license which is detailed in the LICENSE.txt file.
 */

// This algorithm is from:
// https://gist.github.com/jake-stewart/0a8ea46159a7da2c808e5be2177e1783
// It is a better way to generate the 256 color palette.

import convert, { LAB } from "color-convert";


function lerpLAB(t: number, lab1: LAB, lab2: LAB): LAB {
  return [
    lab1[0] + t * (lab2[0] - lab1[0]),
    lab1[1] + t * (lab2[1] - lab1[1]),
    lab1[2] + t * (lab2[2] - lab1[2]),
  ];
}

function hexRGBToLAB(rgb: string): LAB {
  return convert.hex.lab.raw(rgb.substring(1));
}

function LABToHexRGB(lab: LAB): string {
  return "#" + convert.lab.hex(lab).toLowerCase();
}

export function Compute256Palette(base16: string[], bg: string, fg: string, harmonious: boolean): string[] {
  const base8_lab: LAB[] = [
    hexRGBToLAB(bg),
    hexRGBToLAB(base16[1]),
    hexRGBToLAB(base16[2]),
    hexRGBToLAB(base16[3]),
    hexRGBToLAB(base16[4]),
    hexRGBToLAB(base16[5]),
    hexRGBToLAB(base16[6]),
    hexRGBToLAB(fg),
  ];

  const is_light_theme = base8_lab[7][0] < base8_lab[0][0];

  if (is_light_theme && !harmonious) {
    const labZero = base8_lab[0];
    base8_lab[0] = base8_lab[7];
    base8_lab[7] = labZero;
  }

  const palette = [...base16];

  for (let r = 0; r < 6; r++) {
    const c0 = lerpLAB(r / 5, base8_lab[0], base8_lab[1]);
    const c1 = lerpLAB(r / 5, base8_lab[2], base8_lab[3]);
    const c2 = lerpLAB(r / 5, base8_lab[4], base8_lab[5]);
    const c3 = lerpLAB(r / 5, base8_lab[6], base8_lab[7]);
    for (let g = 0; g < 6; g++) {
      const c4 = lerpLAB(g / 5, c0, c1);
      const c5 = lerpLAB(g / 5, c2, c3);
      for (let b = 0; b < 6; b++) {
        const c6 = lerpLAB(b / 5, c4, c5);
        palette.push(LABToHexRGB(c6));
      }
    }
  }

  for (let i = 0; i < 24; i++) {
    const t = (i + 1) / 25;
    const lab = lerpLAB(t, base8_lab[0], base8_lab[7]);
    palette.push(LABToHexRGB(lab));
  }
  return palette;
}
