import React from 'react';

export default function ModuleRenderer({ title, properties, activeConstraints, toggleConstraint }) {
  return (
    <div className="module-panel glass-panel" style={{ padding: '15px', marginBottom: '15px' }}>
      <h3 style={{ borderBottom: '1px solid rgba(102, 252, 241, 0.3)', paddingBottom: '8px', marginBottom: '12px' }}>{title}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
        {properties.map(prop => (
          <label key={prop} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85em', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={activeConstraints.includes(prop)} 
              onChange={() => toggleConstraint(prop)}
            />
            {prop}
          </label>
        ))}
      </div>
    </div>
  );
}
