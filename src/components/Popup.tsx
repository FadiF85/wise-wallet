// components/Popup.tsx
// @ts-ignore
import React from "react";

type PopupProps = {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
};

export function Popup({ open, onClose, title, children }: PopupProps) {
    if (!open) return null;

    return (
        <div className="fixed top-0 right-0 left-0 bottom-0 z-50 flex items-center justify-center bg-black/40 px-2">
            <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-4">
                <div className="flex items-center justify-between mb-4">
                    {title && <h2 className="text-lg font-semibold">{title}</h2>}
                    <button onClick={onClose} className="text-slate-500 text-sm hover:text-slate-800">
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
