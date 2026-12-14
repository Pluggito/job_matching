"use client";

import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white group-[.toaster]:text-[var(--ink)] group-[.toaster]:border-black/10 group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-black/60",
          actionButton:
            "group-[.toast]:bg-[var(--ng)] group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-black/5 group-[.toast]:text-black/60",
        },
      }}
      {...props}
    />
  );
}
