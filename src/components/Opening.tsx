"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const OpeningScene = dynamic(() => import("./OpeningScene"), { ssr: false });

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Scroll-driven opening: face the robot, fly into its eye, cross the world inside
 * and come out on the website. The empty section provides the scroll length.
 */
export function Opening() {
  const track = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [off, setOff] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !document.createElement("canvas").getContext("webgl2")) {
      setOff(true);
      return;
    }
    const robot = new Image();
    robot.onload = () => setImage(robot);
    robot.onerror = () => setOff(true);
    robot.src = "/robot.jpg";

    const root = document.documentElement;
    const update = () => {
      const p = clamp(window.scrollY / (track.current?.offsetHeight || 1));
      progress.current = p;
      root.classList.toggle("in-intro", p < 0.93);
      layer.current!.style.opacity = String(1 - clamp((p - 0.9) / 0.1));
      layer.current!.style.visibility = p >= 1 ? "hidden" : "visible";
      flash.current!.style.opacity = String(clamp(1 - Math.abs(p - 0.89) / 0.07));
      hint.current!.style.opacity = String(1 - clamp(p / 0.08));
      setActive(p < 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.classList.remove("in-intro");
    };
  }, []);

  if (off) return null;

  return (
    <div ref={track} className="h-[340svh] motion-reduce:hidden">
      <div ref={layer} className="fixed inset-0 z-[45] bg-black">
        {image && <OpeningScene image={image} progress={progress} active={active} />}
        <div ref={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#fff_20%,#cfe0ff_55%,#6f86b8)] opacity-0" />
        <div ref={hint} className="hud pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-3">
          Scroll to enter
          <span className="h-10 w-px animate-pulse bg-gradient-to-b from-white to-transparent" />
        </div>
        <a href="#home" className="hud absolute right-5 top-6 py-2 hover:text-white">
          Skip intro
        </a>
      </div>
    </div>
  );
}
