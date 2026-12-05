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
  /** Drawn on top of the photo, e.g. the scanner status chip. */
  overlay?: React.ReactNode;
};

/**
 * Shows the photo with four draggable corner handles. Corners are kept in the
 * photo's own pixels, so the estimator gets the same numbers at any screen size.
 */
export function CornerEditor({ src, width, height, corners, onChange, overlay }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0); // displayed px per photo px
  const [dragging, setDragging] = useState<number | null>(null);
  // Read in pointermove so the first moves count before React re-renders.
  const draggingRef = useRef<number | null>(null);
  // Tap-to-place, the non-drag way to move a corner (WCAG 2.5.7):
  // tap a circle to pick it, then tap the photo where it goes.
  const [selected, setSelected] = useState<number | null>(null);
  const movedRef = useRef(false);

  // Fit the photo inside the space its parent gives it: full width, or full height for tall photos.
  const [fitWidth, setFitWidth] = useState<number | null>(null);
  useEffect(() => {
    const area = boxRef.current?.parentElement;
    if (!area) return;
    const fit = () => {
      const { width: w, height: h } = area.getBoundingClientRect();
      setFitWidth(Math.max(0, Math.min(w, h * (width / height))));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
  }, [width, height]);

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
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
      onClick={(e) => {
        if (selected === null || e.target !== e.currentTarget.querySelector("img")) return;
        const rect = boxRef.current!.getBoundingClientRect();
        move(selected, {
          x: ((e.clientX - rect.left) / rect.width) * width,
          y: ((e.clientY - rect.top) / rect.height) * height,
        });
        setSelected(null);
      }}
      style={{
        aspectRatio: `${width} / ${height}`,
        width: fitWidth ?? "100%",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local object URL, not a remote image */}
      <img
        src={src}
        alt="Your photo of the salted pavement"
        draggable={false}
        className="absolute inset-0 size-full rounded-[18px]"
      />

      {/* The square's outline, drawn in photo pixels. */}
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        {/* Dark under-stroke so the outline shows on white salt and dark pavement. */}
        <polygon
          points={corners.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          stroke="rgb(11 18 24 / 0.6)"
          strokeWidth={5}
          vectorEffect="non-scaling-stroke"
        />
        <polygon
          points={corners.map((c) => `${c.x},${c.y}`).join(" ")}
          fill="none"
          stroke="#9CC7E4"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {scale > 0 &&
        corners.map((c, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${NAMES[i]} corner. Drag it, or tap it and then tap the square's ${NAMES[i].toLowerCase()} corner. Arrow keys also move it.`}
            aria-pressed={selected === i}
            className={`absolute flex touch-none items-center justify-center rounded-full border-[1.5px] border-foreground/35 bg-linear-to-b from-white to-[#C9D3DC] ${SHADOW} outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${selected === i ? "ring-4 ring-[#9CC7E4]" : ""}`}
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
              movedRef.current = false;
              setDragging(i);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current !== i) return;
              movedRef.current = true;
              move(i, pointFromEvent(e));
            }}
            onPointerUp={() => {
              draggingRef.current = null;
              setDragging(null);
              // A tap without movement picks this corner for tap-to-place.
              if (!movedRef.current) setSelected((cur) => (cur === i ? null : i));
              else setSelected(null);
            }}
            onPointerCancel={() => {
              draggingRef.current = null;
              setDragging(null);
            }}
            onKeyDown={(e) => onKeyDown(i, e)}
          >
            <span className="size-2.5 rounded-full bg-primary" />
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
      {overlay}
    </div>
  );
}
