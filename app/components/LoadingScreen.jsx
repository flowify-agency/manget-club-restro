'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './LoadingScreen.css';

export default function LoadingScreen({ onLoadingComplete }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
      setTimeout(() => {
        onLoadingComplete?.();
      }, 800); // Wait for exit animation
    }, 4000); // 4 seconds loading

    return () => clearTimeout(timer);
  }, [onLoadingComplete]);

  const people = [
    { id: 1, src: '/imgs/ppl/person-svgrepo-com.svg', delay: 0 },
    { id: 2, src: '/imgs/ppl/person-svgrepo-com (1).svg', delay: 0.2 },
    { id: 3, src: '/imgs/ppl/person-svgrepo-com (2).svg', delay: 0.4 },
    { id: 4, src: '/imgs/ppl/person-svgrepo-com (3).svg', delay: 0.6 },
    { id: 5, src: '/imgs/ppl/person-svgrepo-com (4).svg', delay: 0.8 },
    { id: 6, src: '/imgs/ppl/svgviewer-output (8).svg', delay: 1.0 },
  ];

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Background */}
          <div className="loading-bg" />

          {/* Magnet - comes from right */}
          <motion.div
            className="loading-magnet"
            initial={{ x: '100vw', rotate: 45, scale: 0.5 }}
            animate={{ 
              x: '20vw', 
              rotate: 45, 
              scale: 1,
              transition: {
                duration: 1.2,
                ease: [0.34, 1.56, 0.64, 1]
              }
            }}
          >
            <motion.img
              src="/imgs/magnet.svg"
              alt="Magnet"
              className="magnet-icon"
              animate={{
                scale: [1, 1.1, 1],
              
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
            
            {/* Magnetic field waves */}
            <motion.div
              className="magnetic-wave wave-1"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeOut'
              }}
            />
            <motion.div
              className="magnetic-wave wave-2"
              animate={{
                scale: [1, 1.8, 1],
                opacity: [0.2, 0, 0.2]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeOut',
                delay: 0.5
              }}
            />
          </motion.div>

          {/* People - attracted from left */}
          <div className="loading-people">
            {people.map((person, index) => (
              <motion.div
                key={person.id}
                className="person-wrapper"
                initial={{ 
                  x: '-100vw', 
                  y: Math.random() * 200 - 100,
                  opacity: 0,
                  scale: 0.5
                }}
                animate={{ 
                  x: ['-100vw', '40vw', '45vw'],
                  y: [
                    Math.random() * 200 - 100,
                    Math.random() * 100 - 50,
                    (index - 2.5) * 60
                  ],
                  opacity: [0, 1, 1],
                  scale: [0.5, 1, 0.8],
                  rotate: [0, Math.random() * 20 - 10, 0]
                }}
                transition={{
                  duration: 2,
                  delay: 1.2 + person.delay,
                  ease: [0.34, 1.56, 0.64, 1],
                  times: [0, 0.7, 1]
                }}
              >
                <motion.img
                  src={person.src}
                  alt={`Person ${person.id}`}
                  className="person-icon"
                  animate={{
                    x: [0, -5, 0, 5, 0],
                    y: [0, -3, 0, 3, 0]
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: person.delay
                  }}
                />
              </motion.div>
            ))}
          </div>

          {/* Loading text */}
      

          {/* Progress bar */}
          <motion.div
            className=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
          >
            <motion.div
              className=""
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 3.5, ease: 'easeInOut' }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
