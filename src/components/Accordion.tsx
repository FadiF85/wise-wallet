// @ts-ignore
import React, { useState, ReactNode } from "react";

type MyAccordionProps = {
    titleSlot: ReactNode;
    bodySlot: ReactNode;
    defaultOpen?: boolean;
};

export const MyAccordion: React.FC<MyAccordionProps> = ({ title, body, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);

    return (
        <div className="border-b border-gray-200">
            <button type="button" className="flex justify-between items-center w-full text-left bg-gray-50 hover:bg-gray-100 transition-colors"
                    onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>

                {title}

                <span className="pr-1">
                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                                        viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"/>
                    </svg>
                </span>

            </button>

            <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen
                        ? "max-h-96 opacity-100"
                        : "max-h-0 opacity-0"
                }`}
            >
                <div className="text-sm text-gray-700">{body}</div>
            </div>
        </div>
    );
};
