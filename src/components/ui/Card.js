import React from "react";
function Card({ className = "", ...props }) {
    return (
        <div
            className={`bg-white dark:bg-zinc-800 rounded-xl shadow border border-zinc-200 dark:border-zinc-700 ${className}`}
            {...props}
        />
    );
}
export default Card;