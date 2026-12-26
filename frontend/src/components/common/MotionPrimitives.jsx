import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const ATELIER_EASE = [0.22, 1, 0.36, 1];

export const ScrollProgressLine = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-16 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#8d7244] via-[#d9b878] to-[#c8a25f] z-[1999] pointer-events-none"
      aria-hidden="true"
    />
  );
};

export const RevealText = ({
  children,
  delay = 0,
  duration = 0.72,
  className = '',
  inView = false,
}) => {
  const triggerProps = inView
    ? {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 'some' },
      }
    : {
        initial: 'hidden',
        animate: 'visible',
      };

  return (
    <motion.span
      className={`inline-block overflow-hidden align-bottom pb-[0.08em] ${className}`}
      {...triggerProps}
    >
      <motion.span
        className="inline-block will-change-transform"
        variants={{
          hidden: { y: '108%', opacity: 0 },
          visible: {
            y: '0%',
            opacity: 1,
            transition: { duration, delay, ease: ATELIER_EASE },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
};

export const RevealWords = ({
  text,
  delay = 0,
  stagger = 0.045,
  className = '',
  inView = true,
}) => {
  const words = text.split(' ');
  const triggerProps = inView
    ? {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 'some' },
      }
    : {
        initial: 'hidden',
        animate: 'visible',
      };

  return (
    <motion.span className={`inline ${className}`} {...triggerProps}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.26em] last:mr-0"
        >
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '110%', opacity: 0 },
              visible: {
                y: '0%',
                opacity: 1,
                transition: {
                  duration: 0.65,
                  delay: delay + idx * stagger,
                  ease: ATELIER_EASE,
                },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export const RevealSection = ({
  children,
  delay = 0,
  y = 22,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{ duration: 0.68, delay, ease: ATELIER_EASE }}
    className={className}
  >
    {children}
  </motion.div>
);

export const HairlineDraw = ({ delay = 0, className = '', gold = false }) => (
  <motion.div
    initial={{ scaleX: 0, opacity: 0 }}
    whileInView={{ scaleX: 1, opacity: 1 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{ duration: 0.85, delay, ease: ATELIER_EASE }}
    style={{ transformOrigin: '0% 50%' }}
    className={`h-px w-full ${
      gold ? 'bg-[rgba(200,162,95,0.38)]' : 'bg-[rgba(237,227,206,0.09)]'
    } ${className}`}
    aria-hidden="true"
  />
);

export const StaggerGroup = ({
  children,
  className = '',
  stagger = 0.08,
  delay = 0,
}) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 'some' }}
    variants={{
      hidden: {},
      visible: {
        transition: {
          delayChildren: delay,
          staggerChildren: stagger,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '', y = 18 }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.58, ease: ATELIER_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);
