import React from 'react';

interface LoaderProps {
  size?: string; // Dynamically control size
  speed?: string; // Dynamically control speed
}

const Bot: React.FC<LoaderProps> = ({ size = '20%', speed = '3.5s' }) => {
  return (
    <div
      className="loaders"
      style={{
        '--loader-size': size,
        '--speed': speed,
      } as React.CSSProperties}
    >
      {[...Array(10)].map((_, idx) => (
        <span
          key={idx}
          style={{
            '--idx': idx,
          } as React.CSSProperties}
        ></span>
      ))}
    </div>
  );
};

export default Bot;