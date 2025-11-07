import React from 'react';

const Loader: React.FC<{ message?: string }> = ({ message = 'Processing your masterpiece...' }) => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex flex-col justify-center items-center z-50">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-400 mb-4"></div>
      <p className="text-white text-lg font-semibold">{message}</p>
      <p className="text-gray-300 mt-2 text-sm">This may take a moment. Please don't close the tab.</p>
    </div>
  );
};

export default Loader;
