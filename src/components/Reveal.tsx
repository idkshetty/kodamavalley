import React from 'react';
import { motion } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface LineRevealProps {
  lines: string[];
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  delay?: number;
  immediate?: boolean;
}

export const LineReveal: React.FC<LineRevealProps> = ({
  lines,
  className = '',
  as = 'h2',
  delay = 0,
  immediate = false,
}) => {
  const Tag = as;

  return (
    <Tag className={className} style={{ margin: 0 }}>
      {lines.map((line, i) => (
        <span
          key={`${line}-${i}`}
          style={{
            display: 'block',
            overflow: 'hidden',
            paddingBottom: '0.06em',
          }}
        >
          <motion.span
            style={{ display: 'block' }}
            initial={{ y: '105%' }}
            {...(immediate
              ? { animate: { y: '0%' } }
              : {
                  whileInView: { y: '0%' },
                  viewport: { once: true, amount: 0.25 },
                })}
            transition={{
              duration: 0.85,
              delay: delay + i * 0.08,
              ease: EDITORIAL_EASE,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  immediate?: boolean;
}

export const FadeUp: React.FC<FadeUpProps> = ({
  children,
  delay = 0,
  className = '',
  style,
  immediate = false,
}) => {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 22 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.18 },
          })}
      transition={{
        duration: 0.72,
        delay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
};

interface ImageCurtainProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
  immediate?: boolean;
  delay?: number;
}

export const ImageCurtain: React.FC<ImageCurtainProps> = ({
  src,
  alt,
  className = '',
  style,
  imgStyle,
  immediate = false,
  delay = 0.08,
}) => {
  return (
    <motion.div
      className={className}
      style={{ overflow: 'hidden', ...style }}
      initial={{ clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.85 }}
      {...(immediate
        ? { animate: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 } }
        : {
            whileInView: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
            viewport: { once: true, amount: 0.15 },
          })}
      transition={{
        duration: 1.05,
        delay,
        ease: EDITORIAL_EASE,
      }}
    >
      <motion.img
        src={src}
        alt={alt}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          ...imgStyle,
        }}
        initial={{ scale: 1.08 }}
        {...(immediate
          ? { animate: { scale: 1 } }
          : {
              whileInView: { scale: 1 },
              viewport: { once: true, amount: 0.15 },
            })}
        transition={{
          duration: 1.25,
          delay,
          ease: EDITORIAL_EASE,
        }}
      />
    </motion.div>
  );
};
