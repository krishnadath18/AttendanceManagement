import React from 'react';
import './GlassCard.css';

const GlassCard = ({ children }) => {
  return (
    <div className="glass-container">
      {children}
    </div>
  );
};

export default GlassCard;
