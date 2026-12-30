import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, type Variants } from 'motion/react';
import { ArrowUp } from 'lucide-react';

/**
 * Global Top Scroll Progress Bar
 * Placed beneath the fixed header & breadcrumb navigation bar
 */
export const ScrollProgressBar: React.FC<{ topOffset?: string }> = ({ topOffset = 'top-16' }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className={`fixed ${topOffset} left-0 right-0 z-[1110] h-[2.5px] bg-transparent pointer-events-none`}>
      <motion.div
        className="h-full bg-gradient-to-r from-[#9f3c16] via-[#d46639] to-[#8b4c00] origin-left shadow-[0_1px_4px_rgba(159,60,22,0.4)]"
        style={{ scaleX }}
      />
    </div>
  );
};

/**
 * Scroll to Top Floating Button with animated circular scroll progress indicator
 */
export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const currentProgress = docHeight > 0 ? Math.min(100, Math.round((scrollY / docHeight) * 100)) : 0;
      setProgressPercent(currentProgress);
      setVisible(scrollY > 280);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  const circumference = 2 * Math.PI * 18;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <motion.button
      type="button"
      onClick={scrollToTop}
      initial={{ opacity: 0, scale: 0.8, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 16 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Scroll back to top"
      title={`Scroll to top (${progressPercent}% read)`}
      className="fixed bottom-6 left-4 sm:left-6 z-[1040] flex items-center justify-center w-11 h-11 rounded-full bg-[#fff8f3]/95 dark:bg-[#1a1412]/95 backdrop-blur-md shadow-[0_8px_20px_rgba(50,30,20,0.18)] hover:shadow-[0_12px_28px_rgba(50,30,20,0.25)] border border-[#dec0b7]/60 dark:border-[#43352f] text-[#9f3c16] dark:text-[#ff8b66] cursor-pointer group transition-colors"
    >
      {/* Circular Progress Ring */}
      <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-0.5" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-[#dec0b7]/30 dark:text-[#43352f]/40"
        />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="text-[#9f3c16] dark:text-[#ff8b66] transition-all duration-100"
        />
      </svg>
      <ArrowUp className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] group-hover:-translate-y-0.5 transition-transform" />
    </motion.button>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  duration?: number;
  className?: string;
  viewportMargin?: string;
  once?: boolean;
}

/**
 * ScrollReveal Wrapper
 * Animates elements into view as the user scrolls through any page
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  direction = 'up',
  distance = 28,
  duration = 0.5,
  className = '',
  viewportMargin = '-40px',
  once = true,
}) => {
  const getInitial = () => {
    switch (direction) {
      case 'up': return { opacity: 0, y: distance };
      case 'down': return { opacity: 0, y: -distance };
      case 'left': return { opacity: 0, x: distance };
      case 'right': return { opacity: 0, x: -distance };
      case 'none': return { opacity: 0 };
    }
  };

  const getTarget = () => {
    switch (direction) {
      case 'up':
      case 'down':
        return { opacity: 1, y: 0 };
      case 'left':
      case 'right':
        return { opacity: 1, x: 0 };
      case 'none':
        return { opacity: 1 };
    }
  };

  return (
    <motion.div
      initial={getInitial()}
      whileInView={getTarget()}
      viewport={{ once, margin: viewportMargin }}
      transition={{
        duration,
        delay,
        ease: [0.21, 0.47, 0.32, 0.98]
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollStaggerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
  viewportMargin?: string;
}

/**
 * ScrollStagger Container
 * Automatically staggers child elements when scrolling into view
 */
export const ScrollStagger: React.FC<ScrollStaggerProps> = ({
  children,
  staggerDelay = 0.08,
  className = '',
  viewportMargin = '-40px',
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: viewportMargin }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const scrollStaggerItem: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.45, 
      ease: [0.21, 0.47, 0.32, 0.98] 
    } 
  }
};
