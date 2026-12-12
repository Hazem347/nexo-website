"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Layers, X, Expand } from "lucide-react";

interface PortfolioMediaSlideshowProps {
  coverUrl?: string | null;
  galleryUrls?: string[] | null;
  title: string;
  className?: string;
}

export default function PortfolioMediaSlideshow({
  coverUrl,
  galleryUrls,
  title,
  className = "",
}: PortfolioMediaSlideshowProps) {
  const images = useMemo(() => {
    const raw = [
      ...(coverUrl ? [coverUrl] : []),
      ...(Array.isArray(galleryUrls) ? galleryUrls : []),
    ].filter((u): u is string => Boolean(u && u.trim()));
    return Array.from(new Set(raw));
  }, [coverUrl, galleryUrls]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (images.length <= 1 || paused || lightboxOpen) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(id);
  }, [images.length, paused, lightboxOpen]);

  const safeIndex = images.length > 0 ? index % images.length : 0;

  const goPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (images.length <= 1) return;
    setIndex((prev) => (prev + 1) % images.length);
  };

  if (images.length === 0) {
    return (
      <div
        className={`aspect-video w-full overflow-hidden rounded-xl bg-navy-900 border border-white/[0.06] flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0A1324] to-[#050B14] text-gold/70 ${className}`}
      >
        <Layers size={24} />
        <span className="text-[11px] font-mono tracking-wider text-white/45">
          NEXO PORTFOLIO
        </span>
      </div>
    );
  }

  return (
    <>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onClick={() => setLightboxOpen(true)}
        className={`aspect-video w-full overflow-hidden rounded-xl bg-navy-900 border border-white/[0.06] relative group/media cursor-zoom-in ${className}`}
      >
        {images.map((src, i) => (
          <Image
            key={`${src}-${i}`}
            src={src}
            alt={`${title} - ${i + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover w-full h-full transition-all duration-700 ${
              i === safeIndex
                ? "opacity-95 group-hover/media:opacity-100 group-hover/media:scale-[1.03] z-10"
                : "opacity-0 z-0 pointer-events-none"
            }`}
          />
        ))}

        {/* Expand hint */}
        <span
          aria-hidden="true"
          className="absolute top-2.5 end-2.5 z-20 w-7 h-7 rounded-md bg-[#050B14]/70 border border-white/15 text-white/80 flex items-center justify-center opacity-0 group-hover/media:opacity-100 transition-opacity pointer-events-none"
        >
          <Expand size={13} />
        </span>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous screenshot"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#050B14]/75 border border-white/15 text-white hover:text-gold hover:border-gold/50 flex items-center justify-center opacity-0 group-hover/media:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next screenshot"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#050B14]/75 border border-white/15 text-white hover:text-gold hover:border-gold/50 flex items-center justify-center opacity-0 group-hover/media:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>

            {/* Bottom Gold Indicator Dots */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-2.5 inset-x-0 z-20 flex items-center justify-center gap-1.5"
            >
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === safeIndex
                      ? "w-5 bg-[#EAB308]"
                      : "w-1.5 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Lightbox Gallery Modal */}
      {mounted &&
        lightboxOpen &&
        createPortal(
          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[9999] bg-[#030712]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl rounded-2xl border border-white/15 bg-[#060D1A] p-3 sm:p-5 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-white truncate">
                    {title}
                  </p>
                  <p className="text-xs text-white/50 font-mono">
                    {safeIndex + 1} / {images.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close gallery"
                  className="min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-[#0A1324] text-white/80 hover:text-gold flex items-center justify-center cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[safeIndex]}
                  alt={`${title} full view`}
                  className="w-full h-full object-contain"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#050B14]/80 border border-white/20 text-white hover:text-gold flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#050B14]/80 border border-white/20 text-white hover:text-gold flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center justify-center gap-2 pt-1 overflow-x-auto no-scrollbar">
                  {images.map((src, i) => (
                    <button
                      key={`${src}-thumb-${i}`}
                      type="button"
                      onClick={() => setIndex(i)}
                      className={`relative w-16 aspect-video rounded-md overflow-hidden border transition-all shrink-0 cursor-pointer ${
                        i === safeIndex
                          ? "border-[#EAB308] ring-1 ring-[#EAB308]"
                          : "border-white/15 opacity-55 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
