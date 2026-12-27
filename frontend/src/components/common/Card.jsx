import React from 'react';

/**
 * Reusable dark workspace surface; route sections control visual hierarchy.
 */
export default function Card({
  children,
  className = '',
  hoverEffect = false,
  padding = 'default',
  onClick,
  as: Component = 'div',
  ...rest
}) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    default: 'p-4 sm:p-5',
    lg: 'p-5 sm:p-7',
  };

  const hoverStyle = hoverEffect
    ? 'pop-group cursor-pointer transition-colors hover:border-genie-600'
    : '';

  return (
    <Component
      onClick={onClick}
      className={`wg-panel ${paddingStyles[padding]} ${hoverStyle} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
