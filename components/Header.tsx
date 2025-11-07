import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-900 text-white p-4 shadow-lg border-b-2 border-blue-500">
      <div className="container mx-auto flex items-center justify-center">
        <SparklesIcon className="w-8 h-8 mr-4 text-yellow-300 animate-pulse" />
        <h1 className="text-3xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          AI Photo Merge Studio
        </h1>
      </div>
    </header>
  );
};

export default Header;
