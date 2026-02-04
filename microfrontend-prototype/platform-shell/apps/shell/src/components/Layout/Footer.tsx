import React from 'react';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} EdTech Platform. All rights reserved.</p>
        <p>Version 1.0.0</p>
      </div>
    </footer>
  );
}
