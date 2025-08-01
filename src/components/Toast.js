import React from 'react';

const Toast = ({ toasts }) => {
    return (
        <div className="fixed top-4 right-4 space-y-3 z-50">
            {toasts.map(({ id, message, type }) => (
                <div
                    key={id}
                    className={`p-4 rounded-lg shadow-md text-white transition-transform duration-300 
                        ${type === 'success' ? 'bg-green-600' : ''}
                        ${type === 'error' ? 'bg-red-600' : ''}
                        ${type === 'warning' ? 'bg-yellow-600' : ''}
                    `}
                >
                    {message}
                </div>
            ))}
        </div>
    );
};

export default Toast;
