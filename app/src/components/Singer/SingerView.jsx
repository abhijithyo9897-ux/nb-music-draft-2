import React, { useState, useEffect, useRef } from 'react';
import PerformanceHUD from './PerformanceHUD';
import FeedbackVisualizer from './FeedbackVisualizer';
import LiveVocalTrace from './LiveVocalTrace';
import { AudioEngine } from '../../engine/AudioEngine';

export default function SingerView({ baseHz, constraints }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioEngine, setAudioEngine] = useState(null);
  const [evaluation, setEvaluation] = useState({ isMatching: true, status: 'SILENCE' });

  const toggleRecording = async () => {
    if (isRecording) {
      if (audioEngine) audioEngine.stop();
      setIsRecording(false);
      setAudioEngine(null);
    } else {
      const engine = new AudioEngine();
      const success = await engine.initialize();
      if (success) {
        setAudioEngine(engine);
        setIsRecording(true);
      } else {
        alert("Microphone access denied or unavailable.");
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioEngine) audioEngine.stop();
    };
  }, [audioEngine]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      
      <PerformanceHUD isRecording={isRecording} setIsRecording={toggleRecording} />

      {/* Main HUD Canvas Area */}
      <div className="view-area" style={{ margin: '0 10px 10px 10px', border: '1px solid rgba(102, 252, 241, 0.2)', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
        
        <FeedbackVisualizer isRecording={isRecording} evaluation={evaluation} />
        <LiveVocalTrace 
          baseHz={baseHz} 
          constraints={constraints} 
          isRecording={isRecording} 
          audioEngine={audioEngine}
          setEvaluation={setEvaluation}
        />
        
      </div>
    </div>
  );
}
