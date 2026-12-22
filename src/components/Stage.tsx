"use client";

import Lenis from "lenis";
import dynamic from "next/dynamic";
import { Component, useEffect, useState } from "react";
import { measureStops } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

class Boundary extends Component<{ children: React.ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Owns everything behind and around the page: 3D scene, smooth scroll and reveals. */
export function Stage() {
  const [images, setImages] = useState<HTMLImageElement[] | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    measureStops();
    const resize = new ResizeObserver(measureStops);
    resize.observe(document.body);
    window.addEventListener("resize", measureStops);

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          reveal.unobserve(entry.target);
        }),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
    document.documentElement.classList.add("js");

    const lenis = reduced ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });

    if (reduced || !document.createElement("canvas").getContext("webgl2")) setFallback(true);
    else Promise.all([load("/robot.jpg"), load("/logo.png")]).then(setImages, () => setFallback(true));

    return () => {
      resize.disconnect();
      reveal.disconnect();
      window.removeEventListener("resize", measureStops);
      lenis?.destroy();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      {fallback && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/robot.jpg" alt="" className="absolute inset-0 m-auto h-[80%] w-full object-contain opacity-40" />
      )}
      {images && !fallback && (
        <Boundary onFail={() => setFallback(true)}>
          <Scene robot={images[0]} mark={images[1]} />
        </Boundary>
      )}
    </div>
  );
}
