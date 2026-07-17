import React, { useState } from 'react';
import GridCanvas from './GridCanvas';
import TraceEditor from './TraceEditor';
import Timeline from './Timeline';
import ModuleRenderer from './modules/ModuleRenderer';
import { ComponentRegistry } from '../../engine/ComponentRegistry';

export default function DirectorView({ baseHz, constraints, setConstraints }) {
  const [activeTool, setActiveTool] = useState('draw'); 
  const [activeTab, setActiveTab] = useState('editor'); // tabs: editor, project, rhythm, pitch, voice, audio, advanced
  const [activeConstraints, setActiveConstraints] = useState(["BPM", "Shruti", "Gamaka", "Pitch extraction"]);

  const toggleConstraint = (prop) => {
    setActiveConstraints(prev => 
      prev.includes(prop) ? prev.filter(p => p !== prop) : [...prev, prop]
    );
  };

  const tabs = [
    { id: 'editor', label: 'Trace Editor' },
    { id: 'project', label: 'Project & Timeline' },
    { id: 'rhythm', label: 'Laya & Tala' },
    { id: 'pitch', label: 'Pitch & Raga' },
    { id: 'voice', label: 'Voice & Emotion' },
    { id: 'audio', label: 'Audio & Mixing' },
    { id: 'advanced', label: 'Advanced & Sync' },
  ];

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Sidebar Inspector Panel */}
      <div className="sidebar glass-panel" style={{ margin: '10px', width: '400px', display: 'flex', flexDirection: 'column', gap: '15px', overflowY: 'auto' }}>
        <h3>Inspector</h3>
        
        {/* Tab Navigation */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', borderBottom: '1px solid #444', paddingBottom: '10px' }}>
          {tabs.map(tab => (
            <button 
              key={tab.id}
              style={{ 
                backgroundColor: activeTab === tab.id ? 'var(--accent-cyan-dim)' : 'transparent',
                border: activeTab === tab.id ? '1px solid var(--accent-cyan)' : '1px solid #444',
                padding: '4px 8px', fontSize: '0.8em'
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px' }}>
          
          {activeTab === 'editor' && (
            <>
              <TraceEditor activeTool={activeTool} setActiveTool={setActiveTool} />
              <div style={{ marginTop: '20px' }}>
                <h4>Simulation Controls</h4>
                <button style={{ width: '100%', marginTop: '5px' }} onClick={() => setConstraints([])}>Clear Traces</button>
              </div>
            </>
          )}

          {activeTab === 'project' && (
            <>
              <ModuleRenderer title="Project Management" properties={ComponentRegistry.projectManagement} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Timeline Components" properties={ComponentRegistry.timelineComponents} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

          {activeTab === 'rhythm' && (
            <>
              <ModuleRenderer title="Rhythm (Laya)" properties={ComponentRegistry.rhythm} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Indian Classical Rhythm" properties={ComponentRegistry.indianClassicalRhythm} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

          {activeTab === 'pitch' && (
            <>
              <ModuleRenderer title="Pitch" properties={ComponentRegistry.pitch} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Indian Classical Pitch" properties={ComponentRegistry.indianClassicalPitch} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Raga Components" properties={ComponentRegistry.ragaComponents} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Harmony" properties={ComponentRegistry.harmony} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Melody" properties={ComponentRegistry.melody} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

          {activeTab === 'voice' && (
            <>
              <ModuleRenderer title="Voice Analysis" properties={ComponentRegistry.voiceAnalysis} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Pronunciation" properties={ComponentRegistry.pronunciation} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Lyrics" properties={ComponentRegistry.lyrics} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Emotion Mapping" properties={ComponentRegistry.emotionMapping} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

          {activeTab === 'audio' && (
            <>
              <ModuleRenderer title="Audio Signal" properties={ComponentRegistry.audioSignal} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Mixing" properties={ComponentRegistry.mixing} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Mastering" properties={ComponentRegistry.mastering} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

          {activeTab === 'advanced' && (
            <>
              <ModuleRenderer title="Synchronization" properties={ComponentRegistry.synchronization} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="AI Assistance" properties={ComponentRegistry.aiAssistance} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Graphical Visualizations" properties={ComponentRegistry.graphicalVisualizations} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Performance Scoring" properties={ComponentRegistry.performanceScoring} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Collaboration" properties={ComponentRegistry.collaboration} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
              <ModuleRenderer title="Export & Integration" properties={ComponentRegistry.exportIntegration} activeConstraints={activeConstraints} toggleConstraint={toggleConstraint} />
            </>
          )}

        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="view-area" style={{ margin: '10px 10px 10px 0', border: '1px solid rgba(102, 252, 241, 0.2)', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Timeline />
        <GridCanvas 
          baseHz={baseHz} 
          activeTool={activeTool} 
          constraints={constraints}
          setConstraints={setConstraints}
        />
      </div>
    </div>
  );
}
