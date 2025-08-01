import React, { useEffect } from "react";

// Dialog overlay
function DialogOverlay({ open, onClose }) {
    return open ? (
        <div
            className="fixed inset-0 z-40 bg-black bg-opacity-40 transition-opacity animate-fade-in"
            onClick={onClose}
            aria-label="Chiudi la modale"
        />
    ) : null;
}

// Main modal/Dialog
function Dialog({ open, onOpenChange, children }) {
    // Blocca scroll sfondo quando aperto
    useEffect(() => {
        if (open) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
        return () => { document.body.style.overflow = ""; };
    }, [open]);
    if (!open) return null;
    return (
        <>
            <DialogOverlay open={open} onClose={() => onOpenChange(false)} />
            <div
                className="fixed inset-0 z-50 flex items-center justify-center px-2"
                role="dialog"
                aria-modal="true"
            >
                <div className="relative">{children}</div>
            </div>
        </>
    );
}

// DialogContent (il vero contenuto della modale)
function DialogContent({ className = "", children }) {
    return (
        <div
            className={`bg-white dark:bg-zinc-900 rounded-xl shadow-lg p-4 ${className} animate-dialog-pop`}
            tabIndex={-1}
        >
            {children}
        </div>
    );
}

// Header, Title, Description, Footer
function DialogHeader({ className = "", ...props }) {
    return <div className={`mb-2 ${className}`} {...props} />;
}
function DialogTitle({ className = "", children }) {
    return (
        <h2
            className={`text-lg font-bold mb-1 leading-tight text-gray-900 dark:text-white ${className}`}
        >
            {children}
        </h2>
    );
}
function DialogDescription({ className = "", children }) {
    return (
        <p
            className={`text-sm text-gray-500 dark:text-gray-300 ${className}`}
        >
            {children}
        </p>
    );
}
function DialogFooter({ className = "", children }) {
    return (
        <div className={`mt-6 flex gap-2 justify-end ${className}`}>
            {children}
        </div>
    );
}

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter };