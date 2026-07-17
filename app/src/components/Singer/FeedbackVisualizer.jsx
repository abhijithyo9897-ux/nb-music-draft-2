import React from 'react';

export default function FeedbackVisualizer({ isRecording, evaluation }) {
  if (!isRecording || !evaluation) return null;
  
  const isMatch = evaluation.isMatching;
  const statusClass = isMatch ? 'feedback-good' : 'feedback-bad';

  return (
    <div className="hud-overlay">
      <div className={`feedback-text ${statusClass}`}>{evaluation.status}</div>
    </div>
  );
}
