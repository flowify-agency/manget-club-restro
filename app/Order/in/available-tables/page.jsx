"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, RefreshCw, CheckCircle2, AlertTriangle, Users, MapPin, Sparkles } from "lucide-react";
import Magnet from "@/app/components/Magnet";

function SeatingStatusPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromTable = searchParams.get("from");

  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeZone, setActiveZone] = useState("All");

  const defaultTables = [
    { tableNumber: 'Table 01', seatingCapacity: 2, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 02', seatingCapacity: 2, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 03', seatingCapacity: 4, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 04', seatingCapacity: 4, zoneName: 'Main Dining Room' },
    { tableNumber: 'Table 05', seatingCapacity: 6, zoneName: 'VIP Lounge' },
    { tableNumber: 'Table 06', seatingCapacity: 8, zoneName: 'VIP Lounge' },
    { tableNumber: 'Table 07', seatingCapacity: 2, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 08', seatingCapacity: 4, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 09', seatingCapacity: 6, zoneName: 'Premium Terrace' },
    { tableNumber: 'Table 10', seatingCapacity: 10, zoneName: 'VIP Lounge' },
  ];

  const fetchSeatingData = async () => {
    setLoading(true);
    try {
      // 1. Fetch tables
      const tablesRes = await fetch("/api/tables");
      const tablesData = await tablesRes.json();
      const loadedTables = tablesData.success && tablesData.data?.length > 0 
        ? tablesData.data 
        : defaultTables;
      setTables(loadedTables);

      // 2. Fetch today's reservations
      const todayStr = new Date().toLocaleDateString('en-CA');
      const resRes = await fetch(`/api/reservations?bookingType=table&date=${todayStr}`);
      const resData = await resRes.json();
      setReservations(resData.success ? resData.reservations || [] : []);
    } catch (err) {
      console.error("Error loading seating status:", err);
      setTables(defaultTables);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeatingData();
  }, []);

  // Determine current hour in decimal format
  const currentDecimalHour = useMemo(() => {
    const now = new Date();
    return now.getHours() + (now.getMinutes() / 60);
  }, []);

  // Parse timeSlot string (e.g. "6:00 PM - 11:00 PM") to check overlaps with current time
  const isCurrentlyReserved = (res, currentHour) => {
    if (!res || !res.timeSlot || res.status === "cancelled") return false;
    
    const match = res.timeSlot.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    if (!match) return false;

    let startHour = parseInt(match[1], 10);
    const startMin = match[2] ? parseInt(match[2], 10) : 0;
    const startAmpm = match[3].toUpperCase();

    let endHour = parseInt(match[4], 10);
    const endMin = match[5] ? parseInt(match[5], 10) : 0;
    const endAmpm = match[6].toUpperCase();

    if (startAmpm === "PM" && startHour !== 12) startHour += 12;
    if (startAmpm === "AM" && startHour === 12) startHour = 0;

    if (endAmpm === "PM" && endHour !== 12) endHour += 12;
    if (endAmpm === "AM" && endHour === 12) endHour = 0;

    const startDec = startHour + (startMin / 60);
    const endDec = endHour + (endMin / 60);

    return currentHour >= startDec && currentHour < endDec;
  };

  // Compile real-time seating statuses
  const seatingStatusList = useMemo(() => {
    return tables.map(table => {
      // Find any active reservation for this table
      const activeRes = reservations.find(r => {
        if (r.status === 'cancelled' || !r.tableNumber) return false;
        
        // Normalize comparison
        const normDb = r.tableNumber.toLowerCase().replace(/\s+/g, '').replace(/^table/, '').replace(/^0+/, '') || '0';
        const normTable = table.tableNumber.toLowerCase().replace(/\s+/g, '').replace(/^table/, '').replace(/^0+/, '') || '0';
        return normDb === normTable;
      });

      const isReserved = activeRes ? isCurrentlyReserved(activeRes, currentDecimalHour) : false;

      return {
        ...table,
        isReserved,
        reservationInfo: activeRes || null
      };
    });
  }, [tables, reservations, currentDecimalHour]);

  // Unique Seating Zones
  const zones = useMemo(() => {
    const unique = Array.from(new Set(tables.map(t => t.zoneName || "Main Dining Room")));
    return ["All", ...unique];
  }, [tables]);

  // Filtered Seating List
  const filteredTables = useMemo(() => {
    if (activeZone === "All") return seatingStatusList;
    return seatingStatusList.filter(t => t.zoneName === activeZone);
  }, [seatingStatusList, activeZone]);

  const handleTableSelect = (table) => {
    if (table.isReserved) {
      if (navigator.vibrate) navigator.vibrate(100);
      return;
    }
    
    if (navigator.vibrate) navigator.vibrate(30);
    
    // Normalize new table ID format to redirect
    const rawNum = table.tableNumber.replace(/\D/g, "");
    const formattedId = rawNum ? parseInt(rawNum, 10).toString() : table.tableNumber;
    router.push(`/Order/in/m/${formattedId}`);
  };

  const getLocalDateHeader = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto flex flex-col items-center justify-center overflow-hidden">
        <div className="menu-loader"></div>
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 mt-4 animate-pulse">
          Scanning Live Seating...
        </p>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto flex flex-col overflow-hidden relative shadow-2xl border-x border-zinc-150">
      
      {/* Header */}
      <header className="shrink-0 bg-white/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-100 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (navigator.vibrate) navigator.vibrate(15);
              if (fromTable) {
                router.push(`/Order/in/m/${fromTable}`);
              } else {
                router.push("/");
              }
            }}
            className="w-9 h-9 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-600 hover:text-black active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex flex-col">
            <span className="text-[7px] font-black tracking-[0.25em] text-zinc-400 uppercase leading-none">
              MANGET RESTRO
            </span>
            <h1 className="text-sm font-black uppercase tracking-tight text-zinc-900 mt-0.5">
              Available Seating
            </h1>
          </div>
        </div>

        <button
          onClick={fetchSeatingData}
          className="w-9 h-9 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-600 active:scale-90 active:rotate-180 transition-all duration-300 cursor-pointer"
        >
          <RefreshCw size={14} />
        </button>
      </header>

      {/* Hero Notice Banner */}
      <div className="px-6 py-5 bg-red-50/40 border-b border-zinc-100 shrink-0">
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0 text-red-500">
            <AlertTriangle size={15} />
          </div>
          <div className="flex flex-col">
            {fromTable && (
              <span className="text-[10px] font-black uppercase text-red-600 tracking-wider">
                Table {fromTable} is Reserved
              </span>
            )}
            <p className="text-[11px] leading-relaxed font-semibold text-zinc-600 mt-0.5">
              Please check our real-time table statuses below. Select any open table to sit down, scan your menu, and place orders.
            </p>
          </div>
        </div>
      </div>

      {/* Date & Filter Tabs */}
      <div className="px-6 py-3.5 border-b border-zinc-150/40 shrink-0 flex items-center justify-between bg-zinc-50/50">
        <span className="text-[9px] font-black tracking-widest text-zinc-400 uppercase">
          {getLocalDateHeader()}
        </span>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[8.5px] font-extrabold uppercase text-emerald-600 tracking-wider">
            Live Feed Active
          </span>
        </div>
      </div>

      {/* Horizontal Zone Select Bar */}
      <div className="shrink-0 overflow-x-auto hide-scrollbar flex items-center gap-2 px-6 py-3 border-b border-zinc-100 bg-white">
        {zones.map(zone => {
          const isActive = activeZone === zone;
          return (
            <button
              key={zone}
              onClick={() => {
                if (navigator.vibrate) navigator.vibrate(15);
                setActiveZone(zone);
              }}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-[9px] uppercase tracking-wider font-extrabold transition-all duration-200 ${
                isActive
                  ? "bg-zinc-950 text-white shadow-sm scale-102"
                  : "bg-zinc-50 text-zinc-400 border border-zinc-100 hover:text-zinc-800"
              }`}
            >
              {zone}
            </button>
          );
        })}
      </div>

      {/* Live Seating List (Scrollable) */}
      <div className="flex-1 overflow-y-auto bg-white p-6 space-y-3.5">
        <AnimatePresence mode="popLayout">
          {filteredTables.map((table, idx) => {
            const isReserved = table.isReserved;
            const cap = table.seatingCapacity || 2;
            
            return (
              <motion.div
                key={table.tableNumber}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                onClick={() => handleTableSelect(table)}
                className={`p-4 rounded-[1.5rem] border transition-all duration-300 flex items-center justify-between cursor-pointer ${
                  isReserved
                    ? "bg-zinc-50/50 border-zinc-100 opacity-60 cursor-not-allowed"
                    : "bg-white border-zinc-150 shadow-[0_2px_8px_rgba(0,0,0,0.015)] hover:border-emerald-500/20 active:scale-[0.98]"
                }`}
              >
                {/* Left: Graphic & Name */}
                <div className="flex items-center gap-3.5">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border shrink-0 ${
                    isReserved
                      ? "bg-red-50/50 border-red-100 text-red-500"
                      : "bg-emerald-50/50 border-emerald-100 text-emerald-600"
                  }`}>
                    <Users size={16} />
                  </div>
                  <div className="text-left">
                    <span className="text-[7.5px] font-black uppercase text-zinc-400 tracking-widest leading-none">
                      {table.zoneName || "Main Dining Area"}
                    </span>
                    <h3 className="text-[12px] font-black tracking-tight text-zinc-900 mt-1 uppercase">
                      {table.tableNumber}
                    </h3>
                    <p className="text-[9.5px] text-zinc-400 font-semibold mt-0.5">
                      Sits up to {cap} guests
                    </p>
                  </div>
                </div>

                {/* Right: Seating Action / Status Badges */}
                <div>
                  {isReserved ? (
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-[8px] font-black uppercase tracking-wider">
                        Booked
                      </span>
                      {table.reservationInfo?.timeSlot && (
                        <span className="text-[7.5px] font-bold text-red-400 mt-0.5">
                          {table.reservationInfo.timeSlot.split("(")[0].trim()}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[8px] font-black uppercase tracking-wider">
                        Available
                      </span>
                      <span className="text-zinc-300 font-black text-xs">→</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer Safe Area Spacer */}
      <div className="pb-[env(safe-area-inset-bottom)] shrink-0 bg-white" />

      {/* Global CSS scrollbar override */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
}

export default function AvailableTablesPage() {
  return (
    <Suspense fallback={
      <div className="h-[100dvh] bg-white text-black font-sans max-w-md mx-auto flex flex-col items-center justify-center overflow-hidden">
        <div className="menu-loader"></div>
        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400 mt-4 animate-pulse">
          Loading Seating Console...
        </p>
      </div>
    }>
      <SeatingStatusPanel />
    </Suspense>
  );
}
