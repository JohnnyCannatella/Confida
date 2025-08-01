import React from "react";
function Button({ children, className = "", variant, size, ...props }) {
    let base =
        "inline-flex items-center justify-center font-semibold rounded transition focus:outline-none focus:ring-2 focus:ring-green-500";
    let variantClass = variant === "ghost"
        ? "bg-transparent hover:bg-gray-200 text-green-600"
        : variant === "secondary"
            ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
            : "bg-green-500 text-white hover:bg-green-600";
    let sizeClass = size === "sm"
        ? "text-sm px-3 py-1"
        : size === "icon"
            ? "w-9 h-9 p-0"
            : "px-4 py-2";

    return (
        <button className={`${base} ${variantClass} ${sizeClass} ${className}`} {...props}>
            {children}
        </button>
    );
}
export default Button;