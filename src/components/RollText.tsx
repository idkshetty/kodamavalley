import React from 'react';

interface RollTextProps {
  text: string;
  className?: string;
}

export const RollText: React.FC<RollTextProps> = ({ text, className = '' }) => {
  return (
    <span className={`roll ${className}`}>
      <span className="roll__said">{text}</span>
      <span className="roll__chars" aria-hidden="true">
        {Array.from(text).map((char, idx) => (
          <span
            key={`${char}-${idx}`}
            className="roll__char"
            data-char={char === ' ' ? '\u00A0' : char}
            style={{ ['--i' as string]: idx }}
          />
        ))}
      </span>
    </span>
  );
};
