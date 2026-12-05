import React from 'react';

interface WarungLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const WarungLogo: React.FC<WarungLogoProps> = ({
  size = 'md',
  showText = true,
}) => {
  const imageSize = showText
    ? size === 'lg'
      ? 'h-14 max-w-[230px]'
      : size === 'sm'
        ? 'h-10 max-w-[175px]'
        : 'h-12 max-w-[200px]'
    : size === 'lg'
      ? 'h-14 w-14'
      : size === 'sm'
        ? 'h-9 w-9'
        : 'h-10 w-10';

  return (
    <img
      src={showText ? '/images/warung-ucok-logo.png' : '/images/warung-ucok-mark.png'}
      alt="Warung Ucok Rambe"
      className={`block object-contain ${imageSize}`}
    />
  );
};
