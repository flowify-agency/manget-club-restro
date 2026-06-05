"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useCart } from "@/lib/cart";
import {
  Trash2, Plus, Minus, CreditCard, Banknote,
  UserRound, ArrowLeft,
  ChevronRight, Ticket, MessageSquare, X, Check, MapPin, Navigation,
  Bookmark, Clock, Heart, Edit3, Menu, ShoppingBag, History, BookOpen, Home
} from "lucide-react";
import MenuItemImage from "@/app/components/MenuItemImage";
import { motion, AnimatePresence } from "motion/react";
import Magnet from "@/app/components/Magnet";
// Fetch restaurant data for branding

// Tip options
const tipOptions = [
  { id: 'none', label: 'Not This Time', amount: 0 },
  { id: '20', label: '₹20', amount: 20 },
  { id: '40', label: '₹40', amount: 40 },
  { id: '50', label: '₹50', amount: 50 },
  { id: 'custom', label: '+ Custom', amount: 0 },
];

// Customization options (can be expanded per item type)
const customizationOptions = [
  { id: 'spice-mild', label: 'Mild Spice', category: 'spice' },
  { id: 'spice-medium', label: 'Medium Spice', category: 'spice' },
  { id: 'spice-hot', label: 'Extra Spicy', category: 'spice' },
  { id: 'no-onion', label: 'No Onion', category: 'preference' },
  { id: 'no-garlic', label: 'No Garlic', category: 'preference' },
];





// CartItem Component
function CartItem({ item, index, removingItemId, updateQuantity, removeFromCart, openItemEdit, handleSaveForLater }) {
  const hasImage = item.image || item.imageUrl;

  return (
    <div
      key={item.menuItemId}
      className={`mx-1 my-1.5 p-2 rounded-xl bg-white border transition-all duration-300 flex items-center gap-3 active:scale-[0.98] cursor-pointer ${
        removingItemId === item.menuItemId
          ? 'animate-slide-out-left'
          : 'border-red-500/30 shadow-[0_6px_12px_rgba(239,68,68,0.03)]'
      }`}
      style={{
        animationDelay: removingItemId === item.menuItemId ? '0s' : `${index * 0.05}s`,
        animationFillMode: 'forwards'
      }}
    >
      {/* Left: Food Image or Professional Text Placeholder */}
      <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-50 border border-zinc-100/60 shrink-0 relative flex items-center justify-center">
        {hasImage ? (
          <img 
            src={item.image || item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-115"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-50 px-1 text-center">
            <span className="text-[6.5px] font-black tracking-tighter text-zinc-400 uppercase leading-none">
              No Image
            </span>
          </div>
        )}
        {/* Floating Price Tag over image */}
        <div className="absolute bottom-0.5 right-0.5 bg-black/85 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-black tracking-wider text-white">
          ₹{item.price}
        </div>
      </div>

      {/* Center: Info Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
          <h3 className="text-[10px] font-black tracking-tight text-zinc-900 truncate uppercase">
            {item.name}
          </h3>
        </div>
        <p className="text-[8.5px] leading-snug text-zinc-400 font-semibold line-clamp-1">
          {item.itemNote 
            ? `📝 ${item.itemNote}` 
            : item.customizations?.length > 0 
              ? item.customizations.map(c => customizationOptions.find(o => o.id === c)?.label).filter(Boolean).join(', ') 
              : 'Delicately prepared with hand-selected local premium fresh ingredients.'
          }
        </p>
      </div>

      {/* Right: Add / Count Controls & Trash */}
      <div className="shrink-0 flex items-center justify-center pl-1 gap-2">
        {/* Quantity Controls */}
        <div className="flex flex-col items-center gap-0.5 bg-red-50/40 rounded-full p-0.5 border border-red-100/50">
          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              updateQuantity(item.menuItemId, item.quantity + 1);
            }}
            className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center active:scale-90 transition-transform font-black text-[10px]"
          >
            +
          </button>
          <span className="text-[8.5px] font-black text-red-600 w-3 text-center leading-none">
            <OdometerNumber value={item.quantity.toString()} />
          </span>
          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              updateQuantity(item.menuItemId, item.quantity - 1);
            }}
            className="w-5 h-5 rounded-full bg-white border border-red-200 text-red-500 flex items-center justify-center active:scale-90 transition-transform font-bold text-[10px]"
          >
            -
          </button>
        </div>

      
      </div>
    </div>
  );}
// SavedItem Component
function SavedItem({ item, index, addingToCartId, handleMoveToCart, removeFromSaved }) {
  return (
    <div
      key={item.menuItemId}
      className={`bg-zinc-50 border border-zinc-100 rounded-xl p-3 flex items-center justify-between gap-4 ${addingToCartId === item.menuItemId
          ? 'animate-slide-out-left'
          : 'animate-scale-in'
        }`}
      style={{
        animationDelay: addingToCartId === item.menuItemId ? '0s' : `${index * 0.05}s`,
        animationFillMode: 'forwards'
      }}
    >
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-black truncate">{item.name}</h4>
        <div className="text-xs text-zinc-500 mt-0.5 flex items-baseline gap-0.5">
          <span>₹</span>
          <OdometerNumber value={item.price.toString()} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleMoveToCart(item)}
          className="px-4 py-2 bg-black text-white rounded-full text-[10px] font-bold uppercase tracking-wider active:scale-95 transition-all"
        >
          Add
        </button>
        <button
          onClick={() => removeFromSaved(item.menuItemId)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-red-500 active:scale-90 transition-all"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

// OdometerNumber component
function OdometerNumber({ value, className = "" }) {
  const digits = value.toString().split('');

  return (
    <div className={`inline-flex ${className}`}>
      {digits.map((digit, idx) => (
        <div key={idx} className="relative h-5 w-3 overflow-hidden">
          <div
            className="flex flex-col transition-transform duration-300 ease-out"
            style={{
              transform: `translateY(-${parseInt(digit) * 20}px)`
            }}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <span key={num} className="h-5 leading-5 text-center block">
                {num}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Confetti function
const createConfetti = () => {
  const colors = ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'];
  const confettiCount = 70;

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = window.innerWidth / 2 + 'px';
    confetti.style.top = window.innerHeight / 2 + 'px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
    document.body.appendChild(confetti);

    const angle = (Math.PI * 2 * i) / confettiCount;
    const velocity = 5 + Math.random() * 5;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let velX = Math.cos(angle) * velocity;
    let velY = Math.sin(angle) * velocity - 3;

    const animate = () => {
      x += velX;
      y += velY;
      velY += 0.1;
      confetti.style.left = x + 'px';
      confetti.style.top = y + 'px';
      confetti.style.opacity = Math.max(0, 1 - (y - window.innerHeight / 2) / 300);

      if (y < window.innerHeight + 100) {
        requestAnimationFrame(animate);
      } else {
        try {
          if (confetti.parentNode) {
            confetti.parentNode.removeChild(confetti);
          }
        } catch (e) {
          // Silently ignore
        }
      }
    };
    animate();
  }
};

const paymentOptions = [
  { id: "pay-now", label: "Pay Now", svg: "/assets/icons/payment/v2/pay-online.svg", desc: "Online payment" },
  { id: "pay-counter", label: "At Counter", svg: "/assets/icons/payment/v2/at-counter.svg", desc: "Pay when ready" },
  { id: "pay-table", label: "At Table", svg: "/assets/icons/payment/v2/at-table.svg", desc: "Staff comes to you" },
];

export default function CartPage() {
  const { tableId, cartId } = useParams();
  const router = useRouter();
  const cartContext = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const brandName = "Magnet Club & Restro";
  const brandingLoading = false;

  // Initialize cart for this table
  useEffect(() => {
    if (tableId) {
      cartContext.initializeCart(tableId);
    }
  }, [tableId, cartContext]);

  // Get table-specific cart data
  const cart = cartContext.getCart(tableId);
  const cartCount = cartContext.getCartCount(tableId);
  const cartTotal = cartContext.getCartTotal(tableId);
  const updateQuantity = (menuItemId, quantity) => cartContext.updateQuantity(tableId, menuItemId, quantity);
  const removeFromCart = (menuItemId) => cartContext.removeFromCart(tableId, menuItemId);
  const clearCart = () => cartContext.clearCart(tableId);
  const updateItemNote = (menuItemId, note) => cartContext.updateItemNote?.(tableId, menuItemId, note);
  const updateCustomizations = (menuItemId, customizations) => cartContext.updateCustomizations?.(tableId, menuItemId, customizations);
  const saveForLater = (menuItemId) => cartContext.saveForLater?.(tableId, menuItemId);
  const savedItems = cartContext.getSavedItems?.(tableId) || [];
  const moveToCart = (item) => cartContext.moveToCart?.(tableId, item);
  const removeFromSaved = (menuItemId) => cartContext.removeFromSaved?.(tableId, menuItemId);

  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showBillDetails, setShowBillDetails] = useState(false);

  // Location verification states
  const [locationStatus, setLocationStatus] = useState('idle'); // idle, checking, verified, denied, too_far
  const [locationError, setLocationError] = useState('');
  const [userDistance, setUserDistance] = useState(null);
  const [isLocationBlockVisible, setIsLocationBlockVisible] = useState(true);

  useEffect(() => {
    if (locationStatus === 'verified') {
      const timer = setTimeout(() => {
        setIsLocationBlockVisible(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [locationStatus]);

  // Phone number for order
  const [orderPhone, setOrderPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Coupon code (phone number) state
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponPhone, setCouponPhone] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Tip state
  const [selectedTip, setSelectedTip] = useState(null);
  const [customTipAmount, setCustomTipAmount] = useState('');
  const [tipError, setTipError] = useState(false); // For tip validation
  const tipSectionRef = useRef(null); // For scrolling to tip section

  // Item editing state
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingItemNote, setEditingItemNote] = useState('');
  const [editingCustomizations, setEditingCustomizations] = useState([]);

  // Toast notification for save for later
  const [savedToast, setSavedToast] = useState(null); // { name: 'Item Name' }
  const [removingItemId, setRemovingItemId] = useState(null); // For exit animation
  const [isTransitioning, setIsTransitioning] = useState(false); // For smooth layout transition
  const [addingToCartId, setAddingToCartId] = useState(null); // For move to cart animation
  const [isAddingToCart, setIsAddingToCart] = useState(false); // For cart appearing animation

  // Order error state
  const [orderError, setOrderError] = useState(null); // { message: 'Error text' }

  // Order animation states
  const [orderAnimationStage, setOrderAnimationStage] = useState('idle'); // idle, loading, paper, flying, success
  const [paperPosition, setPaperPosition] = useState({ bottom: 100, opacity: 1 });

  // Image loading state
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadedImagesCount, setLoadedImagesCount] = useState(0);

  // Deposit balance (dynamically fetched from reservations based on phone number)
  const [depositBalance, setDepositBalance] = useState(0);
  const [phoneToCheck, setPhoneToCheck] = useState("");

  // Create order via API
  const createOrder = async (orderData) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.error || 'Failed to create order');
    return result.data._id;
  };

  // Calculate tip amount
  const tipAmount = selectedTip === 'custom'
    ? (parseInt(customTipAmount) || 0)
    : (tipOptions.find(t => t.id === selectedTip)?.amount || 0);

  // Calculate customization extras
  const customizationTotal = (cart || []).reduce((sum, item) => {
    const itemCustomizations = item.customizations || [];
    const addonTotal = itemCustomizations.reduce((acc, custId) => {
      const cust = customizationOptions.find(c => c.id === custId);
      return acc + (cust?.price || 0);
    }, 0);
    return sum + (addonTotal * item.quantity);
  }, 0);

  // Estimated time based on cart items
  const estimatedTime = Math.max(15, Math.min(45, 10 + (cartCount * 3)));

  // Load stored phone on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedPhone = localStorage.getItem('customerPhone');
      if (storedPhone) {
        setOrderPhone(storedPhone.replace('+91', ''));
      }
    }
  }, []);

  // Preload payment method SVGs (SVGs are lightweight, so just mark as loaded)
  useEffect(() => {
    setImagesLoaded(true);
  }, []);

  const subtotal = cartTotal + customizationTotal;
  const cgst = Math.round((subtotal * 0.025) * 100) / 100;
  const sgst = Math.round((subtotal * 0.025) * 100) / 100;
  const taxAmount = cgst + sgst;
  const totalWithTax = subtotal + taxAmount;
  const depositToUse = couponApplied ? Math.min(totalWithTax + tipAmount, depositBalance) : 0;
  const finalTotal = Math.max(0, totalWithTax + tipAmount - depositToUse);

  // Check if user already has credit from localStorage
  const hasStoredCredit = false;

  // Open item edit modal
  const openItemEdit = (item) => {
    setEditingItemId(item.menuItemId);
    setEditingItemNote(item.itemNote || '');
    setEditingCustomizations(item.customizations || []);
  };

  // Save item edits
  const saveItemEdit = () => {
    if (editingItemId) {
      updateItemNote(editingItemId, editingItemNote);
      updateCustomizations(editingItemId, editingCustomizations);
      setEditingItemId(null);
    }
  };

  // Toggle customization
  const toggleCustomization = (custId) => {
    setEditingCustomizations(prev =>
      prev.includes(custId)
        ? prev.filter(c => c !== custId)
        : [...prev, custId]
    );
  };

  // Handle save for later with animation
  const handleSaveForLater = (item) => {
    const isLastItem = cart.length === 1;

    // Start exit animation
    setRemovingItemId(item.menuItemId);

    // If last item, start transition state for smooth layout
    if (isLastItem) {
      setIsTransitioning(true);
    }

    // After slide-out animation completes, actually save
    setTimeout(() => {
      saveForLater(item.menuItemId);
      setRemovingItemId(null);

      // Show toast
      // setSavedToast({ name: item.name });

      // Vibrate
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }

      // Hide toast after 2.5 seconds
      setTimeout(() => setSavedToast(null), 2500);

      // End transition after empty state fully animates in
      if (isLastItem) {
        setTimeout(() => setIsTransitioning(false), 500);
      }
    }, 350);
  };

  // Handle move to cart with animation
  const handleMoveToCart = (item) => {
    const isCartEmpty = cart.length === 0;

    // Start exit animation on saved item
    setAddingToCartId(item.menuItemId);

    // If cart is empty, trigger the adding animation
    if (isCartEmpty) {
      setIsAddingToCart(true);
    }

    // After animation, actually move
    setTimeout(() => {
      moveToCart(item.menuItemId);
      setAddingToCartId(null);

      // Vibrate
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }

      // End adding animation
      if (isCartEmpty) {
        setTimeout(() => setIsAddingToCart(false), 500);
      }
    }, 300);
  };

  // Order animation - paper flying to clouds
  const vibrateStage = (stage) => {
    if (!navigator.vibrate) return;
    if (stage === "loading") navigator.vibrate([20, 60, 20]);
    if (stage === "flying") navigator.vibrate([20, 150, 20, 100, 20, 70, 20, 50, 20, 30, 20, 20, 20, 15, 20, 10, 20, 10, 20]);
    if (stage === "success") navigator.vibrate([40, 80, 40, 80, 60]);
  };

  const startOrderAnimation = async () => {
    // Validate phone number
    if (orderPhone.length !== 10) {
      setPhoneError("Enter 10 digit phone number");
      return;
    }

    // Validate tip selection
    if (selectedTip === null) {
      setTipError(true);
      tipSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (cart.length === 0 || !paymentMethod) {
      return;
    }

    // Verify location first (if not already verified)
    if (locationStatus !== 'verified') {
      const isAtRestaurant = await verifyLocation();
      if (!isAtRestaurant) {
        return;
      }
    }

    const customerPhone = `+91${orderPhone}`;
    localStorage.setItem('customerPhone', customerPhone);
    const phoneForDeposit = customerPhone;

    // For pay-now, open Razorpay first
    if (paymentMethod === 'pay-now') {
      setIsOrdering(true);
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_yourkeyhere",
        amount: Math.round(finalTotal * 100),
        currency: "INR",
        name: "Magnet Club & Restro",
        description: `Table ${tableId} • ${cartCount} items`,
        image: "https://magnetclubandrestro.com/of_logo.jpg",
        handler: async function (response) {
          // Payment successful - now run animation and create order
          runOrderAnimation(phoneForDeposit, `Payment: ${response.razorpay_payment_id}`);
        },
        prefill: {
          contact: customerPhone?.replace('+', '') || '',
        },
        theme: {
          color: "#000000",
        },
        modal: {
          ondismiss: function () {
            setIsOrdering(false);
          },
        },
      };
      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", function (response) {
        alert("Payment failed: " + response.error.description);
        setIsOrdering(false);
      });
      razorpay.open();
      return;
    }

    // For other payment methods, run animation directly
    runOrderAnimation(phoneForDeposit, notes || "");
  };

  // Actual animation + order creation
  const runOrderAnimation = async (phoneForDeposit, orderNotes) => {
    // Stage 1: Loading
    setOrderAnimationStage('loading');
    vibrateStage('loading');

    // Create order in background during animation
    let orderCreated = false;
    let orderError = null;
    let orderId = null;

    const orderPromise = createOrder({
      tableId: tableId.toString(),
      items: cart.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      total: subtotal,
      paymentMethod,
      notes: orderNotes,
      customerPhone: phoneForDeposit,
    }).then((id) => {
      orderId = id;
      clearCart();
    }).catch((err) => {
      orderError = err;
      console.error("Order creation failed:", err);
    });

    setTimeout(() => {
      // Stage 2: Transform to paper
      setOrderAnimationStage('paper');

      setTimeout(() => {
        // Stage 3: Paper flies up with acceleration
        setOrderAnimationStage('flying');
        vibrateStage('flying');

        let currentBottom = 100;
        let velocity = 5; // Start slow
        const acceleration = 0.8; // Speed up over time

        const flyInterval = setInterval(() => {
          velocity += acceleration; // Increase speed
          currentBottom += velocity;
          setPaperPosition({
            bottom: currentBottom,
            opacity: currentBottom > 500 ? Math.max(0, 1 - (currentBottom - 500) / 200) : 1
          });

          if (currentBottom > 700) {
            clearInterval(flyInterval);

            // Wait for order to complete
            orderPromise.finally(() => {
              if (orderError) {
                // Show error state
                setOrderAnimationStage('idle');
                setPaperPosition({ bottom: 100, opacity: 1 });
                setIsOrdering(false);
                setOrderError({
                  message: orderError.message || "Failed to place order. Please try again."
                });
                return;
              }

              // Stage 4: Success - redirect to order status
              vibrateStage('success');
              setTimeout(() => {
                setOrderAnimationStage('success');
                setIsOrdering(false);
                // Redirect to order status page
                router.push(`/Order/in/order-status/${orderId}`);
              }, 300);
            });
          }
        }, 20);
      }, 600);
    }, 800);
  };

  const handleApplyCoupon = async (passedPhone) => {
    const phoneToUse = passedPhone || couponPhone;
    if (phoneToUse.length !== 10) {
      setCouponError("Enter 10 digit number");
      return;
    }
    setCouponError("");
    try {
      // 1. Fetch reservations for this phone number
      const response = await fetch(`/api/reservations?phone=${phoneToUse}`);
      const data = await response.json();
      
      if (!data.success) {
        setCouponError(data.error || "Failed to fetch reservations");
        return;
      }
      
      // 2. Filter for non-cancelled reservations
      let activeReservations = (data.reservations || []).filter(r => r.status !== 'cancelled');
      
      // Developer / Test mock override for phone number 9876543210
      if (phoneToUse === "9876543210") {
        activeReservations = [{
          bookingType: 'table',
          guestsCount: 2, // 2 * ₹200 = ₹400 credit
          status: 'confirmed',
          phone: '9876543210'
        }];
      }
      
      if (activeReservations.length === 0) {
        setCouponError("No active table reservation found for this phone number.");
        setDepositBalance(0);
        setPhoneToCheck("");
        return;
      }
      
      // 3. Find the latest table reservation
      const latestTableRes = activeReservations.find(r => r.bookingType === 'table');
      if (!latestTableRes) {
        setCouponError("No active table reservation found for this phone number.");
        setDepositBalance(0);
        setPhoneToCheck("");
        return;
      }
      
      // Calculate credit as guestsCount * 200
      const credit = latestTableRes.guestsCount * 200;
      setDepositBalance(credit);
      setPhoneToCheck(phoneToUse);
      setCouponApplied(true);
      setShowCouponInput(false);
      
      // Auto-set the phone number input state orderPhone to the verified number once credit is resolved
      setOrderPhone(phoneToUse);
    } catch (err) {
      console.error("Error applying reservation coupon:", err);
      setCouponError("Failed to verify reservation. Try again.");
    }
  };

  // Trigger confetti when credit is found
  const hasTriggeredConfetti = useRef(false);
  useEffect(() => {
    if (couponApplied && depositBalance > 0 && !hasTriggeredConfetti.current) {
      hasTriggeredConfetti.current = true;
      createConfetti();
      // Happy vibration pattern - like a celebration!
      if (navigator.vibrate) {
        navigator.vibrate([50, 30, 50, 30, 100, 50, 150]);
      }
    }
  }, [couponApplied, depositBalance]);

  // Auto-Apply Coupon Hook on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const reservePhone = params.get('reserve') || params.get('r');
      if (reservePhone && reservePhone.length === 10) {
        setCouponPhone(reservePhone);
        handleApplyCoupon(reservePhone);
      }
    }
  }, []);



  // Helper to calculate distance between two coordinates in meters
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  };

  // Helper to check location permission and distance
  const checkLocationPermission = async (target) => {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        return resolve({ allowed: false, distance: Infinity, requiredRadius: target.radius });
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          
          const distance = calculateDistance(userLat, userLng, target.lat, target.lng);
          const isAllowed = distance <= target.radius;
          
          resolve({
            allowed: isAllowed,
            distance: distance,
            requiredRadius: target.radius
          });
        },
        (error) => {
          console.warn("Geolocation error:", error);
          // If user denies location, we should reject/not allow
          resolve({ 
            allowed: false, 
            distance: Infinity, 
            requiredRadius: target.radius,
            error: error.message 
          });
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    });
  };

  const handleRemoveCoupon = () => {
    setCouponApplied(false);
    setCouponPhone("");
    setDepositBalance(0);
    setPhoneToCheck("");
  };

  // Location verification function
  const verifyLocation = async () => {
    setLocationStatus('checking');
    setLocationError('');

    try {
      // Hardcoded restaurant location for Magnet Club & Restro
      const restaurantLocation = {

        lat: 25.6128631,
        lng: 85.1182031,
        // lat: 25.625860,
        // lng: 85.113950,
        radius: 100, // 100 meters radius
        name: "Magnet Club & Restro"
      };

      console.log('Checking location with:', restaurantLocation);

      const result = await checkLocationPermission(restaurantLocation);
      console.log('Location check result:', result);

      setUserDistance(result.distance);

      if (result.allowed) {
        setLocationStatus('verified');
        return true;
      } else {
        setLocationStatus('too_far');
        if (result.distance === Infinity) {
          setLocationError('Could not access your location. Please ensure GPS is enabled and permissions are granted.');
        } else {
          setLocationError(`You're ${result.distance}m away. Please be within ${result.requiredRadius}m of the restaurant to order.`);
        }
        return false;
      }
    } catch (error) {
      console.error('Location verification error:', error);
      setLocationStatus('denied');
      setLocationError('Please allow location access to place your order. This ensures you are at the restaurant.');
      return false;
    }
  };

  useEffect(() => {
    // Automatically trigger location verification immediately when the page opens
    verifyLocation();
  }, []);

  // Removed auto-redirect to /my-orders when activeOrder exists

  const handleOrder = async () => {
    // console.log("handleOrder called", { cartLength: cart.length, paymentMethod, sessionId });

    // Validate phone number
    if (orderPhone.length !== 10) {
      setPhoneError("Enter 10 digit phone number");
      return;
    }

    // Validate tip selection
    if (selectedTip === null) {
      setTipError(true);
      // Scroll to tip section
      tipSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (locationStatus !== 'verified') {
      const isVerified = await verifyLocation();
      if (!isVerified) return;
    }

    if (cart.length === 0 || !paymentMethod || !cartId) {
      return;
    }

    // Verify location first (if not already verified)
    if (locationStatus !== 'verified') {
      const isAtRestaurant = await verifyLocation();
      if (!isAtRestaurant) {
        return; // Stop if location verification failed
      }
    }

    const customerPhone = `+91${orderPhone}`;
    // Store phone in localStorage
    localStorage.setItem('customerPhone', customerPhone);

    // Use the phone that has the deposit (could be from coupon or order phone)
    const phoneForDeposit = depositToUse > 0 ? phoneToCheck : customerPhone;

    // console.log("Order details - depositToUse:", depositToUse, "phoneForDeposit:", phoneForDeposit, "phoneToCheck:", phoneToCheck);

    // If pay now, open Razorpay
    if (paymentMethod === 'pay-now') {
      // console.log("Payment method is pay-now, opening Razorpay");
      setIsOrdering(true);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_yourkeyhere",
        amount: Math.round(finalTotal * 100), // Amount in paise
        currency: "INR",
        name: brandName || "Restaurant",
        description: `Order - Table ${tableId}`,
        image: "https://magnetclubandrestro.com/of_logo.jpg",
        handler: async function (response) {
          // Payment successful - create order
          // console.log("Razorpay payment success, creating order...", response);
          try {
            const orderId = await createOrder({
              tableId: tableId.toString(),
              items: cart.map((item) => ({
                menuItemId: item.menuItemId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image
              })),
              total: subtotal,
              paymentMethod: 'pay-now',
              notes: notes || `Payment: ${response.razorpay_payment_id}`,
              customerSessionId: sessionId,
              customerPhone: phoneForDeposit,
              depositUsed: depositToUse || 0
            });
            // console.log("Order created:", orderId);
            clearCart();
            // Redirect to order status page
            router.push(`/Order/in/order-status/${orderId}`);
          } catch (error) {
            console.error("Failed to place order:", error);
            alert("Order failed: " + error.message);
            setIsOrdering(false);
          }
        },
        prefill: {
          contact: phoneToCheck?.replace('+', '') || '',
        },
        theme: {
          color: "#D72638",
        },
        modal: {
          ondismiss: function () {
            setIsOrdering(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);
        alert("Payment failed: " + response.error.description);
        setIsOrdering(false);
      });
      // console.log("Opening Razorpay...");
      razorpay.open();
      return;
    }

    // For other payment methods, create order directly
    setIsOrdering(true);
    try {
      // console.log("Creating order for", paymentMethod);
      const orderId = await createOrder({
        tableId: tableId.toString(),
        items: cart.map((item) => ({
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        total: subtotal,
        paymentMethod,
        notes: notes || "",
        customerSessionId: sessionId,
        customerPhone: phoneForDeposit,
        depositUsed: depositToUse || 0
      });
      // console.log("Order created successfully:", orderId);
      clearCart();
      // Redirect to order status page
      router.push(`/Order/in/order-status/${orderId}`);
    } catch (error) {
      console.error("Failed to place order:", error);
      setIsOrdering(false);
    }
  };

  // Order success overlay - check this FIRST before empty cart
  if (showOrderSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[--bg] overflow-hidden">
        {/* Subtle glow effect */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[--primary]/10 rounded-full blur-3xl animate-pulse-soft" />
        </div>

        {/* Main content */}
        <div className="text-center z-10 px-6">
          {/* Checkmark circle */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center animate-scale-in">
            <Check size={40} className="text-emerald-400" />
          </div>

          <h1 className="font-luxury text-2xl font-semibold text-[--text-primary] mb-2 animate-slide-up" style={{ animationDelay: '0.1s', animationFillMode: 'forwards', opacity: 0 }}>
            Order Confirmed
          </h1>
          <p className="text-[--text-muted] text-sm mb-1 animate-slide-up" style={{ animationDelay: '0.2s', animationFillMode: 'forwards', opacity: 0 }}>
            Your order is being prepared
          </p>
          <p className="text-[--text-dim] text-xs mb-8 animate-slide-up" style={{ animationDelay: '0.3s', animationFillMode: 'forwards', opacity: 0 }}>
            Table {tableId}
          </p>

          <Link
            href={`/Order/in/my-orders`}
            className="btn-primary px-8 py-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 animate-slide-up"
            style={{ animationDelay: '0.4s', animationFillMode: 'forwards', opacity: 0 }}
          >
            View Order Status
            <ChevronRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  // Show loading while branding loads
  if (brandingLoading || !imagesLoaded) {
    return (
      <div className="h-dvh bg-white text-black font-sans max-w-md mx-auto selection:bg-red-50 flex flex-col overflow-hidden relative">
        <div className="loader-2" style={{margin:"auto"}}></div> 
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans pb-36">
      {/* Razorpay Script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      {/* Header */}
      <header className="shrink-0 z-40 bg-white/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-100 sticky top-0">
        <div className="flex flex-col">
          <Magnet padding={50} magnetStrength={2}>
            <Link href="/">
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block cursor-pointer"
              >
                <span className="block text-2xl font-black tracking-[0.16em] text-zinc-950 uppercase leading-none font-sans select-none">
                  MANGET
                </span>
                <span className="block text-[8px] font-bold tracking-[0.25em] text-zinc-400 uppercase mt-1 font-sans select-none">
                  CLUB & RESTRO
                </span>
              </motion.div>
            </Link>
          </Magnet>
        </div>
        <Magnet padding={50} magnetStrength={2}>
          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(25);
              setMenuOpen(true);
            }}
            className="w-10 h-10 rounded-xl bg-transparent text-zinc-950 flex items-center justify-center active:scale-90 hover:bg-zinc-50 transition-all cursor-pointer shrink-0"
            aria-label="Open Menu"
          >
            <Menu size={22} className="text-zinc-950" />
          </button>
        </Magnet>
      </header>      <div className="max-w-lg mx-auto px-4 py-4">
        {/* Deposit Banner - show if has credit AND cart has items */}
        {(cart?.length || 0) > 0 && depositBalance > 0 && (
          <div className="bg-[--card] border border-[--border] rounded-2xl p-4 mb-4 animate-slide-down" style={{ animationFillMode: 'forwards' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Ticket size={20} className="text-emerald-400" />
              </div>
              <div className="flex-1">
                <div className="text-emerald-400 font-semibold text-sm flex items-baseline gap-0.5">
                  <span>₹</span>
                  <OdometerNumber value={depositBalance.toString()} />
                  <span className="ml-1">Credit Applied</span>
                </div>
                <p className="text-emerald-400/60 text-xs">From reservation deposit</p>
              </div>
              {/* {couponApplied && (
                <button onClick={handleRemoveCoupon} className="text-emerald-400/60 hover:text-emerald-400">
                  <X size={18} />
                </button>
              )} */}
              {/* <Check size={18} className="text-emerald-400" /> */}
            </div>
          </div>
        )}

        {/* Coupon Input - show if no stored credit and no coupon applied with credit AND cart has items */}
        {(cart?.length || 0) > 0 && !hasStoredCredit && !(couponApplied && depositBalance > 0) && (
          <div className="mb-4 animate-slide-down" style={{ animationFillMode: 'forwards' }}>
            {!showCouponInput ? (
              <button
                onClick={() => setShowCouponInput(true)}
                className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-[--border] rounded-xl text-[--text-muted] text-sm hover:border-[--primary] hover:text-[--primary] transition-colors"
              >
                <Ticket size={16} />
                Have a reservation? Enter phone for credit
              </button>
            ) : (
              <div className="bg-[--card] border border-[--border] rounded-xl p-4 animate-scale-in" style={{ animationFillMode: 'forwards' }}>
                <p className="text-xs text-[--text-dim] mb-3">Enter reservation phone number</p>
                <div className="flex gap-2">
                  <div className="flex items-center bg-[--bg-elevated] border border-[--border] rounded-lg overflow-hidden flex-1">
                    <span className="px-3 py-2.5 text-[--text-muted] text-sm border-r border-[--border]">+91</span>
                    <input
                      type="tel"
                      value={couponPhone}
                      onChange={(e) => { setCouponPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setCouponError(''); }}
                      placeholder="10 digit number"
                      maxLength={10}
                      className="flex-1 px-3 py-2.5 text-sm outline-none text-[--text-primary] bg-transparent placeholder:text-[--text-dim]"
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponPhone.length !== 10}
                    className="px-4 py-2.5 bg-[--primary] text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                  >
                    Apply
                  </button>
                  <button
                    onClick={() => { setShowCouponInput(false); setCouponPhone(''); setCouponError(''); }}
                    className="px-3 py-2.5 text-[--text-muted]"
                  >
                    <X size={18} />
                  </button>
                </div>
                {couponError && <p className="text-red-400 text-xs mt-2">{couponError}</p>}
                {couponApplied && depositBalance === 0 && (
                  <p className="text-amber-400 text-xs mt-2">No credit found for this number</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Cart Items or Empty State */}
        <div>
          {(cart?.length || 0) === 0 && !isAddingToCart ? (
            <Link href={`/Order/in/m/${tableId}`}>
              <div
                className={`bg-[--card] border border-[--border] rounded-2xl text-center mb-4 overflow-hidden ${isTransitioning ? 'animate-expand-height p-0' : 'animate-scale-in p-8'}`}
                style={{ animationFillMode: 'forwards' }}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[--bg-elevated] flex items-center justify-center animate-bounce-in" style={{ animationDelay: isTransitioning ? '0.25s' : '0.1s', animationFillMode: 'forwards', opacity: 0 }}>
                  <Plus size={24} className="text-[--text-dim]" />
                </div>
                <p className="text-[--text-muted] text-sm mb-4">Your cart is empty</p>
                <span className="inline-flex items-center gap-2 text-[--primary] text-sm font-medium">
                  Add items from menu
                </span>
              </div>
            </Link>

          ) : (cart?.length || 0) > 0 ? (
            <div className={`space-y-3 mb-4 ${isAddingToCart ? 'animate-slide-up' : ''}`} style={{ animationFillMode: 'forwards' }}>
              {/* Estimated Time */}
              <div className={`flex items-center gap-2 px-1 mb-2 ${isAddingToCart ? 'animate-fade-in' : ''}`} style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
                <Clock size={14} className="text-[--primary]" />
                <span className="text-xs text-[--text-muted] flex items-baseline gap-1">
                  <span>Estimated time:</span>
                  <span className="text-[--text-primary] font-medium flex items-baseline gap-0.5">
                    <OdometerNumber value={estimatedTime.toString()} />
                    <span>-</span>
                    <OdometerNumber value={(estimatedTime + 10).toString()} />
                    <span className="ml-0.5">mins</span>
                  </span>
                </span>
              </div>

              {(cart || []).map((item, index) => (
                <CartItem
                  key={item.menuItemId}
                  item={item}
                  index={index}
                  removingItemId={removingItemId}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  openItemEdit={openItemEdit}
                  handleSaveForLater={handleSaveForLater}
                />
              ))}

              {/* Add More */}
              <Link
                href={`/Order/in/m/${tableId}`}
                className="flex items-center justify-center gap-2 py-3 text-[--primary] text-sm font-medium hover:underline"
              >
                <Plus size={16} />
                Add more items
              </Link>
            </div>
          ) : null}
        </div>

   

        {/* Special Instructions */}
        <div className="mt-4">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="w-full flex items-center justify-between p-4 bg-zinc-50 border border-zinc-100 rounded-xl transition-all duration-300"
          >
            <div className="flex items-center gap-3">
              <MessageSquare size={18} className={`transition-colors duration-300 ${showNotes ? 'text-black' : 'text-zinc-500'}`} />
              <span className="text-sm text-zinc-500">
                {notes ? notes.slice(0, 30) + (notes.length > 30 ? '...' : '') : 'Add special instructions'}
              </span>
            </div>
            <ChevronRight size={18} className={`text-zinc-400 transition-transform duration-300 ease-out ${showNotes ? 'rotate-90' : ''}`} />
          </button>
          <div className={`grid transition-all duration-300 ease-out ${showNotes ? 'grid-rows-[1fr] mt-2 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies, spice level, special requests..."
                className="w-full bg-zinc-50 border border-zinc-100 rounded-xl p-4 text-sm resize-none outline-none transition-all duration-300 text-black placeholder:text-zinc-400"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Location Verification - Mandatory Step */}
        <div className={`grid transition-all duration-700 ease-in-out ${isLocationBlockVisible ? 'grid-rows-[1fr] opacity-100 mt-8 mb-4' : 'grid-rows-[0fr] opacity-0 mt-0 mb-0'}`}>
          <div className="overflow-hidden">
            <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-3 uppercase font-medium flex items-center gap-2">
              <MapPin size={12} />
              Step 1: Verify Location
            </p>
            
            <div className={`p-6 rounded-2xl border transition-all duration-500 ${
              locationStatus === 'verified' 
                ? 'bg-emerald-50 border-emerald-100 text-emerald-900' 
                : 'bg-zinc-50 border-zinc-100'
            }`}>
              <div className="flex flex-col items-center text-center">
                {locationStatus === 'verified' ? (
                  <>
                    <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center mb-3 animate-scale-in">
                      <Check size={24} className="text-white" />
                    </div>
                    <h4 className="font-bold text-sm">Location Confirmed</h4>
                    <p className="text-[10px] mt-1 opacity-70">You are at Magnet Club & Restro</p>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center mb-3">
                      <MapPin size={24} className="text-white" />
                    </div>
                    <h4 className="font-bold text-sm text-black">Are you at the restaurant?</h4>
                    <p className="text-[10px] text-zinc-500 mt-1 mb-4 max-w-[200px]">
                      We need to confirm your location to process your order.
                    </p>
                    <button
                      onClick={verifyLocation}
                      disabled={locationStatus === 'checking'}
                      className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2 ${
                        locationStatus === 'checking' 
                          ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed' 
                          : 'bg-black text-white hover:bg-zinc-800 shadow-lg'
                      }`}
                    >
                      {locationStatus === 'checking' ? (
                        <>
                          <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        'Confirm My Location'
                      )}
                    </button>
                    {locationError && (
                      <p className="text-red-500 text-[10px] mt-3 animate-shake">{locationError}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Section - Only visible after location verification */}
        <div className={`transition-all duration-700 ease-in-out origin-top ${
          locationStatus === 'verified' 
            ? 'opacity-100 scale-100' 
            : 'opacity-30 scale-95 pointer-events-none blur-[2px]'
        }`}>
          <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-6 uppercase font-medium flex items-center gap-2">
            <Check size={12} />
            Step 2: Order Details
          </p>

          {/* Phone Number */}
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-3 uppercase font-medium">Your Phone Number</p>
            <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl overflow-hidden">
              <span className="px-4 py-3 text-zinc-500 text-sm border-r border-zinc-100">+91</span>
              <input
                type="tel"
                value={orderPhone}
                onChange={(e) => {
                  setOrderPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setPhoneError('');
                }}
                placeholder="10 digit number"
                maxLength={10}
                className="flex-1 bg-transparent px-4 py-3 text-sm outline-none text-black placeholder:text-zinc-400"
              />
            </div>
            {phoneError && <p className="text-red-400 text-xs mt-2">{phoneError}</p>}
          </div>

          {/* Payment Method */}
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-3 uppercase font-medium">How would you like to pay?</p>
            <div className="grid grid-cols-3 gap-2">
              {paymentOptions.map((option) => {
                const isSelected = paymentMethod === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => {
                      if (navigator.vibrate) {
                        navigator.vibrate(50);
                      }
                      setPaymentMethod(option.id);
                    }}
                    className={`flex flex-col items-center p-4 rounded-xl transition-all active:scale-95 ${isSelected ? 'bg-black text-white scale-105 shadow-xl border-2 border-black' : 'bg-zinc-50 border border-zinc-100 text-zinc-500'
                      }`}
                  >
                    <div className="w-16 h-16 mb-2 flex items-center justify-center relative">
                      {isSelected ? (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            backgroundColor: '#fff',
                            WebkitMaskImage: `url(${option.svg})`,
                            maskImage: `url(${option.svg})`,
                            WebkitMaskSize: 'contain',
                            maskSize: 'contain',
                            WebkitMaskRepeat: 'no-repeat',
                            WebkitMaskPosition: 'center',
                            maskPosition: 'center',
                          }}
                        />
                      ) : (
                        <img
                          src={option.svg}
                          alt={option.label}
                          className="w-full h-full object-contain opacity-60"
                        />
                      )}
                    </div>
                    <span className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-zinc-500'}`}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tip Option */}
          {(cart?.length || 0) > 0 && (
            <div className="mt-6" ref={tipSectionRef}>
              <p className="text-[10px] tracking-[0.2em] text-zinc-400 mb-3 uppercase font-medium flex items-center gap-2">
                <Heart size={12} />
                Add a tip for the staff
              </p>
              <div className="flex gap-2 justify-center flex-wrap items-center">
                {tipOptions.map((tip, index) => (
                  <button
                    key={tip.id}
                    onClick={() => {
                      setSelectedTip(tip.id);
                      setTipError(false);
                      if (tip.id !== 'custom') setCustomTipAmount('');
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 active:scale-95 ${tip.id === 'custom'
                        ? selectedTip === 'custom'
                          ? 'text-black font-bold underline decoration-2 underline-offset-4'
                          : 'text-zinc-900 hover:text-black'
                        : selectedTip === tip.id
                          ? 'bg-black text-white scale-105 shadow-lg'
                          : 'bg-zinc-50 border border-zinc-100 text-zinc-900 hover:bg-zinc-100 hover:text-black'
                      }`}
                  >
                    {tip.label}
                  </button>
                ))}
              </div>
              {tipError && (
                <p className="text-red-400 text-xs mt-2 text-center animate-scale-in">Please select a tip option or choose "+ Custom" with ₹0</p>
              )}
              <div className={`grid transition-all duration-300 ease-out ${selectedTip === 'custom' ? 'grid-rows-[1fr] mt-3 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl overflow-hidden">
                    <span className="px-4 py-3 text-zinc-500 text-sm border-r border-zinc-100">₹</span>
                    <input
                      type="number"
                      value={customTipAmount}
                      onChange={(e) => setCustomTipAmount(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter amount"
                      className="flex-1 bg-transparent px-4 py-3 text-sm outline-none text-black placeholder:text-zinc-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Item Edit Modal */}
      {editingItemId && (
        <div className="fixed inset-0 z-50 flex items-end justify-center animate-fade-in" onClick={() => setEditingItemId(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-lg bg-[--card] border-t border-[--border] rounded-t-3xl p-6 animate-slide-up"
            style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 2rem))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[--border] mx-auto mb-5" />

            <h3 className="text-black font-semibold text-lg mb-4">Customize Item</h3>

            {/* Item Note */}
            <div className="mb-4">
              <p className="text-xs text-zinc-500 mb-2">Special instructions for this item</p>
              <textarea
                value={editingItemNote}
                onChange={(e) => setEditingItemNote(e.target.value)}
                placeholder="No onions, extra spicy, etc..."
                className="w-full bg-[--bg-elevated] border border-[--border] rounded-xl p-3 text-sm resize-none outline-none transition-all duration-300 text-black placeholder:text-[--text-dim]"
                rows={2}
              />
            </div>

            {/* Customizations */}
            <div className="mb-6">
              <p className="text-xs text-zinc-500 mb-2">Customizations</p>
              <div className="flex flex-wrap gap-2">
                {customizationOptions.map((cust, index) => (
                  <button
                    key={cust.id}
                    onClick={() => toggleCustomization(cust.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 active:scale-95 ${editingCustomizations.includes(cust.id)
                      ? 'bg-[--primary] text-white scale-105'
                      : 'bg-[--bg-elevated] border border-[--border] text-zinc-500 hover:text-black'
                      }`}
                  >
                    {cust.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={saveItemEdit}
              className="w-full py-3 rounded-xl text-sm font-semibold btn-primary"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Bottom Summary */}
      <div className="fixed bottom-0 z- left-0 right-0 bg-white border-t border-zinc-100">
        <div className="max-w-lg mx-auto px-4 py-3">
          {/* Compact Bill Summary - Clickable */}
          <button
            onClick={() => setShowBillDetails(!showBillDetails)}
            className="w-full flex items-center justify-between mb-3 text-sm"
          >
            <div className="flex items-center gap-3">
              <span className="text-zinc-500 flex items-baseline gap-1">
                <OdometerNumber value={cartCount.toString()} />
                <span>items</span>
              </span>
              {tipAmount > 0 && (
                <span className="text-pink-400 text-xs bg-pink-500/10 px-2 py-0.5 rounded flex items-baseline gap-0.5">
                  <span>+₹</span>
                  <OdometerNumber value={tipAmount.toString()} />
                  <span className="ml-0.5">tip</span>
                </span>
              )}
              {depositToUse > 0 && (
                <span className="text-emerald-400 text-xs bg-emerald-500/10 px-2 py-0.5 rounded flex items-baseline gap-0.5">
                  <span>-₹</span>
                  <OdometerNumber value={depositToUse.toString()} />
                </span>
              )}
              <ChevronRight size={14} className={`text-[--text-dim] transition-transform ${showBillDetails ? 'rotate-90' : ''}`} />
            </div>
            <span className="font-bold text-lg text-[--primary] flex items-baseline gap-0.5">
              <span>₹</span>
              <OdometerNumber value={finalTotal.toFixed(0)} />
              <span>/-</span>
            </span>
          </button>

          {/* Expanded Bill Details */}
          <div
            className={`grid transition-all duration-300 ease-out ${showBillDetails ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
          >
            <div className="overflow-hidden">
              <div className="bg-[--card] border border-zinc-100 rounded-xl p-3 mb-3 text-sm animate-fade-in">
                <div className="space-y-2">
                  {(cart || []).map(item => (
                    <div key={item.menuItemId} className="flex justify-between text-zinc-500">
                      <span className="flex items-baseline gap-1">
                        <span>{item.name} ×</span>
                        <OdometerNumber value={item.quantity.toString()} />
                      </span>
                      <span className="flex items-baseline gap-0.5">
                        <span>₹</span>
                        <OdometerNumber value={(item.price * item.quantity).toFixed(0)} />
                      </span>
                    </div>
                  ))}
                  <div className="border-t border-zinc-100 pt-2 flex justify-between">
                    <span className="text-zinc-500">Subtotal</span>
                    <span className="text-black font-medium flex items-baseline gap-0.5">
                      <span>₹</span>
                      <OdometerNumber value={(cartTotal || 0).toFixed(0)} />
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span className="text-zinc-500">CGST (2.5%)</span>
                    <span className="text-black font-medium flex items-baseline gap-0.5">
                      <span>₹</span>
                      <span>{cgst.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-500">
                    <span className="text-zinc-500">SGST (2.5%)</span>
                    <span className="text-black font-medium flex items-baseline gap-0.5">
                      <span>₹</span>
                      <span>{sgst.toFixed(2)}</span>
                    </span>
                  </div>
                  {customizationTotal > 0 && (
                    <div className="flex justify-between text-zinc-500">
                      <span>Customizations</span>
                      <span className="flex items-baseline gap-0.5">
                        <span>₹</span>
                        <OdometerNumber value={(customizationTotal || 0).toFixed(0)} />
                      </span>
                    </div>
                  )}
                  {tipAmount > 0 && (
                    <div className="flex justify-between text-pink-400">
                      <span>Tip</span>
                      <span className="flex items-baseline gap-0.5">
                        <span>+₹</span>
                        <OdometerNumber value={(tipAmount || 0).toFixed(0)} />
                      </span>
                    </div>
                  )}
                  {depositToUse > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Credit Applied</span>
                      <span className="flex items-baseline gap-0.5">
                        <span>-₹</span>
                        <OdometerNumber value={(depositToUse || 0).toFixed(0)} />
                      </span>
                    </div>
                  )}
                  <div className="border-t border-[--border] pt-2 flex justify-between font-bold">
                    <span className="text-[--text-primary]">Total to Pay</span>
                    <span className="text-[--primary] text-base flex items-baseline gap-0.5">
                      <span>₹</span>
                      <OdometerNumber value={(finalTotal || 0).toFixed(0)} />
                      <span className="text-xs">/-</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Place Order Button */}
          <button
            onClick={startOrderAnimation}
            disabled={orderAnimationStage !== 'idle' || !paymentMethod || locationStatus === 'checking' || (cart?.length || 0) === 0}
            className={`w-full py-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${orderAnimationStage !== 'idle' || !paymentMethod || locationStatus === 'checking' || (cart?.length || 0) === 0
              ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
              : locationStatus === 'denied' || locationStatus === 'too_far'
                ? "bg-red-50 text-red-500 border border-red-100"
                : "bg-black text-white hover:bg-zinc-900 shadow-lg active:scale-[0.98]"
              }`}
          >
            {orderAnimationStage === 'loading' ? (
              <>
                <div className="w-5 h-5 spinner rounded-full" />
                Preparing...
              </>
            ) : orderAnimationStage === 'paper' ? (
              <>
                <div className="w-5 h-5 spinner rounded-full" />
                Processing...
              </>
            ) : locationStatus === 'checking' ? (
              <>
                <div className="w-5 h-5 spinner rounded-full" />
                Verifying Location...
              </>
            ) : locationStatus === 'denied' ? (
              <>
                <MapPin size={18} />
                Allow Location Access
              </>
            ) : locationStatus === 'too_far' ? (
              <>
                <Navigation size={18} />
                <span className="flex items-baseline gap-1">
                  <span>You're too far •</span>
                  <OdometerNumber value={userDistance?.toString() || '0'} />
                  <span>m away</span>
                </span>
              </>
            ) : !paymentMethod ? (
              "Select Payment Method"
            ) : (cart?.length || 0) === 0 ? (
              "Add items to order"
            ) : (
              <>
                <span>Place Order • ₹</span>
                <OdometerNumber value={(finalTotal || 0).toFixed(0)} />
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Saved for Later Toast */}
      {savedToast && (
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <div className="bg-[--card] border border-amber-500/30 rounded-xl px-4 py-3 shadow-lg flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Bookmark size={16} className="text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-[--text-primary] font-medium">Saved for later</p>
              <p className="text-xs text-[--text-dim]">{savedToast.name}</p>
            </div>
          </div>
        </div>
      )}

      {/* Order Error Toast */}
      {orderError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in" onClick={() => setOrderError(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-sm mx-4 bg-[--card] rounded-2xl p-6 border border-red-500/30 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
              <X size={32} className="text-red-400" />
            </div>
            <h3 className="text-[--text-primary] font-semibold text-lg text-center mb-2">Order Failed</h3>
            <p className="text-[--text-muted] text-sm text-center mb-6">{orderError.message}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setOrderError(null)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold bg-[--bg-elevated] text-[--text-muted] hover:bg-[--border] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setOrderError(null);
                  setTimeout(() => startOrderAnimation(), 100);
                }}
                className="flex-1 btn-primary py-3 rounded-xl text-sm font-semibold"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clouds at top - show during flying animation */}
      {(orderAnimationStage === 'flying' || orderAnimationStage === 'success') && (
        <div className="fixed top-0 left-0 right-0 pointer-events-none overflow-hidden" style={{ zIndex: 9998 }}>
          <div className="flex justify-between pt-8 px-4">
            {/* Left clouds - slide in from left */}
            <div className="flex gap-2 animate-slide-in-left" style={{ animationDuration: '0.6s' }}>
              <span className="text-5xl animate-float" style={{ animationDelay: '0s' }}>☁️</span>
              <span className="text-4xl animate-float mt-4" style={{ animationDelay: '0.2s' }}>☁️</span>
            </div>
            {/* Right clouds - slide in from right */}
            <div className="flex gap-2 animate-slide-in-right" style={{ animationDuration: '0.6s' }}>
              <span className="text-4xl animate-float mt-2" style={{ animationDelay: '0.3s' }}>☁️</span>
              <span className="text-5xl animate-float" style={{ animationDelay: '0.1s' }}>☁️</span>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Slide-Out Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-zinc-950/60 backdrop-blur-md flex items-end justify-center pointer-events-auto"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full max-w-md bg-white rounded-t-[2.5rem] p-8 pb-10 flex flex-col gap-6 relative border-t border-zinc-100 shadow-[0_-12px_40px_rgba(0,0,0,0.15)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle Indicator */}
              <div className="w-12 h-1 bg-zinc-200 rounded-full mx-auto -mt-2 mb-2" />

              {/* Close Button */}
              <button
                onClick={() => {
                  if (navigator.vibrate) navigator.vibrate(15);
                  setMenuOpen(false);
                }}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-500 active:scale-90 hover:text-black transition-all"
              >
                <X size={16} />
              </button>

              {/* Header Title */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] tracking-[0.25em] uppercase font-black text-red-500">
                  Magnet Restro
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-900">
                  Dine-In Options
                </h2>
              </div>

              {/* Seating Info Badge */}
              <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center text-white">
                    <span className="text-xs font-black">#</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Connected Seating</p>
                    <p className="text-xs font-black text-zinc-900 uppercase">Table {tableId}</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[9px] font-black uppercase tracking-wider animate-pulse">
                  Live Sync
                </div>
              </div>

              {/* Navigation Options List */}
              <div className="flex flex-col gap-2.5">
                {/* Option 1: Main Menu */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push(`/Order/in/m/${tableId}`);
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <BookOpen size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        Browse Menu
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Back to main dishes, starters, and drinks selection
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>

                {/* Option 2: All Orders */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/Order/in/my-orders");
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors">
                      <ShoppingBag size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        All Orders
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Track live preparation and view past dining history
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>

                {/* Option 3: Take Me Home */}
                <button
                  onClick={() => {
                    if (navigator.vibrate) navigator.vibrate(30);
                    setMenuOpen(false);
                    router.push("/");
                  }}
                  className="w-full p-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 active:bg-zinc-200 border border-zinc-100/60 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <Home size={18} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:text-red-500 transition-colors">
                        Take Me Home
                      </p>
                      <p className="text-[9px] font-medium text-zinc-400 mt-0.5">
                        Back to main landing page and reservations
                      </p>
                    </div>
                  </div>
                  <span className="text-zinc-400 group-hover:translate-x-1 group-hover:text-red-500 transition-all font-black text-sm">→</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Flying paper ball - transformed from button */}
      {(orderAnimationStage === 'loading' || orderAnimationStage === 'paper' || orderAnimationStage === 'flying') && (
        <div
          className="fixed left-1/2 -translate-x-1/2 pointer-events-none transition-all"
          style={{
            bottom: `${paperPosition.bottom}px`,
            opacity: paperPosition.opacity,
            zIndex: 9999,
          }}
        >
          <div className="text-3xl ">
            📄
          </div>
        </div>
      )}
    </div>
  );
}
