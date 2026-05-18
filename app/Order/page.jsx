'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import './Order.css';

export default function OrderEntryPage() {
  const router = useRouter();
  const [underConstruction, setUnderConstruction] = useState(false);

  const handleSelect = (service) => {
    if (service === 'dine-in') {
      router.push('/Order/in');
    } else {
      setUnderConstruction(true);
    }
  };

  if (underConstruction) {
    return (
      <div className="order-minimal-page">
        <button onClick={() => setUnderConstruction(false)} className="minimal-back-btn" style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="order-minimal-bg" />
        
        <motion.div 
          className="order-minimal-container"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: '600px', width: '90%', textAlign: 'center' }}
        >
          <div style={{
            width: '100%',
            borderRadius: '32px',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
            background: 'rgba(255, 255, 255, 0.01)',
            backdropFilter: 'blur(20px)',
            position: 'relative',
            padding: '2.5rem 1.5rem'
          }}>
            <video 
              src="/assets/videos/under-work.mp4" 
              autoPlay 
              loop 
              muted 
              playsInline
              style={{
                width: '100%',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                marginBottom: '1.5rem',
                display: 'block'
              }}
            />
            <h2 className="londrina-shadow-regular text-gold-gradient" style={{ fontSize: '2rem', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 0.5rem 0' }}>
              UNDER CONSTRUCTION
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', margin: '0' }}>
              We are currently crafting a premium experience for this section. Please check back soon!
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="order-minimal-page">
      <Link href="/" className="minimal-back-btn">
        <ArrowLeft size={20} />
        <span>Back</span>
      </Link>

      <div className="order-minimal-bg" />
      
      <motion.div 
        className="order-minimal-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="order-minimal-title londrina-shadow-regular text-gold-gradient">SELECT SERVICE</h1>
        
        <div className="order-minimal-options">
          <motion.div 
            className="order-option-card"
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect('delivery')}
          >
            <div className="option-icon delivery-icon"></div>
            <span>Delivery</span>
          </motion.div>

          <motion.div 
            className="order-option-card"
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect('dine-in')}
          >
            <div className="option-icon takeout-icon"></div>
            <span>Dine-in / Takeaway</span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
