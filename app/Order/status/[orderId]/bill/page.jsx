"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import Link from "next/link";
import { 
    Download, 
    ShoppingBag, 
    ExternalLink, 
    Phone, 
    ChevronDown, 
    ChevronUp,
    ShieldCheck,
    Info,
    Store,
    Star,
    ArrowLeft,
    Printer
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DigitalBillPage({ params: paramsPromise }) {
    const params = use(paramsPromise);
    const router = useRouter();
    const orderId = params?.orderId ? String(params.orderId) : "";
    
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    // UI Accordion States
    const [termsOpen, setTermsOpen] = useState(false);
    
    // Interactive Rating States
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);

    // Fetch order details from API
    useEffect(() => {
        if (!orderId) return;
        const fetchOrder = async () => {
            try {
                const res = await fetch(`/api/orders/${orderId}`);
                const data = await res.json();
                if (data.success) {
                    setOrder(data.data);
                } else {
                    setError(data.error || "Order not found");
                }
            } catch (err) {
                setError("Failed to retrieve digital invoice.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);

    // Handle interactive rating submission (saves to localStorage for persistent state)
    useEffect(() => {
        if (orderId) {
            const savedRating = localStorage.getItem(`order-rating-${orderId}`);
            if (savedRating) {
                setRating(parseInt(savedRating, 10));
            }
        }
    }, [orderId]);

    const handleRatingClick = (newRating) => {
        setRating(newRating);
        localStorage.setItem(`order-rating-${orderId}`, String(newRating));
    };

    // Dynamic date parsing
    const formatFullDate = (isoString) => {
        if (!isoString) return "";
        const d = new Date(isoString);
        return d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
    };

    const formatFullTime = (isoString) => {
        if (!isoString) return "";
        const d = new Date(isoString);
        return d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });
    };

    // Calculate tax breakdown matching the offline KOT invoice logic
    const subTotal = order?.total ?? 0;
    const totalQty = order?.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) ?? 0;

    // CGST & SGST @ 2.5% each
    const cgst = Math.round((subTotal * 0.025) * 100) / 100;
    const sgst = Math.round((subTotal * 0.025) * 100) / 100;
    const totalWithTax = subTotal + cgst + sgst;
    const grandTotal = Math.round(totalWithTax);
    const roundOff = Math.round((grandTotal - totalWithTax) * 100) / 100;
    const roundOffStr = roundOff >= 0 ? `+${roundOff.toFixed(2)}` : roundOff.toFixed(2);

    // Trigger local browser print
    const handlePrint = () => {
        window.print();
    };

    // Loading State Skeleton
    if (loading) {
        return (
            <div className="min-h-screen bg-[#111317] flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#181a20] rounded-3xl p-6 border border-zinc-800/80 space-y-6">
                    <div className="h-10 w-24 bg-zinc-800 rounded-xl mx-auto animate-pulse" />
                    <div className="h-12 w-12 bg-zinc-800 rounded-full mx-auto animate-pulse" />
                    <div className="space-y-3">
                        <div className="h-4 bg-zinc-800 rounded-lg w-3/4 mx-auto animate-pulse" />
                        <div className="h-3 bg-zinc-800 rounded-lg w-1/2 mx-auto animate-pulse" />
                    </div>
                    <div className="h-32 bg-[#1e2127] rounded-2xl animate-pulse" />
                    <div className="space-y-2">
                        <div className="h-12 bg-zinc-850 rounded-xl animate-pulse" />
                        <div className="h-12 bg-zinc-850 rounded-xl animate-pulse" />
                    </div>
                </div>
            </div>
        );
    }

    // Error Screen
    if (error || !order) {
        return (
            <div className="min-h-screen bg-[#111317] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-[#181a20] rounded-3xl p-8 text-center border border-zinc-800/80 space-y-6 shadow-2xl"
                >
                    <div className="inline-flex p-4 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                        <Info size={28} />
                    </div>
                    <div>
                        <h3 className="text-base font-extrabold text-white tracking-tight uppercase">Invoice Not Found</h3>
                        <p className="text-xs text-zinc-400 mt-2 max-w-[280px] mx-auto leading-relaxed">
                            This receipt details could not be found or has not been synced with our live cloud databases yet.
                        </p>
                    </div>
                    <button
                        onClick={() => router.push("/Order")}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-2xl text-xs font-bold transition-all cursor-pointer"
                    >
                        <span>Back to Store Desk</span>
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-zinc-100 font-inter py-6 px-4 flex flex-col items-center select-none relative overflow-x-hidden">
            {/* Background design elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-15%] right-[-10%] w-[60%] h-[50 blur-[150px] pointer-events-none" />

            <div className="w-full max-w-md space-y-5 print:p-0 print:m-0 print:max-w-full">
                
                {/* Back button for digital web flow */}
                <div className="flex justify-between items-center print:hidden">
                    <Link 
                        href={`/Order/status/${orderId}`} 
                        className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition  border border-zinc-800/50 py-2 px-4 rounded-full backdrop-blur-md"
                    >
                        <ArrowLeft size={14} />
                        <span>Order Status</span>
                    </Link>
                    <button
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition bg-emerald-950/40 border border-emerald-900/30 py-2 px-4 rounded-full backdrop-blur-md cursor-pointer"
                    >
                        <Printer size={14} />
                        <span>Print Bill</span>
                    </button>
                </div>

                {/* Main Paper Receipt Container */}
                {/* Styled to resemble the specific minty-cyan thermal paper tint in the reference image, but modern and premium */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", damping: 25 }}
                    className="relative bg-white text-zinc-900 rounded-3xl shadow-[0_24px_50px_rgba(0,0,0,0.4)] border border-zinc-200 overflow-hidden print:bg-white print:text-black print:rounded-none print:shadow-none print:border-none"
                >
                    {/* Paid Stamp overlay for completed orders */}
                    {order.status === 'completed' && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 overflow-hidden">
                            <span className="inline-block border-4 border-double border-red-600/25 text-red-600/25 uppercase text-[72px] font-black leading-none px-6 py-3 -rotate-12 tracking-[0.25em] print:border-red-600/10 print:text-red-600/10">
                                <span style={{ marginRight: "-0.25em" }}>PAID</span>
                            </span>
                        </div>
                    )}

                    {/* Content Body */}
                    <div className="p-6 md:p-8 space-y-6 relative z-10 print:p-2">
                        
                        {/* 1. Logo and Boutique Info */}
                        <div className="text-center space-y-3 pb-5 border-b border-zinc-200 border-dashed">
                            <div className="flex justify-center">
                                <img src="/of_logo-modified.png" alt="Magnet Club & Restro" className="h-14 w-auto object-contain" />
                            </div>
                            <div className="space-y-1">
                                <h1 className="text-xl font-black tracking-tight text-zinc-950 uppercase print:text-black">MAGNET CLUB & RESTRO</h1>
                                <p className="text-[10px] font-bold text-zinc-600 max-w-[280px] mx-auto leading-normal">
                                    Boring Road, GV Mall Upper Ground Floor, Patna - 800001
                                </p>
                                <p className="text-[10px] font-bold text-zinc-600">
                                    Ph No: 9241221332
                                </p>
                                <p className="text-[10px] font-extrabold text-zinc-850 mt-1 uppercase tracking-wider">
                                    GSTIN: 10CKJPD4763L1Z6
                                </p>
                            </div>
                        </div>

                        {/* 2. Metadata Grid */}
                        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs border-b border-zinc-200 border-dashed pb-5">
                            <div>
                                <span className="text-[9px] font-bold text-zinc-550 block uppercase tracking-wider">Date & Time</span>
                                <span className="font-extrabold text-zinc-950">
                                    {formatFullDate(order.createdAt)} <span className="opacity-60">·</span> {formatFullTime(order.createdAt)}
                                </span>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-zinc-550 block uppercase tracking-wider">Dine In Seating</span>
                                <span className="font-extrabold text-zinc-950 uppercase">Table {order.tableId}</span>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-zinc-550 block uppercase tracking-wider">Bill Number</span>
                                <span className="font-bold text-zinc-900 font-mono">
                                    {order.orderNumber || order._id.slice(-6).toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-zinc-550 block uppercase tracking-wider">Cashier Server</span>
                                <span className="font-extrabold text-zinc-950 uppercase">Admin</span>
                            </div>
                        </div>

                        {/* 3. Selected Items Table */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest pb-1 border-b border-zinc-200">
                                <span>No. & Item Description</span>
                                <div className="flex gap-8">
                                    <span className="w-8 text-center">Qty</span>
                                    <span className="w-14 text-right">Amount</span>
                                </div>
                            </div>

                            <div className="divide-y divide-zinc-200/60 font-medium">
                                {order.items?.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-start py-3 first:pt-0 last:pb-0">
                                        <div className="pr-4 space-y-0.5">
                                            <p className="text-xs font-extrabold text-zinc-950 leading-snug">
                                                <span className="opacity-55 mr-1.5 font-bold">{idx + 1}</span> 
                                                {item.name}
                                            </p>
                                            <p className="text-[10px] font-bold text-zinc-550 font-mono">
                                                ₹{item.price.toFixed(2)} each
                                            </p>
                                        </div>
                                        <div className="flex gap-8 items-center shrink-0">
                                            <span className="w-8 text-center text-xs font-bold text-zinc-900 font-mono">{item.quantity}</span>
                                            <span className="w-14 text-right text-xs font-extrabold text-zinc-950 font-mono">
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 4. Accounting Computations Section */}
                        <div className="border-t border-zinc-200 pt-4 space-y-2.5 text-xs text-zinc-800">
                            <div className="flex justify-between items-center font-bold">
                                <span>Total Quantity</span>
                                <span className="font-mono text-zinc-950">{totalQty}</span>
                            </div>
                            
                            <div className="flex justify-between items-center font-bold">
                                <span>Sub Total</span>
                                <span className="font-mono text-zinc-950">₹{subTotal.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center font-bold">
                                <span>CGST (2.5%)</span>
                                <span className="font-mono text-zinc-950">₹{cgst.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center font-bold">
                                <span>SGST (2.5%)</span>
                                <span className="font-mono text-zinc-950">₹{sgst.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center font-bold text-[11px] opacity-75">
                                <span>Round off</span>
                                <span className="font-mono text-zinc-950">{roundOffStr}</span>
                            </div>

                            <div className="border-t border-zinc-200 border-dashed pt-3.5 flex justify-between items-center text-sm font-black text-zinc-950 tracking-tight">
                                <span className="uppercase tracking-wide font-extrabold">Grand Total</span>
                                <span className="font-mono text-base font-black">₹{grandTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        {/* 5. UPI QR Code Payment */}
                        <div className="flex flex-col items-center justify-center pt-2">
                            <div className="bg-white p-2 border border-zinc-200 rounded-2xl shadow-sm">
                                <img src="/upi-qr.png" alt="UPI QR Code" className="w-32 h-32 object-contain" />
                            </div>
                            <span className="text-[10px] font-black tracking-[0.15em] text-zinc-950 uppercase mt-2">
                                Scan & Pay via UPI
                            </span>
                        </div>

                        {/* 6. Footer Note */}
                        <div className="text-center pt-3 pb-1 border-t border-zinc-200 border-dashed space-y-1">
                            <p className="text-[13px] font-extrabold italic text-zinc-900 leading-none">Thanks & Visit Again..!!</p>
                            <p className="text-[10px] font-black text-zinc-800 uppercase tracking-wide pt-1">
                                Visit our website too
                            </p>
                            <p className="text-[11px] font-black text-zinc-950 underline leading-none">
                                MAGNETCLUBANDRESTRO.COM
                            </p>
                        </div>

                    </div>
                </motion.div>

                {/* Guest Rating & Feedback Card */}
                {/* Enhances user engagement by providing an interactive review overlay directly in the digital bill */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, type: "spring", damping: 25 }}
                    className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 relative overflow-hidden backdrop-blur-md print:hidden shadow-2xl"
                >
                    <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="relative z-10 space-y-4 text-center">
                        <div className="space-y-1">
                            <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest block">Customer Review</span>
                            <h2 className="text-sm font-bold text-white font-poppins">
                                How was your experience?
                            </h2>
                            <p className="text-xs text-zinc-400 leading-normal max-w-[280px] mx-auto">
                                Rate our food and service to help us craft better culinary experiences!
                            </p>
                        </div>

                        {/* Interactive Star component */}
                        <div className="flex justify-center items-center gap-2 py-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => handleRatingClick(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="transition-all cursor-pointer focus:outline-none p-1 hover:scale-125 duration-100"
                                    title={`Rate ${star} Stars`}
                                >
                                    <Star 
                                        size={22} 
                                        className={`transition-all duration-150 ${
                                            star <= (hoverRating || rating)
                                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" 
                                                : "text-zinc-650 hover:text-zinc-500"
                                        }`} 
                                    />
                                </button>
                            ))}
                        </div>

                        <AnimatePresence>
                            {rating > 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }} 
                                    animate={{ opacity: 1, scale: 1 }} 
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="text-xs font-bold text-emerald-400"
                                >
                                    🎉 Thank you for your feedback!
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* Terms and policies accordion */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, type: "spring", damping: 25 }}
                    className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl overflow-hidden backdrop-blur-md print:hidden shadow-2xl"
                >
                    <button
                        onClick={() => setTermsOpen(!termsOpen)}
                        className="w-full flex items-center justify-between p-5 border-b border-zinc-800/30 hover:bg-zinc-850/30 transition shrink-0 cursor-pointer text-zinc-300 hover:text-white"
                    >
                        <div className="flex items-center gap-2">
                            <Info size={14} className="text-zinc-550" />
                            <h3 className="text-xs font-bold uppercase tracking-wider font-poppins">Billing Guidelines</h3>
                        </div>
                        {termsOpen ? <ChevronUp size={14} className="text-zinc-400" /> : <ChevronDown size={14} className="text-zinc-400" />}
                    </button>

                    <AnimatePresence initial={false}>
                        {termsOpen && (
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                transition={{ type: "spring", damping: 30, stiffness: 350 }}
                                className="overflow-hidden bg-zinc-950/20"
                            >
                                <div className="p-5 pt-3 text-[10px] text-zinc-450 leading-relaxed space-y-2 font-mono uppercase">
                                    <p>1. This digital E-bill serves as valid payment confirmation for dining transactions.</p>
                                    <p>2. Menu pricing is exclusive of standard local taxes (CGST and SGST mapped at standard 2.5% each).</p>
                                    <p>3. Payments processed are final and not refundable once orders are successfully dispatched from the kitchen.</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Back to main desk bottom helper */}
                <div className="text-center pt-2 pb-10 print:hidden">
                    <button
                        onClick={() => router.push("/Order")}
                        className="w-full py-4 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white rounded-3xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xl active:scale-98"
                    >
                        Back to Seating Menu
                    </button>
                    <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest mt-4">
                        Powered by magnetclubandrestro.com
                    </p>
                </div>

            </div>
        </div>
    );
}
