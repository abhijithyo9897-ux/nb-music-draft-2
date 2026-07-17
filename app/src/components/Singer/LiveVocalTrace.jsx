import React, { useRef, useEffect, useState } from 'react';
import { ShrutiEngine } from '../../engine/ShrutiEngine';
import { SynchronisationEngine } from '../../engine/SynchronisationEngine';

export default function LiveVocalTrace({ baseHz, constraints, isRecording, audioEngine, setEvaluation }) {
  const canvasRef = useRef(null);
  const [playheadX, setPlayheadX] = useState(0);
  const traceHistory = useRef([]); // To store the live F0 path

  useEffect(() => {
    if (!isRecording) {
      setPlayheadX(0);
      traceHistory.current = [];
      return;
    }

    let animationFrameId;
    const shrutiEngine = new ShrutiEngine(baseHz);
    
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Draw background
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Ghost Traces (Scrolling from right to left)
      constraints.forEach(constraint => {
        if (constraint.type === 'oscillation' && constraint.curve.controlPoints.length > 0) {
          
          // Draw Halo
          ctx.beginPath();
          ctx.moveTo(constraint.curve.controlPoints[0].x, constraint.curve.controlPoints[0].y);
          constraint.curve.controlPoints.forEach(pt => ctx.lineTo(pt.x, pt.y));
          ctx.strokeStyle = 'var(--trace-halo)';
          ctx.lineWidth = constraint.toleranceCents * 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();

          // Draw Trace
          ctx.beginPath();
          ctx.moveTo(constraint.curve.controlPoints[0].x, constraint.curve.controlPoints[0].y);
          constraint.curve.controlPoints.forEach(pt => ctx.lineTo(pt.x, pt.y));
          ctx.strokeStyle = 'var(--trace-ghost)';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      });

      // Simulation of scrolling playhead
      setPlayheadX(prev => (prev + 2) % canvas.width);
      const currentX = playheadX;
      
      // Clear trace history if playhead loops
      if (currentX < 2) traceHistory.current = [];

      // Draw Playhead
      ctx.beginPath();
      ctx.moveTo(currentX, 0);
      ctx.lineTo(currentX, canvas.height);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // --- DSP EVALUATION ---
      let liveHz = -1;
      let yPos = canvas.height; // Silence maps to bottom
      let isMatching = true;

      if (audioEngine) {
        liveHz = audioEngine.getPitch();
        
        // Evaluate Drift
        const evalResult = SynchronisationEngine.evaluatePitch(liveHz, constraints, currentX);
        
        if (liveHz !== -1 && evalResult.targetPoint) {
           yPos = shrutiEngine.hzToScreenY(liveHz, canvas.height);
           // Simple distance check against Y for the prototype
           const distance = Math.abs(yPos - evalResult.targetPoint.y);
           isMatching = distance <= evalResult.tolerance;
           
           setEvaluation({ isMatching, status: isMatching ? 'PERFECT MATCH' : 'DRIFTING' });
        } else if (liveHz === -1) {
           setEvaluation({ isMatching: true, status: 'SILENCE' });
        } else {
           // Free singing (no constraints)
           yPos = shrutiEngine.hzToScreenY(liveHz, canvas.height);
           setEvaluation({ isMatching: true, status: 'FREE SINGING' });
        }

        if (liveHz !== -1) {
          traceHistory.current.push({ x: currentX, y: yPos, isMatching });
        }
      }

      // Draw Singer Live Vocal Trace
      if (traceHistory.current.length > 1) {
        for (let i = 1; i < traceHistory.current.length; i++) {
          const pt = traceHistory.current[i];
          const prevPt = traceHistory.current[i-1];
          
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(pt.x, pt.y);
          ctx.strokeStyle = pt.isMatching ? 'var(--trace-live-good)' : 'var(--trace-live-bad)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [constraints, isRecording, playheadX, audioEngine, baseHz, setEvaluation]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />;
}
