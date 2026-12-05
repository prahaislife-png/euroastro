"use client";

import { useEffect, useRef } from "react";

/** Fades and lifts its children in when they scroll into view. */
export function Reveal({ children, delay = 0, as: Tag = "div", className = "" }: {
  children: React.ReactNode; delay?: number; as?: "div" | "section" | "li"; className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    // Content is visible by default. Only what starts below the fold is hidden, then revealed on scroll,
    // so nothing can stay invisible if scripts fail or a crawler never scrolls.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add("reveal-pre");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.remove("reveal-pre"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tag is one of three plain elements
  const T = Tag as any;
  return <T ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>{children}</T>;
}

/** Leans gently towards the pointer or finger. Children stay fully usable. */
export function Tilt({ children, max = 7 }: { children: React.ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `perspective(900px) rotateY(${Math.max(-1, Math.min(1, x)) * max}deg) rotateX(${Math.max(-1, Math.min(1, -y)) * max}deg)`;
      });
    };
    const reset = () => { el.style.transform = ""; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", reset);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); window.removeEventListener("pointerleave", reset); };
  }, [max]);
  return <div ref={ref} className="tilt">{children}</div>;
}
