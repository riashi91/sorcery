import React, { useRef, useState } from 'react';

interface TouchControlsProps {
  onMoveVector: (x: number, y: number) => void;
  onAction: () => void;
  hintMessage: string | null;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveVector,
  onAction,
  hintMessage,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [actionPressed, setActionPressed] = useState(false);

  const maxR = 34;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMoveVector(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMoveVector(0, 0);
  };

  return (
    <div className="pointer-events-none flex w-full items-center justify-between px-4 py-2 sm:px-6">
      {/* Virtual Analog Joystick */}
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.preventDefault();
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current === e.pointerId) {
            e.preventDefault();
            updateFromClient(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current === e.pointerId) {
            e.preventDefault();
            resetStick();
          }
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative flex h-24 w-24 touch-none items-center justify-center rounded-full border-2 border-[#5D6B73]/80 bg-[#1B2429]/80 shadow-lg backdrop-blur-xs"
        aria-label="Віртуальний джойстик"
      >
        <div className="h-12 w-12 rounded-full border border-[#4A5B65]/50" />
        <div
          className="absolute h-10 w-10 rounded-full border-2 border-[#F4C44E] bg-[#7B5294]/85 shadow-md"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Contextual prompt in center on mobile */}
      {hintMessage && (
        <div className="mx-2 max-w-[170px] truncate rounded border border-[#4A5B65]/80 bg-[#182024]/90 px-2.5 py-1 text-center text-[11px] font-medium text-[#F4C44E]">
          {hintMessage}
        </div>
      )}

      {/* ACTION Button */}
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          setActionPressed(true);
          onAction();
        }}
        onPointerUp={() => setActionPressed(false)}
        onPointerCancel={() => setActionPressed(false)}
        onPointerLeave={() => setActionPressed(false)}
        className={`pointer-events-auto flex h-20 w-20 touch-none flex-col items-center justify-center rounded-full border-2 font-display text-sm font-bold tracking-wider shadow-lg transition-transform ${
          actionPressed
            ? 'scale-95 border-[#FFE680] bg-[#F4C44E] text-[#182024]'
            : 'border-[#F4C44E] bg-[#7B5294]/90 text-[#FFF5CC]'
        }`}
        aria-label="Кнопка дії"
      >
        <span>ДІЯ</span>
        <span className="font-sans text-[10px] font-normal opacity-80">ACTION</span>
      </button>
    </div>
  );
};
