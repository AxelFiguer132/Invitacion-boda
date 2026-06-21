"use client";

import { useEffect } from "react";

type StatusModalProps = {
  isOpen: boolean;
  onClose: () => void;
  type: "success" | "error";
  title: string;
  message: string;
};

export function StatusModal({ isOpen, onClose, type, title, message }: StatusModalProps) {
  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md transform rounded-[2rem] bg-white p-6 shadow-[0_25px_60px_rgba(48,66,51,0.18)] border border-[#7d9b76]/10 text-center soft-ring transition-all">
        {/* Icon Header */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          {type === "success" ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display text-2xl font-bold text-[#304233]">
          {title}
        </h3>

        {/* Message */}
        <p className="mt-3 text-sm leading-6 text-[#60775c]">
          {message}
        </p>

        {/* Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className={`w-full py-3 px-6 rounded-full text-sm font-semibold text-white transition-all active:scale-[0.98] ${
              type === "success" 
                ? "bg-[#7d9b76] hover:bg-[#6c8766]" 
                : "bg-red-500 hover:bg-red-600"
            }`}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
