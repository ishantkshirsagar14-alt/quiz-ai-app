import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  variant = 'default',
  className = '',
  hover = false,
  animate = true,
  ...props
}) => {
  const variants = {
    default: 'bg-white/5 backdrop-blur-xl border border-white/10',
    glass: 'bg-white/10 backdrop-blur-xl border border-white/20',
    solid: 'bg-gray-800 border border-gray-700',
    gradient: 'bg-gradient-to-br from-purple-900/50 to-indigo-900/50 border border-purple-500/20',
  };

  const baseClasses = 'rounded-2xl shadow-xl';

  const classes = `
    ${baseClasses}
    ${variants[variant] || variants.default}
    ${hover ? 'hover:border-white/30 hover:shadow-2xl transition-all duration-300' : ''}
    ${className}
  `.trim();

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className={classes}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`p-6 border-b border-white/10 ${className}`}>
    {children}
  </div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`p-6 border-t border-white/10 ${className}`}>
    {children}
  </div>
);

export default Card;
