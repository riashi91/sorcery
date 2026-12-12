import React, { useEffect, useRef } from 'react';
import { getSpriteDrawable } from '../game/sprites';
import { SpriteKey } from '../game/types';

interface SpritePreviewProps {
  spriteKey: SpriteKey;
  size?: number;
  version?: number;
  className?: string;
}

export const SpritePreview: React.FC<SpritePreviewProps> = ({
  spriteKey,
  size = 28,
  version = 0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, c.width, c.height);
    const drawable = getSpriteDrawable(spriteKey);
    const scale = Math.min(c.width / drawable.width, c.height / drawable.height);
    const dw = drawable.width * scale;
    const dh = drawable.height * scale;
    const dx = (c.width - dw) / 2;
    const dy = (c.height - dh) / 2;
    ctx.drawImage(drawable, dx, dy, dw, dh);
  }, [spriteKey, size, version]);

  return (
    <canvas
      ref={canvasRef}
      width={size * 2}
      height={size * 2}
      className={`shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
