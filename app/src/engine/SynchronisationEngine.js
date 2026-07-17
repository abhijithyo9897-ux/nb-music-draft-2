/**
 * SynchronisationEngine
 * Evaluates real-time audio input against active musical constraints.
 */

export class SynchronisationEngine {
  /**
   * Calculates the difference in cents between two frequencies
   */
  static getCentsDifference(hz1, hz2) {
    if (!hz1 || !hz2 || hz1 <= 0 || hz2 <= 0) return 0;
    return 1200 * Math.log2(hz1 / hz2);
  }

  /**
   * Evaluates if the singer's pitch is within the tolerance halo of an active constraint
   * 
   * @param {number} livePitchHz - The current pitch from the AudioEngine
   * @param {Array} constraints - The list of active constraints
   * @param {number} playheadTime - The current time of the playhead (for finding the exact point on the curve)
   * @returns {Object} - Evaluation result { isMatching: boolean, targetHz: number, driftCents: number }
   */
  static evaluatePitch(livePitchHz, constraints, playheadTime) {
    if (livePitchHz === -1) {
      // No voice detected
      return { isMatching: true, targetHz: null, driftCents: 0, status: 'SILENCE' };
    }

    // For this prototype, we'll map the playheadTime (which is an X coordinate) 
    // to the closest control point on the Bezier curve for simplicity.
    // In a full implementation, this would evaluate the true Bezier mathematical Y at given X.
    
    let activeConstraint = null;
    let closestPoint = null;
    let minDiffX = Infinity;

    for (let c of constraints) {
      if (c.type === 'oscillation') {
        activeConstraint = c;
        for (let pt of c.curve.controlPoints) {
          const diffX = Math.abs(pt.x - playheadTime);
          if (diffX < minDiffX) {
            minDiffX = diffX;
            closestPoint = pt;
          }
        }
      }
    }

    if (!activeConstraint || !closestPoint) {
      return { isMatching: true, targetHz: null, driftCents: 0, status: 'NO_CONSTRAINT' };
    }

    // closestPoint.y is screen coordinate. In our GridCanvas, Height=Total Hz Range.
    // For simplicity, we just use raw distance if we haven't reverse mapped it to Hz.
    // Let's assume closestPoint.y is roughly mapping to a pitch. 
    // Actually, in the real app, we need to map Y back to Hz using the ShrutiEngine.
    
    // For this prototype, let's just use a visual drift calculation:
    // If we have access to the ShrutiEngine, we can map Y -> Hz.
    // Assuming we just pass the tolerance down:
    const tolerance = activeConstraint.toleranceCents;
    
    // As a placeholder for true Hz mapping from Y:
    // we return a mock drift if we want to visually test it, or we do a real check if we have the target Hz.
    
    // Let's say we map the livePitchHz back to a Y coordinate to compare:
    // (We'll do this in the SingerCanvas instead for visual feedback)
    
    return {
      isMatching: true, // We will evaluate this fully in the canvas
      targetPoint: closestPoint,
      tolerance: tolerance
    };
  }
}
