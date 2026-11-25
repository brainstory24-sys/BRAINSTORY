"use client";

import { useEffect, useState } from "react";
import SiteImage from "@/components/SiteImage";

type HeroSliderProps = {
  images: string[];
  /** Milliseconds each photo stays before the next one fades in. */
  interval?: number;
};

/** Full-bleed background that cross-fades between photos on its own. */
export default function HeroSlider({ images, interval = 6000 }: HeroSliderProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % images.length), interval);
    return () => window.clearInterval(timer);
  }, [images.length, interval]);

  return (
    <>
      {images.map((src, index) => (
        <SiteImage
          key={src}
          alt=""
          className={`-z-20 object-cover transition-opacity duration-1000 ${index === active ? "opacity-100" : "opacity-0"}`}
          fill
          priority={index === 0}
          sizes="100vw"
          src={src}
        />
      ))}
    </>
  );
}
