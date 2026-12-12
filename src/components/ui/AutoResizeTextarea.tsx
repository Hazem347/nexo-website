"use client";

import React, { useEffect, useRef } from "react";

interface AutoResizeTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
}

export default function AutoResizeTextarea({
  value,
  className = "",
  onChange,
  ...props
}: AutoResizeTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 68)}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => {
        const el = e.currentTarget;
        el.style.height = "auto";
        el.style.height = `${Math.max(el.scrollHeight, 68)}px`;
        onChange?.(e);
      }}
      className={`w-full min-h-[96px] px-4 py-3 leading-relaxed rounded-xl bg-[#060D1A]/90 border border-white/10 text-sm text-white outline-none focus:border-[#EAB308] transition-colors resize-none overflow-hidden scrollbar-thin ${className}`}
      {...props}
    />
  );
}
