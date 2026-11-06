import React, { useEffect, useState } from 'react';

export interface Spark {
  id: string;
  x: number;
  y: number;
  text?: string;
}

interface SparkContainerProps {
  sparks: Spark[];
  onRemove: (id: string) => void;
}

export const SparkContainer: React.FC<SparkContainerProps> = ({ sparks, onRemove }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {sparks.map((spark) => (
        <SparkItem key={spark.id} spark={spark} onRemove={onRemove} />
      ))}
    </div>
  );
};

const SparkItem: React.FC<{ spark: Spark; onRemove: (id: string) => void }> = ({ spark, onRemove }) => {
  const [particles] = useState(() => {
    // Generate 8-12 molten ember particles flying in random angles
    return Array.from({ length: 10 }).map((_, i) => {
      const angle = (i / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const distance = 25 + Math.random() * 45;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 20; // Slight upward bias
      const size = 3 + Math.random() * 3.5;
      const duration = 0.45 + Math.random() * 0.25;
      return { dx, dy, size, duration, color: i % 2 === 0 ? '#F59E0B' : '#F97316' };
    });
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(spark.id);
    }, 800);
    return () => clearTimeout(timer);
  }, [spark.id, onRemove]);

  return (
    <div
      className="absolute"
      style={{
        left: `${spark.x}px`,
        top: `${spark.y}px`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Floating bonus text like +30m */}
      {spark.text && (
        <div
          className="absolute font-black text-sm tracking-tight text-amber-500 dark:text-amber-400 drop-shadow-md animate-spark-float whitespace-nowrap"
          style={{
            transform: 'translate(-50%, -100%)',
          }}
        >
          {spark.text}
        </div>
      )}

      {/* Sparks */}
      {particles.map((p, idx) => (
        <div
          key={idx}
          className="absolute rounded-full animate-spark-burst"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 8px ${p.color}`,
            '--spark-dx': `${p.dx}px`,
            '--spark-dy': `${p.dy}px`,
            '--spark-dur': `${p.duration}s`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
};
