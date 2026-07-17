/**
 * Engine for calculating the 22-Shruti microtonal fractional frequencies.
 */

export const SHRUTI_RATIOS = [
  { name: "Sa (Root)", ratio: 1.0 },
  { name: "r1 (Pramana Shruti)", ratio: 256 / 243 },
  { name: "r2 (Nyuna Shruti)", ratio: 16 / 15 },
  { name: "R3 (Purna Shruti)", ratio: 10 / 9 },
  { name: "R4 (Pramana Shruti)", ratio: 9 / 8 },
  { name: "g1 (Nyuna Shruti)", ratio: 32 / 27 },
  { name: "g2 (Pramana Shruti)", ratio: 6 / 5 },
  { name: "G3 (Purna Shruti)", ratio: 5 / 4 },
  { name: "G4 (Pramana Shruti)", ratio: 81 / 64 },
  { name: "m1 (Purna Shruti)", ratio: 4 / 3 },
  { name: "m2 (Pramana Shruti)", ratio: 27 / 20 },
  { name: "M3 (Nyuna Shruti)", ratio: 45 / 32 },
  { name: "M4 (Pramana Shruti)", ratio: 64 / 45 },
  { name: "Pa (Perfect Fifth)", ratio: 3 / 2 },
  { name: "d1 (Pramana Shruti)", ratio: 128 / 81 },
  { name: "d2 (Nyuna Shruti)", ratio: 8 / 5 },
  { name: "D3 (Purna Shruti)", ratio: 5 / 3 },
  { name: "D4 (Pramana Shruti)", ratio: 27 / 16 },
  { name: "n1 (Nyuna Shruti)", ratio: 16 / 9 },
  { name: "n2 (Pramana Shruti)", ratio: 9 / 5 },
  { name: "N3 (Purna Shruti)", ratio: 15 / 8 },
  { name: "N4 (Pramana Shruti)", ratio: 243 / 128 },
  { name: "Sa (Octave)", ratio: 2.0 }
];

export class ShrutiEngine {
  constructor(baseHz = 138.59) { // Default C#3
    this.baseHz = baseHz;
  }

  setBaseFrequency(hz) {
    this.baseHz = hz;
  }

  /**
   * Generates the 22-shruti grid coordinates for visual UI rendering
   * @param {number} heightPixels - Total height of the canvas/grid
   * @returns {Array} - Array of objects with yPosition
   */
  generateShrutiGrid(heightPixels) {
    const gridLines = [];
    
    SHRUTI_RATIOS.forEach((shruti, index) => {
      // Calculate cents (0 to 1200) to map logarithmically
      const cents = 1200 * Math.log2(shruti.ratio);
      
      // Map cents to screen Y coordinates (0 to heightPixels)
      // Bottom of screen = Sa (0 cents), Top of screen = Octave (1200 cents)
      const yCoord = heightPixels - (cents / 1200) * heightPixels;
      
      gridLines.push({
        index: index,
        name: shruti.name,
        ratio: shruti.ratio,
        hz: this.baseHz * shruti.ratio,
        cents: cents,
        yPosition: yCoord
      });
    });
    
    return gridLines;
  }

  /**
   * Converts a given Hz to a Y pixel coordinate on the canvas (logarithmic)
   * @param {number} hz - The frequency in Hz
   * @param {number} heightPixels - Canvas height
   */
  hzToScreenY(hz, heightPixels) {
    if (!hz || hz <= 0 || this.baseHz <= 0) return heightPixels; // Silence maps to bottom
    const cents = 1200 * Math.log2(hz / this.baseHz);
    return heightPixels - (cents / 1200) * heightPixels;
  }

  /**
   * Snaps a raw input frequency to the nearest Shruti.
   */
  snapToNearestShruti(inputHz) {
    if (!inputHz || inputHz <= 0) return null;
    
    let closest = null;
    let minDiff = Infinity;
    
    // Simplistic snap for a single octave above baseHz for demo purposes
    // A robust algorithm would handle multiple octaves.
    const normalizedInput = inputHz; // Assuming it's in the same octave
    
    const grid = this.generateShrutiGrid(100); // height doesn't matter for Hz calculation
    
    for (let shruti of grid) {
      const diff = Math.abs(shruti.hz - normalizedInput);
      if (diff < minDiff) {
        minDiff = diff;
        closest = shruti;
      }
    }
    
    return closest;
  }
}
