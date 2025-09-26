
import React from 'react';

interface TagProps {
  children: React.ReactNode;
  className?: string;
}

const Tag: React.FC<TagProps> = ({ children, className }) => {
  return (
    <span
      className={`px-2.5 py-1 text-xs font-semibold rounded-full inline-block ${className}`}
    >
      {children}
    </span>
  );
};

export default Tag;
