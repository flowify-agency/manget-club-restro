'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import './Order.css';

export default function OrderEntryPage() {
  const router = useRouter();

  const handleSelect = (service) => {
    if (service === 'dine-in') {
      router.push('/Order/in');
    } else {
      router.push(`/online?service=${service}`);
    }
  };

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
