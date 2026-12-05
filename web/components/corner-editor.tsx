"use client";

import { useEffect, useRef, useState } from "react";
import type { Corners, Point } from "./photo-store";

const HANDLE = 44; // px, handle diameter (DESIGN.md, Screens > Photo)
const LOUPE = 120; // px, loupe diameter
const ZOOM = 2;
const SHADOW = "shadow-[0_2px_8px_rgb(31_35_40/0.18)]";
const NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];

/** Corners placed 20% in from each edge, so all four are easy to grab. */
export function defaultCorners(width: number, height: number): Corners {
  const dx = width * 0.2;
  const dy = height * 0.2;
  return [
    { x: dx, y: dy },
    { x: width - dx, y: dy },
    { x: width - dx, y: height - dy },
    { x: dx, y: height - dy },
  ];
}

type Props = {
  src: string;
  width: number;
  height: number;
  corners: Corners;
  onChange: (corners: Corners) => void;
};

/**
 * Shows the photo with four draggable corner handles. Corners are kept in the
 * photo's own pixels, so the estimator gets the same numbers at any screen size.
 */
export function CornerEditor({ src, width, height, corners, onChange }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0); // displayed px per photo px
  const [dragging, setDragging] = useState<number | null>(null);
  // Read in pointermove so the first moves count before React re-renders.
  const draggingRef = useRef<number | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setScale(box.getBoundingClientRect().width / width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [width]);

  function move(index: number, point: Point) {
    const next = [...corners] as Corners;
    next[index] = {
      x: Math.min(width, Math.max(0, point.x)),
      y: Math.min(height, Math.max(0, point.y)),
    };
    onChange(next);
  }

  function pointFromEvent(e: React.PointerEvent): Point {
    const rect = boxRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
  }

  function onKeyDown(index: number, e: React.KeyboardEvent) {
    const step = (e.shiftKey ? 20 : 4) / (scale || 1);
    const delta: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    move(index, { x: corners[index].x + d.x, y: corners[index].y + d.y });
  }

  const displayW = width * scale;
  const displayH = height * scale;
  const active = dragging === null ? null : corners[dragging];

  return (
    <div
      ref={boxRef}
      className="relative mx-auto select-none"
      style={{
        aspectRatio: `${width} / ${height}`,
        // Keep tall photos short enough that the button below stays on screen.
        width: `min(100%, calc((100dvh - 260px) * ${width / height}))`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL, not a remote image */}
      <img
        src={src}
        alt="Your photo of the salted pavement"
        draggable={false}
        className="absolute inset-0 size-full rounded-lg"
      />

      {/* The square's outline, drawn in photo pixels. */}
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        <polygon
          points={corners.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {scale > 0 &&
        corners.map((c, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${NAMES[i]} corner. Drag onto the square's ${NAMES[i].toLowerCase()} corner, or use the arrow keys.`}
            className={`absolute flex touch-none items-center justify-center rounded-full border-2 border-input bg-white ${SHADOW} outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}
            style={{
              width: HANDLE,
              height: HANDLE,
              left: c.x * scale - HANDLE / 2,
              top: c.y * scale - HANDLE / 2,
              cursor: dragging === i ? "grabbing" : "grab",
            }}
            onPointerDown={(e) => {
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Pointer already gone; the drag still works without capture.
              }
              draggingRef.current = i;
              setDragging(i);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current === i) move(i, pointFromEvent(e));
            }}
            onPointerUp={() => {
              draggingRef.current = null;
              setDragging(null);
            }}
            onPointerCancel={() => {
              draggingRef.current = null;
              setDragging(null);
            }}
            onKeyDown={(e) => onKeyDown(i, e)}
          >
            <span className="size-2 rounded-full bg-primary" />
          </button>
        ))}

      {/* Loupe: a 2x view of the area under the thumb, shown above it. */}
      {active && scale > 0 && (
        <div
          aria-hidden
          className={`pointer-events-none absolute overflow-hidden rounded-full border-2 border-white bg-foreground ${SHADOW}`}
          style={{
            width: LOUPE,
            height: LOUPE,
            left: Math.min(displayW - LOUPE, Math.max(0, active.x * scale - LOUPE / 2)),
            top:
              active.y * scale - LOUPE - HANDLE >= 0
                ? active.y * scale - LOUPE - HANDLE
                : active.y * scale + HANDLE,
            backgroundImage: `url(${src})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${displayW * ZOOM}px ${displayH * ZOOM}px`,
            backgroundPosition: `${LOUPE / 2 - active.x * scale * ZOOM}px ${LOUPE / 2 - active.y * scale * ZOOM}px`,
          }}
        >
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-white" />
        </div>
      )}
    </div>
  );
}
