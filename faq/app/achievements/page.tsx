'use client';
import React, { useState, useEffect, useRef, useCallback } from "react";
import Head from "next/head";
import Link from "next/link";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import {
  getFirestore,
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  orderBy,
  getDoc,
  setDoc,
  limit,
} from "firebase/firestore";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

// ===== FIREBASE CONFIG =====
const firebaseConfig = {
  apiKey: "AIzaSyD_htQZ1TClnXKZGRJ4izbMQ02y6V3aNAQ",
  authDomain: "wawa44-58d1e.firebaseapp.com",
  databaseURL: "https://wawa44-58d1e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "wawa44-58d1e",
  storageBucket: "wawa44-58d1e.firebasestorage.app",
  messagingSenderId: "836899520599",
  appId: "1:836899520599:web:b346e4370ecfa9bb89e312",
  measurementId: "G-8LMP7F4BE9",
};
let app: any = null;
let auth: any = null;
let db: any = null;
if (typeof window !== "undefined") {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
}

// ===== CONSTANTS =====
const FONT_FAMILY = "'Plus Jakarta Sans'";
const ADMIN_EMAIL = "faridardiansyah061@gmail.com";
const AGENT_NAME = "Farid Ardiansyah";
const OWNER_NAME = "Farid Ardiansyah";
const OWNER_EMAIL = "faridardiansyah061@gmail.com";
const BLUE = "#0D3CFC";
const WHITE = "#FFFFFF";
const BLACK = "#000000";
const LIME = "#E3FB96";
const GREEN = "#4ADE80";
const RED = "#DC2626";
const STORE_LINK = "https://apps.microsoft.com/detail/9nv1fg4b6xvn?hl=id-ID&gl=ID";
const FARID_LINK = "https://farid-ardiansyah.netlify.app/";
const FOOTER_GALLERY_IMAGES = ["/images/a1.JPG","/images/a2.JPG","/images/a3.JPG","/images/a4.JPG","/images/a5.JPG","/images/a6.JPG","/images/a71.JPG"];

// ===== ICONS =====
const NorthEastArrow = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 7H8M17 7V16" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ChevronLeftIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M15 18L9 12L15 6" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const LogoutIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M16 17L21 12L16 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12H9" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const PlusIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2.5" strokeLinecap="round" /><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" /></svg>
);
const PeopleIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 21V19C4 16.7909 5.79086 15 8 15H16C18.2091 15 20 16.7909 20 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const StriperIcon = ({ size = 22, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M3 6H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /><path d="M3 12H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /><path d="M3 18H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /></svg>
);
const TrustIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 12L11 14L15 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const CareerIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 7V5C8 3.89543 8.89543 3 10 3H14C15.1046 3 16 3.89543 16 5V7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M2 13H22" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ResourcesIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M4 4H10C11.1046 4 12 4.89543 12 6V20C12 18.8954 11.1046 18 10 18H4V4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M20 4H14C12.8954 4 12 4.89543 12 6V20C12 18.8954 12.8954 18 14 18H20V4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const DocsIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 2V8H20" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 13H16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 17H16" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const BrandIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M20.59 13.41L11 3.83C10.6 3.43 10.06 3.2 9.5 3.2H4C2.9 3.2 2 4.1 2 5.2V10.7C2 11.26 2.22 11.8 2.63 12.2L12.21 21.79C13 22.57 14.27 22.57 15.06 21.79L20.59 16.26C21.37 15.47 21.37 14.2 20.59 13.41Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="7" cy="7" r="1.5" fill={color} /></svg>
);
const WindowsIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="9" height="9" fill={color} /><rect x="13" y="2" width="9" height="9" fill={color} /><rect x="2" y="13" width="9" height="9" fill={color} /><rect x="13" y="13" width="9" height="9" fill={color} /></svg>
);
const MicrosoftStoreIcon = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block" }}>
    <path d="M9 3.5C9 2.67157 9.67157 2 10.5 2H13.5C14.3284 2 15 2.67157 15 3.5V5H9V3.5Z" fill="#0078D4" />
    <path d="M4 5H20C20.5523 5 21 5.44772 21 6V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V6C3 5.44772 3.44772 5 4 5Z" fill="#0078D4" />
    <rect x="6" y="8" width="5" height="5" fill="#F25022" /><rect x="13" y="8" width="5" height="5" fill="#7FBA00" /><rect x="6" y="14" width="5" height="5" fill="#00A4EF" /><rect x="13" y="14" width="5" height="5" fill="#FFB900" />
  </svg>
);
const ArrowRightIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const SystemMessageIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 4H20C21.1046 4 22 4.89543 22 6V16C22 17.1046 21.1046 18 20 18H6L2 22V6C2 4.89543 2.89543 4 4 4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 10H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M8 13H13" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const ToggleChatbotIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="6" y="3" width="12" height="18" rx="2" stroke={color} strokeWidth="2" />
    <circle cx="12" cy="18" r="1" fill={color} />
    <path d="M9 7H15M9 10H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const TrophyIcon = ({ size = 60, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 21H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M12 17V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 4H17V10C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10V4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 6H19C20.1046 6 21 6.89543 21 8V8C21 9.65685 19.6569 11 18 11H17" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 6H5C3.89543 6 3 6.89543 3 8V8C3 9.65685 4.34315 11 6 11H7" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// ===== VERIFIED SEAL =====
const VERIFIED_SEAL_PATH = "M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z";
const VERIFIED_CHECK_PATH = "M13.6 20.4L17.9 24.7L26.4 15.9";

const VerifiedSeal = ({ size = 16, variant = "white-on-blue", animated = false, strokeWidth = 2.2 }: { size?: number; variant?: "white-on-blue" | "blue-on-white"; animated?: boolean; strokeWidth?: number }) => {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const sealRef = useRef<SVGPathElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const sealFill = variant === "white-on-blue" ? WHITE : BLUE;
  const checkColor = variant === "white-on-blue" ? BLUE : WHITE;
  useEffect(() => {
    if (!animated || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      gsap.set(wrapRef.current, { scale: 0, opacity: 0, rotate: -40 });
      gsap.set(checkRef.current, { strokeDasharray: 40, strokeDashoffset: 40, opacity: 0 });
      const tl = gsap.timeline();
      tl.to(wrapRef.current, { scale: 1, opacity: 1, rotate: 0, duration: 0.55, ease: "back.out(2.2)" }, 0.05)
        .to(sealRef.current, { rotate: 8, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: "50% 50%", ease: "sine.inOut" }, 0.35)
        .to(checkRef.current, { opacity: 1, duration: 0.05 }, 0.4)
        .to(checkRef.current, { strokeDashoffset: 0, duration: 0.45, ease: "power3.out" }, 0.42);
    }, wrapRef);
    return () => ctx.revert();
  }, [animated]);
  return (
    <span ref={wrapRef} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginLeft: 4, verticalAlign: "middle", lineHeight: 0 }}>
      <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block", overflow: "visible" }}>
        <path ref={sealRef} fill={sealFill} d={VERIFIED_SEAL_PATH} />
        <path ref={checkRef} d={VERIFIED_CHECK_PATH} fill="none" stroke={checkColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
};

const VerifiedBadgeWhite = ({ size = 16 }: { size?: number }) => (
  <VerifiedSeal size={size} variant="white-on-blue" />
);
const VerifiedBadgeBlue = ({ size = 16 }: { size?: number }) => (
  <VerifiedSeal size={size} variant="blue-on-white" />
);

// ===== SYSTEM MESSAGES DATA =====
const SYSTEM_MESSAGES_DATA = [
  {
    id: "msg-001",
    title: "Merry Christmas 2026",
    subtitle: "Celebrate the Joy of the Season",
    description: "Merry Christmas to all our beloved Menuru community! As we gather with our loved ones this holiday season, we want to express our deepest gratitude for your continued support throughout 2026. May this Christmas bring warmth, joy, and peace to your hearts and homes.",
    author: "Farid Ardiansyah",
    authorRole: "Founder & Developer",
    datePosted: "December 05, 2026",
    category: "Holiday Greetings",
    emoji: "🎄"
  },
  {
    id: "msg-002",
    title: "Happy New Year 2027",
    subtitle: "A New Beginning Awaits",
    description: "Happy New Year 2027! As we step into a brand new year, we are excited about the possibilities and opportunities that lie ahead. Thank you for being part of the Menuru family in 2026. In 2027, we promise to bring you even better features, improved experiences, and continued innovation.",
    author: "Farid Ardiansyah",
    authorRole: "Founder & Developer",
    datePosted: "December 05, 2026",
    category: "New Year Announcement",
    emoji: "🎆"
  }
];

// ===== FARID VERIFIED PANEL =====
const FaridVerifiedPanel = ({ open, anchorRect, onClose }: { open: boolean; anchorRect: DOMRect | null; onClose: () => void; }) => {
  const [phase, setPhase] = useState<"loading" | "expand" | "fullpage">("loading");
  const panelRef = useRef<HTMLDivElement>(null);
  const fullPageRef = useRef<HTMLDivElement>(null);
  const closeIconRef = useRef<HTMLDivElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  useEffect(() => {
    if (open) { setPhase("loading"); setIsClosing(false); const timer = setTimeout(() => setPhase("expand"), 1800); return () => clearTimeout(timer); }
  }, [open]);
  useEffect(() => {
    if (phase !== "expand" || !panelRef.current || !fullPageRef.current || !anchorRect) return;
    const panel = panelRef.current;
    const full = fullPageRef.current;
    gsap.set(panel, { position: "fixed", top: anchorRect.top, left: anchorRect.left, width: anchorRect.width, height: anchorRect.height, borderRadius: "6px", opacity: 1, zIndex: 9800 });
    gsap.set(full, { opacity: 0, zIndex: 9799 });
    const tl = gsap.timeline({ onComplete: () => setPhase("fullpage") });
    tl.to(panel, { top: 0, left: 0, width: "100vw", height: "100vh", borderRadius: "0px", duration: 0.7, ease: "power4.inOut" })
      .to(full, { opacity: 1, duration: 0.4, ease: "power2.out" }, "-=0.35");
    return () => tl.kill();
  }, [phase, anchorRect]);
  const handleIconEnter = () => { if (closeIconRef.current && !isClosing) gsap.to(closeIconRef.current, { rotation: 45, scale: 1.2, duration: 0.3, ease: "power2.out" }); };
  const handleIconLeave = () => { if (closeIconRef.current && !isClosing) gsap.to(closeIconRef.current, { rotation: 0, scale: 1, duration: 0.3, ease: "power2.out" }); };
  const handleClose = () => {
    if (isClosing || !fullPageRef.current) return;
    setIsClosing(true);
    if (closeIconRef.current) gsap.to(closeIconRef.current, { rotation: 90, scale: 0, duration: 0.4, ease: "back.in(1.7)" });
    const tl = gsap.timeline({
      onComplete: () => {
        setIsClosing(false);
        gsap.set(fullPageRef.current, { clearProps: "all" });
        onClose();
      }
    });
    tl.to(fullPageRef.current, { opacity: 0, y: "100%", duration: 0.6, ease: "power3.in" });
  };
  if (!open) return null;
  return (
    <>
      {(phase === "loading" || phase === "expand") && <div onClick={handleClose} style={{ position: "fixed", inset: 0, zIndex: 9700, background: "rgba(0,0,0,0.25)", pointerEvents: "auto" }} />}
      {(phase === "loading" || phase === "expand") && anchorRect && (
        <div ref={panelRef} style={{ position: "fixed", top: anchorRect.top, left: anchorRect.left, width: anchorRect.width, height: anchorRect.height, backgroundColor: BLUE, border: `2px solid ${WHITE}`, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9800, pointerEvents: "auto", overflow: "hidden" }}>
          {phase === "loading" && (
            <div style={{ width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <VerifiedSeal size={26} variant="white-on-blue" animated={true} />
            </div>
          )}
          {phase === "expand" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <VerifiedSeal size={18} variant="white-on-blue" />
              <span style={{ fontFamily: FONT_FAMILY, fontSize: "11px", fontWeight: 800, color: WHITE, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>Verified</span>
            </div>
          )}
        </div>
      )}
      {(phase === "expand" || phase === "fullpage") && (
        <div ref={fullPageRef} style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", backgroundColor: BLUE, zIndex: 9799, display: phase === "fullpage" ? "flex" : "none", flexDirection: "column", fontFamily: FONT_FAMILY, color: WHITE, overflowX: "hidden", overflowY: "auto", opacity: 0 }}>
          <div style={{ padding: "24px 40px 24px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, boxSizing: "border-box", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <VerifiedSeal size={32} variant="white-on-blue" animated={true} />
              <span style={{ fontSize: "28px", fontWeight: 800, color: WHITE, letterSpacing: "-0.02em" }}>Verified</span>
            </div>
            <button onClick={handleClose} onMouseEnter={handleIconEnter} onMouseLeave={handleIconLeave} disabled={isClosing} style={{ background: WHITE, border: "none", color: BLUE, borderRadius: "50%", width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", cursor: isClosing ? "not-allowed" : "pointer", flexShrink: 0 }}>
              <div ref={closeIconRef} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><PlusIcon size={26} color={BLUE} /></div>
            </button>
          </div>
          <div style={{ flex: 1, padding: "20px 40px 20px 40px", display: "flex", flexDirection: "column", gap: "24px", boxSizing: "border-box", width: "100%", maxWidth: "100%", marginRight: 0, paddingRight: 0 }}>
            <div style={{ backgroundColor: WHITE, borderRadius: "24px", padding: "32px", display: "flex", flexDirection: "column", gap: "16px", maxWidth: "900px", width: "100%", boxSizing: "border-box" }}>
              <h2 style={{ fontSize: "48px", fontWeight: 800, margin: 0, color: BLUE, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Farid Ardiansyah</h2>
              <p style={{ fontSize: "16px", fontWeight: 500, margin: 0, color: BLUE, lineHeight: 1.6, maxWidth: "700px", opacity: 0.9 }}>Website ini dibangun dan dikembangkan oleh Farid Ardiansyah. Verified developer & owner of Menuru. Semua fitur, sistem, dan infrastruktur di platform ini dikelola secara langsung.</p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <a href={FARID_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 22px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", textDecoration: "none", fontSize: "14px", fontWeight: 800, letterSpacing: "0.02em" }}>Kunjungi Portofolio<NorthEastArrow size={16} color={WHITE} /></a>
                <a href={`mailto:${OWNER_EMAIL}`} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 22px", backgroundColor: "transparent", border: `2px solid ${BLUE}`, color: BLUE, borderRadius: "10px", textDecoration: "none", fontSize: "14px", fontWeight: 800, letterSpacing: "0.02em" }}>Hubungi Email</a>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", maxWidth: "900px", width: "100%" }}>
              {[{ label: "Nama", value: OWNER_NAME },{ label: "Email", value: OWNER_EMAIL },{ label: "Peran", value: "Founder & Developer" },{ label: "Status", value: "Verified" }].map((item, i) => (
                <div key={i} style={{ backgroundColor: WHITE, borderRadius: "16px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.8px", textTransform: "uppercase", color: BLUE, opacity: 0.6 }}>{item.label}</span>
                  <span style={{ fontSize: "16px", fontWeight: 700, color: BLUE, wordBreak: "break-word" }}>{item.value}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "auto", paddingTop: "20px", width: "100%", overflow: "visible", textAlign: "left", lineHeight: 0.85 }}>
              <span style={{ fontFamily: FONT_FAMILY, fontSize: "450px", fontWeight: 400, color: WHITE, letterSpacing: "-0.05em", lineHeight: 0.85, display: "block", userSelect: "none", whiteSpace: "nowrap" }}>Menuru</span>
            </div>
            <div style={{ width: "100%", overflow: "visible", textAlign: "left", lineHeight: 0.85, marginBottom: "20px" }}>
              <span style={{ fontFamily: FONT_FAMILY, fontSize: "450px", fontWeight: 400, color: WHITE, letterSpacing: "-0.05em", lineHeight: 0.85, display: "block", userSelect: "none", whiteSpace: "nowrap" }}>2026</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ===== TOP BANNER =====
const TopBanner = () => {
  const [showPanel, setShowPanel] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [burst, setBurst] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const handleClickFarid = (e: React.MouseEvent) => {
    e.preventDefault();
    if (showPanel) { setShowPanel(false); return; }
    if (btnRef.current) setAnchorRect(btnRef.current.getBoundingClientRect());
    setBurst(true);
  };
  useEffect(() => {
    if (!burst || !burstRef.current) return;
    const tl = gsap.fromTo(burstRef.current, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2.4)" });
    const t = setTimeout(() => {
      gsap.to(burstRef.current, { scale: 1.6, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: () => { setBurst(false); setShowPanel(true); } });
    }, 1000);
    return () => { tl.kill(); clearTimeout(t); };
  }, [burst]);
  return (
    <>
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9100, height: "44px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 20px", fontFamily: FONT_FAMILY }}>
        <span style={{ color: WHITE, fontSize: "14px", fontWeight: 600, letterSpacing: "0.02em", textAlign: "center", display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          Website this is build the develope{" "}
          <button ref={btnRef} onClick={handleClickFarid} style={{ color: BLUE, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: WHITE, padding: "2px 8px", borderRadius: "6px", border: "none", cursor: "pointer", fontFamily: FONT_FAMILY, fontSize: "14px", lineHeight: 1.4, position: "relative" }}>
            Farid Ardiansyah
            <VerifiedBadgeBlue size={16} />
          </button>
        </span>
      </div>
      {burst && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9650, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div ref={burstRef} style={{ width: 120, height: 120, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <VerifiedSeal size={72} variant="blue-on-white" animated={true} strokeWidth={2} />
          </div>
        </div>
      )}
      <FaridVerifiedPanel open={showPanel} anchorRect={anchorRect} onClose={() => setShowPanel(false)} />
    </>
  );
};

// ===== SYSTEM MESSAGES PANEL =====
const SystemMessagesPanel = ({ onClose }: { onClose: () => void; }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeIconRef = useRef<HTMLDivElement>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [currentPage, setCurrentPage] = useState<"list" | "detail">("list");
  const [selectedMessage, setSelectedMessage] = useState<typeof SYSTEM_MESSAGES_DATA[0] | null>(null);

  useEffect(() => {
    if (!overlayRef.current) return;
    gsap.fromTo(overlayRef.current, { x: "100%" }, { x: "0%", duration: 0.7, ease: "power4.out" });
  }, []);

  const handleIconEnter = () => { if (closeIconRef.current && !isClosing) gsap.to(closeIconRef.current, { rotation: 45, scale: 1.2, duration: 0.3, ease: "power2.out" }); };
  const handleIconLeave = () => { if (closeIconRef.current && !isClosing) gsap.to(closeIconRef.current, { rotation: 0, scale: 1, duration: 0.3, ease: "power2.out" }); };

  const handleClose = () => {
    if (isClosing || !overlayRef.current) return;
    setIsClosing(true);
    if (closeIconRef.current) gsap.to(closeIconRef.current, { rotation: 90, scale: 0, duration: 0.4, ease: "back.in(1.7)" });
    gsap.to(overlayRef.current, { x: "100%", duration: 0.5, ease: "power3.in", delay: 0.2, onComplete: () => onClose() });
  };

  const handleOpenDetail = (msg: typeof SYSTEM_MESSAGES_DATA[0]) => {
    setSelectedMessage(msg);
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, onComplete: () => {
      setCurrentPage("detail");
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.3 });
    }});
  };

  const handleBackToList = () => {
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2, onComplete: () => {
      setCurrentPage("list");
      setSelectedMessage(null);
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.3 });
    }});
  };

  const StabiloBadgeLocal = ({ label, bg, text, border }: { label: string; bg: string; text: string; border: string }) => (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "3px 9px", borderRadius: "4px", border: `1.5px solid ${border}`, backgroundColor: bg, color: text, fontSize: "10px", fontWeight: 800, letterSpacing: "0.6px", textTransform: "uppercase", fontFamily: FONT_FAMILY, lineHeight: 1.3, whiteSpace: "nowrap" }}>{label}</span>
  );

  return (
    <div ref={overlayRef} style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "100%", maxWidth: "600px", backgroundColor: WHITE, zIndex: 9998, display: "flex", flexDirection: "column", fontFamily: FONT_FAMILY, color: BLUE, boxShadow: "-10px 0 40px rgba(0,0,0,0.2)", overflow: "hidden" }}>
      <div style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, backgroundColor: BLUE }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {currentPage === "detail" && (
            <button onClick={handleBackToList} style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: WHITE, borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <ChevronLeftIcon size={20} color={WHITE} />
            </button>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <SystemMessageIcon size={24} color={WHITE} />
            <h2 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: WHITE }}>
              {currentPage === "list" ? "System Messages" : "Message Detail"}
            </h2>
          </div>
        </div>
        <button onClick={handleClose} onMouseEnter={handleIconEnter} onMouseLeave={handleIconLeave} disabled={isClosing} style={{ background: WHITE, border: "none", color: BLUE, borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: isClosing ? "not-allowed" : "pointer" }}>
          <div ref={closeIconRef} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><PlusIcon size={24} color={BLUE} /></div>
        </button>
      </div>

      <div style={{ padding: "24px", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", backgroundColor: "#FAFBFF" }}>
        {currentPage === "list" ? (
          <>
            <div style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: BLUE, opacity: 0.7, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>Announcements</div>
              <div style={{ fontSize: "16px", fontWeight: 600, color: BLUE, opacity: 0.85 }}>{SYSTEM_MESSAGES_DATA.length} official messages from Menuru team</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {SYSTEM_MESSAGES_DATA.map((msg) => (
                <div key={msg.id} onClick={() => handleOpenDetail(msg)} style={{ backgroundColor: BLUE, borderRadius: "20px", padding: "24px", cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease", boxShadow: "0 8px 24px rgba(13,60,252,0.25)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(13,60,252,0.35)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(13,60,252,0.25)"; }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "52px", height: "52px", borderRadius: "14px", backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", flexShrink: 0 }}>{msg.emoji}</div>
                      <StabiloBadgeLocal label={msg.category} bg={WHITE} text={BLUE} border={WHITE} />
                    </div>
                    <ArrowRightIcon size={24} color={WHITE} />
                  </div>
                  <h3 style={{ fontSize: "24px", fontWeight: 800, color: WHITE, margin: "12px 0 6px 0", letterSpacing: "-0.02em", lineHeight: 1.2 }}>{msg.title}</h3>
                  <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", margin: "0 0 16px 0", fontStyle: "italic", fontWeight: 500 }}>{msg.subtitle}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.2)", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>{msg.author}</span>
                    <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>{msg.datePosted}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : selectedMessage ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ backgroundColor: BLUE, borderRadius: "20px", padding: "28px", boxShadow: "0 8px 24px rgba(13,60,252,0.25)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "14px", backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "32px" }}>{selectedMessage.emoji}</div>
                <StabiloBadgeLocal label={selectedMessage.category} bg={WHITE} text={BLUE} border={WHITE} />
              </div>
              <h1 style={{ fontSize: "32px", fontWeight: 800, color: WHITE, margin: "0 0 8px 0", letterSpacing: "-0.02em", lineHeight: 1.15 }}>{selectedMessage.title}</h1>
              <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.9)", margin: 0, fontStyle: "italic", fontWeight: 500 }}>{selectedMessage.subtitle}</p>
            </div>
            <div style={{ backgroundColor: BLUE, borderRadius: "20px", padding: "28px", boxShadow: "0 8px 24px rgba(13,60,252,0.25)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                <SystemMessageIcon size={18} color={WHITE} />
                <span style={{ fontSize: "12px", fontWeight: 800, color: WHITE, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.85 }}>Message Content</span>
              </div>
              <p style={{ fontSize: "15px", color: WHITE, margin: 0, lineHeight: 1.7, fontWeight: 400 }}>{selectedMessage.description}</p>
            </div>
            <div style={{ backgroundColor: BLUE, borderRadius: "20px", padding: "24px", boxShadow: "0 8px 24px rgba(13,60,252,0.25)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                <span style={{ fontSize: "12px", fontWeight: 800, color: WHITE, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.85 }}>Author Information</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ width: "52px", height: "52px", borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: "22px", fontWeight: 800, color: BLUE }}>{selectedMessage.author.charAt(0)}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: WHITE, marginBottom: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
                    {selectedMessage.author}
                    <VerifiedSeal size={14} variant="white-on-blue" />
                  </div>
                  <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)", fontWeight: 500 }}>{selectedMessage.authorRole}</div>
                </div>
              </div>
            </div>
            <div style={{ backgroundColor: BLUE, borderRadius: "20px", padding: "24px", boxShadow: "0 8px 24px rgba(13,60,252,0.25)" }}>
              <span style={{ fontSize: "12px", fontWeight: 800, color: WHITE, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.85 }}>Date Posted</span>
              <div style={{ fontSize: "20px", fontWeight: 700, color: WHITE, marginTop: "8px", letterSpacing: "-0.01em" }}>{selectedMessage.datePosted}</div>
            </div>
            <button onClick={handleBackToList} style={{ marginTop: "8px", padding: "14px 24px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "12px", fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }}>
              <ChevronLeftIcon size={16} color={WHITE} />Back to All Messages
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ===== ROTATING SIGN UP BUTTON =====
const RotatingSignUpButton = () => {
  const [textIndex, setTextIndex] = useState(0);
  const textRef = useRef<HTMLSpanElement>(null);
  const texts = ["Sign up", "for free"];
  useEffect(() => {
    const interval = setInterval(() => {
      if (textRef.current) {
        gsap.to(textRef.current, {
          y: -30, opacity: 0, duration: 0.3, ease: "power2.in",
          onComplete: () => {
            setTextIndex((prev) => (prev + 1) % texts.length);
            if (textRef.current) {
              gsap.fromTo(textRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" });
            }
          }
        });
      }
    }, 2500);
    return () => clearInterval(interval);
  }, []);
  return (
    <Link href="/signup" style={{ textDecoration: "none" }}>
      <button style={{ display: "inline-flex", alignItems: "center", gap: "12px", padding: "16px 32px", backgroundColor: BLUE, color: WHITE, borderRadius: "14px", border: `2px solid ${BLUE}`, fontFamily: FONT_FAMILY, cursor: "pointer", overflow: "hidden", position: "relative", height: "100px" }}>
        <span ref={textRef} style={{ fontSize: "70px", fontWeight: 800, color: WHITE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", lineHeight: 1, display: "inline-block", whiteSpace: "nowrap" }}>{texts[textIndex]}</span>
        <NorthEastArrow size={30} color={WHITE} />
      </button>
    </Link>
  );
};

// ===== NAVBAR BUTTON =====
const NavbarButton = ({ label, panelTitle, panelDescription, panelImage, panelRightTitle, panelRightDescription, iconType, bigPanelWidth = 850, bigPanelHeight = 260, buttonColor = BLUE, buttonHoverColor = "#000000", panelColor = BLUE, iconButtonColor = "#000000", iconButtonHoverColor = BLUE, panelBoxColor = "rgba(255,255,255,0.12)", panelBoxBorder = "rgba(255,255,255,0.25)", labelTextColor = "#ffffff", labelTextHoverColor = "#ffffff", titleTextColor = "#ffffff", descriptionTextColor = "rgba(255,255,255,0.9)", iconComponent = null, isResources = false }: any) => {
  const [open, setOpen] = useState(false);
  const linesTopRef = useRef<SVGLineElement>(null);
  const linesBottomRef = useRef<SVGLineElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const handleEnter = () => { if (closeTimeoutRef.current) { clearTimeout(closeTimeoutRef.current); closeTimeoutRef.current = null; } setOpen(true); };
  const handleLeave = () => { if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current); closeTimeoutRef.current = setTimeout(() => setOpen(false), 250); };
  useEffect(() => () => { if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current); }, []);
  useEffect(() => {
    if (!linesTopRef.current || !linesBottomRef.current) return;
    if (open) { gsap.to(linesTopRef.current, { y: 2, duration: 0.35, ease: "power2.out" }); gsap.to(linesBottomRef.current, { y: -2, duration: 0.35, ease: "power2.out" }); }
    else { gsap.to(linesTopRef.current, { y: 0, duration: 0.35, ease: "power2.out" }); gsap.to(linesBottomRef.current, { y: 0, duration: 0.35, ease: "power2.out" }); }
  }, [open]);
  useEffect(() => {
    if (!panelRef.current) return;
    if (open) gsap.fromTo(panelRef.current, { opacity: 0, y: -20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" });
    else gsap.to(panelRef.current, { opacity: 0, y: -20, scale: 0.96, duration: 0.25, ease: "power2.in" });
  }, [open]);
  const strokeColor = open ? labelTextHoverColor : labelTextColor;

  const PanelItem = ({ icon, title, description, linkHref = "#" }: { icon: React.ReactNode; title: string; description: string; linkHref?: string }) => (
    <Link href={linkHref} style={{ textDecoration: "none", display: "block" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", backgroundColor: WHITE, border: `1.5px solid ${BLUE}20`, borderRadius: "12px", padding: "14px 16px", cursor: "pointer", transition: "all 0.2s ease" }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = BLUE;
          e.currentTarget.style.borderColor = BLUE;
          const texts = e.currentTarget.querySelectorAll("[data-text]");
          texts.forEach((t: any) => { t.style.color = WHITE; });
          const iconWrap = e.currentTarget.querySelector("[data-icon-wrap]") as HTMLElement;
          if (iconWrap) iconWrap.style.backgroundColor = WHITE;
          const iconSvg = e.currentTarget.querySelector("[data-icon-svg]") as HTMLElement;
          if (iconSvg) iconSvg.style.color = BLUE;
          const arrow = e.currentTarget.querySelector("[data-arrow]") as HTMLElement;
          if (arrow) arrow.style.color = WHITE;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = WHITE;
          e.currentTarget.style.borderColor = `${BLUE}20`;
          const texts = e.currentTarget.querySelectorAll("[data-text]");
          texts.forEach((t: any) => { t.style.color = BLUE; });
          const iconWrap = e.currentTarget.querySelector("[data-icon-wrap]") as HTMLElement;
          if (iconWrap) iconWrap.style.backgroundColor = BLUE;
          const iconSvg = e.currentTarget.querySelector("[data-icon-svg]") as HTMLElement;
          if (iconSvg) iconSvg.style.color = WHITE;
          const arrow = e.currentTarget.querySelector("[data-arrow]") as HTMLElement;
          if (arrow) arrow.style.color = BLUE;
        }}>
        <div data-icon-wrap style={{ width: "44px", height: "44px", borderRadius: "10px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background-color 0.2s ease" }}>
          <div data-icon-svg style={{ display: "flex", alignItems: "center", justifyContent: "center", color: WHITE, transition: "color 0.2s ease" }}>{icon}</div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div data-text style={{ fontSize: "15px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, marginBottom: "2px", transition: "color 0.2s ease" }}>{title}</div>
          <div data-text style={{ fontSize: "12px", color: BLUE, opacity: 0.75, fontFamily: FONT_FAMILY, lineHeight: 1.4, transition: "color 0.2s ease" }}>{description}</div>
        </div>
        <div data-arrow style={{ display: "flex", alignItems: "center", justifyContent: "center", color: BLUE, flexShrink: 0, transition: "color 0.2s ease" }}>
          <ArrowRightIcon size={30} color="currentColor" />
        </div>
      </div>
    </Link>
  );

  return (
    <div style={{ position: "relative" }} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", backgroundColor: open ? buttonHoverColor : buttonColor, backdropFilter: "blur(20px)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.18)", transition: "background-color 0.25s ease", cursor: "pointer", position: "relative", zIndex: 2 }}>
        <span style={{ color: open ? labelTextHoverColor : labelTextColor, fontSize: "13px", fontWeight: 600, letterSpacing: "0.02em", fontFamily: FONT_FAMILY, whiteSpace: "nowrap" }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "20px", height: "20px", backgroundColor: open ? iconButtonHoverColor : iconButtonColor, borderRadius: "6px" }}>
          {iconComponent ? <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><StriperIcon size={13} color={strokeColor} /></div> : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ display: "block" }}>
              <line ref={linesTopRef} x1="4" y1="7" x2="20" y2="7" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
              <line ref={linesBottomRef} x1="4" y1="17" x2="20" y2="17" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
      {open && (
        <div ref={panelRef} onMouseEnter={handleEnter} onMouseLeave={handleLeave} style={{ position: "absolute", top: "calc(100% + 10px)", left: "0px", width: `${bigPanelWidth}px`, minHeight: `${bigPanelHeight}px`, backgroundColor: panelColor, backdropFilter: "blur(24px)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.2)", zIndex: 1, fontFamily: FONT_FAMILY, color: titleTextColor, padding: "22px 26px", display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
            {isResources ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><DocsIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Docs</span></div>
                  <p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Complete documentation of product guides, API, and Menuru tutorials.</p>
                </div>
                <PanelItem icon={<DocsIcon size={22} color={WHITE} />} title="Documentation" description="Product guides, API references, and tutorials" linkHref="/docs" />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "12px", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><BrandIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Brand</span></div>
                  <p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Visual assets, logos, and Menuru brand identity guidelines.</p>
                </div>
                <PanelItem icon={<BrandIcon size={22} color={WHITE} />} title="Brand Assets" description="Logos, visual identity, and brand guidelines" linkHref="/brand" />
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                  {iconComponent ? iconComponent : iconType === "trust" ? <TrustIcon size={26} color={titleTextColor} /> : iconType === "career" ? <CareerIcon size={26} color={titleTextColor} /> : <ResourcesIcon size={26} color={titleTextColor} />}
                  <span style={{ fontSize: "20px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>{panelTitle}</span>
                </div>
                <p style={{ fontSize: "13px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px", marginBottom: "12px" }}>{panelDescription}</p>
                <PanelItem 
                  icon={iconComponent ? iconComponent : iconType === "trust" ? <TrustIcon size={22} color={WHITE} /> : iconType === "career" ? <CareerIcon size={22} color={WHITE} /> : <ResourcesIcon size={22} color={WHITE} />} 
                  title={panelRightTitle} 
                  description={panelRightDescription} 
                  linkHref={iconType === "trust" ? "/trust" : iconType === "career" ? "/careers" : "/resources"}
                />
              </>
            )}
          </div>
          <div style={{ flex: "0 0 380px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ backgroundColor: panelBoxColor, border: `1px solid ${panelBoxBorder}`, borderRadius: "12px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <img src={panelImage} alt={panelTitle} style={{ width: "100%", height: "170px", objectFit: "contain", display: "block", borderRadius: "10px" }} />
              <span style={{ fontSize: "15px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>{panelRightTitle}</span>
              <p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY }}>{panelRightDescription}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LeftNavbar = ({ shifted }: { shifted: boolean }) => {
  return (
    <div style={{ position: "fixed", top: "64px", left: shifted ? "340px" : "60px", zIndex: 9000, display: "flex", alignItems: "center", gap: "8px", fontFamily: FONT_FAMILY, transition: "left 0.6s cubic-bezier(0.65, 0, 0.35, 1)", willChange: "left" }}>
      <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px", marginRight: "16px" }}>
        <img src="/images/gfssa.jpg" alt="Menuru" style={{ height: "60px", width: "auto", maxWidth: "none", objectFit: "contain", display: "block", flexShrink: 0, mixBlendMode: "multiply" }} />
        <span style={{ color: BLUE, fontSize: "60px", fontWeight: 700, letterSpacing: "-0.03em", fontFamily: FONT_FAMILY, lineHeight: 1, whiteSpace: "nowrap" }}>Menuru</span>
      </Link>
      <NavbarButton label="Teams" panelTitle="Trust" panelDescription="Your security and privacy are our top priorities with end-to-end encryption." panelImage="/images/p0l.jpg" panelRightTitle="Why Trust Us" panelRightDescription="Our systems are monitored 24/7 to protect your data." iconType="trust" bigPanelWidth={850} bigPanelHeight={260} />
      <NavbarButton label="Individual" panelTitle="Careers" panelDescription="Join our team and build a meaningful career in a supportive environment." panelImage="/images/xxz.jpg" panelRightTitle="Life at Menuru" panelRightDescription="A collaborative, flexible work culture with plenty of opportunities to grow together." iconType="career" bigPanelWidth={850} bigPanelHeight={260} />
      <NavbarButton 
        label="Resources" 
        panelTitle="Docs & Brand" 
        panelDescription="Access complete documentation and Menuru brand assets in one place." 
        panelImage="/images/p0l.jpg" 
        panelRightTitle="Docs & Brand" 
        panelRightDescription="Guides, visual assets, and official Menuru brand references." 
        iconType="resources" 
        iconComponent={<ResourcesIcon size={22} color="#ffffff" />} 
        bigPanelWidth={850} 
        bigPanelHeight={340} 
        buttonColor={BLUE} 
        buttonHoverColor={BLUE} 
        panelColor={BLUE} 
        iconButtonColor="#000000" 
        iconButtonHoverColor="#000000" 
        panelBoxColor="rgba(255,255,255,0.12)" 
        panelBoxBorder="rgba(255,255,255,0.25)" 
        labelTextColor="#ffffff" 
        labelTextHoverColor="#ffffff" 
        titleTextColor="#ffffff" 
        descriptionTextColor="rgba(255,255,255,0.92)" 
        isResources={true} 
      />
    </div>
  );
};

// ===== RIGHT NAVBAR =====
const RightNavbar = ({ user, auth, db, onOpenDashboard, onOpenSystemMessages }: { user: any; auth: any; db: any; onOpenDashboard: () => void; onOpenSystemMessages: () => void; }) => {
  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";
  const photoURL = user?.photoURL || "";
  const userIsAdmin = user?.email === ADMIN_EMAIL;
  const [isAnonymous, setIsAnonymous] = useState(false);
  useEffect(() => {
    if (!user || !db) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => { if (snap.exists()) setIsAnonymous(snap.data().isAnonymous === true); }).catch(() => {});
  }, [user, db]);
  const displayNameAnon = isAnonymous ? "Anonim" : displayName;
  const handleLogout = async () => {
    if (!auth) return;
    try { if (db && user) await updateDoc(doc(db, "users", user.uid), { online: false, lastSeen: serverTimestamp() }); await signOut(auth); }
    catch (e) { console.error(e); }
  };
  if (!user) {
    return (
      <div style={{ position: "fixed", top: "64px", right: "24px", zIndex: 9000, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px", fontFamily: FONT_FAMILY }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button onClick={onOpenSystemMessages} title="System Messages" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "16px 20px", backgroundColor: BLUE, color: WHITE, borderRadius: "14px", border: `2px solid ${BLUE}`, fontFamily: FONT_FAMILY, cursor: "pointer", position: "relative", height: "100px", width: "100px" }}>
            <SystemMessageIcon size={40} color={WHITE} />
            <span style={{ position: "absolute", top: "14px", right: "14px", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: RED, border: `2px solid ${BLUE}`, animation: "statusPulse 1.4s ease-in-out infinite" }} />
          </button>
          <RotatingSignUpButton />
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "fixed", top: "64px", right: "24px", zIndex: 9000, fontFamily: FONT_FAMILY, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <button onClick={onOpenSystemMessages} title="System Messages" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "12px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, cursor: "pointer", position: "relative" }}>
          <SystemMessageIcon size={22} color={WHITE} />
          <span style={{ position: "absolute", top: "8px", right: "8px", width: "10px", height: "10px", borderRadius: "50%", backgroundColor: RED, border: `2px solid ${BLUE}`, animation: "statusPulse 1.4s ease-in-out infinite" }} />
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", backgroundColor: BLUE, borderRadius: "10px", border: `1px solid ${BLUE}` }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "8px", overflow: "hidden", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {photoURL && !isAnonymous ? <img src={photoURL} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} referrerPolicy="no-referrer" /> : <span style={{ fontSize: "16px", fontWeight: 800, color: BLUE }}>{displayNameAnon.charAt(0).toUpperCase()}</span>}
          </div>
          <span style={{ color: WHITE, fontSize: "14px", fontWeight: 700, letterSpacing: "0.02em", fontFamily: FONT_FAMILY, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "6px" }}>{displayNameAnon}{userIsAdmin && <VerifiedBadgeWhite size={18} />}</span>
        </div>
        <button onClick={onOpenDashboard} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>Dashboard<NorthEastArrow size={16} color={WHITE} /></button>
        <button onClick={handleLogout} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>Logout<LogoutIcon size={16} color={WHITE} /></button>
      </div>
    </div>
  );
};

// ===== FOOTER =====
const FooterSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const footerLinks = [
    { title: "Get in Touch", links: ["Contact Us", "Instagram", "Live Chat"] },
    { title: "Product", links: ["Shop", "Note", "Calendar", "Blog", "Donation", "Community", "Live Chat Agent", "Stories"] },
    { title: "Attention", links: ["Privacy Policy", "Terms & Conditions", "About Us", "Terms of Use", "Cookies Policy", "Help Center"] },
  ];
  useEffect(() => {
    if (typeof window === "undefined" || !titleRef.current || !containerRef.current) return;
    const title = titleRef.current;
    let split: any = null;
    let ctx: any = null;
    const setup = () => {
      split = new SplitText(title, { type: "chars", charsClass: "footer-menuru-char" });
      ctx = gsap.context(() => {
        gsap.set(split.chars, { yPercent: 120, opacity: 0, rotationX: -90, transformOrigin: "50% 100%", force3D: true });
        gsap.to(split.chars, { yPercent: 0, opacity: 1, rotationX: 0, duration: 1, stagger: 0.08, ease: "back.out(1.7)", scrollTrigger: { trigger: containerRef.current, start: "top 90%", end: "top 40%", scrub: 1, toggleActions: "play none none reverse", invalidateOnRefresh: true } });
      }, containerRef);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(setup, 50));
    else setTimeout(setup, 200);
    return () => { if (ctx) ctx.revert(); if (split && split.revert) split.revert(); };
  }, []);
  useEffect(() => {
    if (typeof window === "undefined" || !galleryRef.current) return;
    const items = galleryRef.current.querySelectorAll(".footer-gallery-item");
    if (items.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(items, { opacity: 0, y: 60, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.1, ease: "back.out(1.5)", scrollTrigger: { trigger: galleryRef.current, start: "top 95%", toggleActions: "play none none reverse" } });
    }, galleryRef);
    return () => ctx.revert();
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 600);
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 1500);
    return () => { window.removeEventListener("load", onLoad); clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return (
    <div ref={containerRef} style={{ width: "calc(100% - 40px)", margin: "100px auto 20px auto", backgroundColor: BLUE, borderRadius: "32px", padding: "60px 40px 40px 40px", position: "relative", overflow: "hidden", boxSizing: "border-box", color: WHITE }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", maxWidth: "1400px", margin: "0 auto", gap: "40px", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
        {footerLinks.map((section, idx) => (
          <div key={idx} style={{ flex: "1", minWidth: "200px" }}>
            <h3 style={{ fontFamily: FONT_FAMILY, fontSize: "28px", fontWeight: 700, color: WHITE, margin: 0, marginBottom: "16px", letterSpacing: "-0.01em" }}>{section.title}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {section.links.map((link, linkIdx) => {
                let linkHref = "#";
                let isAttention = false;
                let isStories = false;
                if (link === "Contact Us") linkHref = "/contact";
                else if (link === "Live Chat") linkHref = "/live-chat";
                else if (link === "Live Chat Agent") linkHref = "/live-chat-agent";
                else if (link === "Help Center") linkHref = "/pusat-bantuan";
                else if (link === "About Us") { linkHref = "/profile"; isAttention = true; }
                else if (link === "Privacy Policy") { linkHref = "/privacy-policy"; isAttention = true; }
                else if (link === "Terms & Conditions") { linkHref = "/terms-of-services"; isAttention = true; }
                else if (link === "Terms of Use") { linkHref = "/notfounds"; isAttention = true; }
                else if (link === "Cookies Policy") { linkHref = "/notfounds"; isAttention = true; }
                else if (link === "Stories") { linkHref = "/notfounds"; isStories = true; }
                else if (link === "Shop") linkHref = "/notfounds";
                else if (link === "Note") linkHref = "/notes";
                else if (link === "Calendar") linkHref = "/notfounds";
                else if (link === "Blog") linkHref = "/notfounds";
                else if (link === "Donation") linkHref = "/notfounds";
                else if (link === "Community") linkHref = "/notfounds";
                else if (link === "Instagram") linkHref = "https://instagram.com/menuru";
                return (
                  <div key={linkIdx} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <Link href={linkHref} style={{ textDecoration: "none" }}><span style={{ fontFamily: FONT_FAMILY, fontSize: "20px", fontWeight: 500, color: WHITE, letterSpacing: "-0.01em", cursor: "pointer" }}>{link}</span></Link>
                    {isAttention && <span style={{ backgroundColor: WHITE, border: `1.5px solid ${WHITE}`, color: BLUE, padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: 800, fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase", display: "inline-block" }}>Updated</span>}
                    {isStories && <span style={{ backgroundColor: WHITE, border: `1.5px solid ${WHITE}`, color: BLUE, padding: "2px 8px", borderRadius: "4px", fontSize: "10px", fontWeight: 800, fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase", display: "inline-block" }}>New</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div style={{ flex: "0 0 auto", minWidth: "200px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: RED, borderRadius: "12px", pointerEvents: "auto" }}>
            <WindowsIcon size={24} color={WHITE} />
            <span style={{ fontFamily: FONT_FAMILY, fontSize: "18px", fontWeight: 700, color: WHITE, letterSpacing: "-0.01em", lineHeight: 1.2, whiteSpace: "nowrap" }}>Download for Windows</span>
          </a>
          <div style={{ backgroundColor: WHITE, borderRadius: "16px", padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "20px", width: "100%", boxSizing: "border-box" }}>
            <span style={{ fontSize: "50px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", lineHeight: 1, textAlign: "right" }}>
              Achievements in<br />2024 — 2026
            </span>
            <ArrowRightIcon size={50} color={BLUE} />
          </div>
        </div>
      </div>
      <div style={{ maxWidth: "1400px", margin: "40px auto 0 auto", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.2)", position: "relative", zIndex: 1 }}>
        <p style={{ fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 400, color: WHITE, margin: 0, textAlign: "center", letterSpacing: "0.01em", opacity: 0.8 }}>Terms and conditions apply. By using this website, you agree to our Terms of Use and Privacy Policy.</p>
      </div>
      <div style={{ marginTop: "40px", marginBottom: "24px", position: "relative", zIndex: 1 }}>
        <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "12px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: WHITE, borderRadius: "14px", pointerEvents: "auto" }}>
          <MicrosoftStoreIcon size={36} />
          <span style={{ fontFamily: FONT_FAMILY, fontSize: "24px", fontWeight: 700, color: BLUE, letterSpacing: "-0.02em", lineHeight: 1.2 }}>Unduh Menuru</span>
        </a>
      </div>
      <div ref={galleryRef} className="footer-gallery-row" style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "12px", alignItems: "end", marginBottom: "20px", width: "100%", pointerEvents: "none" }}>
        {FOOTER_GALLERY_IMAGES.map((src, i) => (
          <div key={i} className="footer-gallery-item" style={{ width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", height: "clamp(180px, 22vw, 360px)", overflow: "visible" }}>
            <img src={src} alt={`footer-gallery-${i + 1}`} className="footer-gallery-img" style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom center", display: "block", mixBlendMode: "screen", userSelect: "none", pointerEvents: "none", filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.28))" }} draggable={false} />
          </div>
        ))}
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>
        <span ref={titleRef} style={{ fontFamily: FONT_FAMILY, fontSize: "600px", fontWeight: 400, color: WHITE, letterSpacing: "-0.05em", lineHeight: "0.85", display: "block", textAlign: "left", whiteSpace: "nowrap", margin: 0, padding: 0, overflow: "visible", pointerEvents: "none" }}>Menuru</span>
        <div style={{ width: "100%", display: "flex", justifyContent: "flex-start", marginTop: "10px" }}>
          <span style={{ fontFamily: FONT_FAMILY, fontSize: "16px", fontWeight: 400, color: WHITE, letterSpacing: "0.01em", opacity: 0.85 }}>2024 - 2026 Menuru. All rights reserved.</span>
        </div>
      </div>
    </div>
  );
};

// ===== MAIN PAGE =====
export default function AchievementsPage(): React.JSX.Element {
  const [showMain, setShowMain] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [navbarShifted, setNavbarShifted] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [showSystemMessages, setShowSystemMessages] = useState(false);
  const preloaderRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const mainPageRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const heroSubtitleRef = useRef<HTMLDivElement>(null);
  const trophyRef = useRef<HTMLDivElement>(null);
  const statCardsRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => setIsMounted(true), []);
  useEffect(() => {
    if (!auth || !isMounted) return;
    const unsub = onAuthStateChanged(auth, async (cu: any) => {
      setUser(cu); setLoading(false);
      if (cu) { setIsAdmin(cu.email === ADMIN_EMAIL); try { await updateDoc(doc(db, "users", cu.uid), { online: true, lastSeen: serverTimestamp(), email: cu.email || "", displayName: cu.displayName || cu.email?.split("@")[0] || "User", photoURL: cu.photoURL || "" }); } catch (e) { console.error(e); } }
    });
    return () => unsub();
  }, [isMounted]);

  // ===== PRELOADER ANIMATION =====
  useEffect(() => {
    if (!isMounted || loading) return;
    let killed = false;
    const pre = preloaderRef.current, tx = textRef.current, ct = counterRef.current, mn = mainPageRef.current;
    if (!pre || !tx || !ct || !mn) return;
    setShowMain(true);
    gsap.set(tx, { y: 100, opacity: 0 });
    gsap.set(ct, { opacity: 1, scale: 1, y: 0, xPercent: 0 });
    gsap.set(pre, { opacity: 1, scale: 1, xPercent: 0, display: "block" });
    gsap.set(mn, { xPercent: 100, opacity: 1, display: "flex" });
    const co = { value: 1 }; ct.textContent = "01";
    const tl = gsap.timeline();
    tl.to(tx, { y: 0, opacity: 1, duration: 1.0, ease: "back.out(1.7)" }).to(tx, { duration: 0.8 }).to(tx, { opacity: 0, y: -20, scale: 0.9, duration: 0.5, ease: "power2.out", onComplete: () => { if (tx) tx.textContent = "Note"; } }).to(tx, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.7)" }).to(tx, { duration: 1.2 });
    tl.to(co, { value: 100, duration: 6.5, ease: "power2.inOut", onUpdate: () => { if (ct) ct.textContent = String(Math.round(co.value)).padStart(2, "0"); } }, 0);
    tl.to(tx, { scale: 0.3, opacity: 0, duration: 0.8, ease: "power2.in" }).to(ct, { scale: 0.6, opacity: 0, duration: 0.8, ease: "power2.in" }, "-=0.8").to(pre, { xPercent: -100, duration: 1.2, ease: "power3.inOut", onComplete: () => { if (pre) pre.style.display = "none"; } }, "-=0.2").to(mn, { xPercent: 0, duration: 1.2, ease: "power3.inOut", onComplete: () => { if (killed) return; gsap.set(mn, { clearProps: "transform,willChange" }); setTimeout(() => ScrollTrigger.refresh(), 300); } }, "<");
    return () => { killed = true; tl.kill(); };
  }, [isMounted, loading]);

  // ===== HERO ANIMATION =====
  useEffect(() => {
    if (!isMounted || !showMain) return;
    const ctx = gsap.context(() => {
      if (trophyRef.current) {
        gsap.fromTo(trophyRef.current, 
          { scale: 0, rotation: -180, opacity: 0 },
          { scale: 1, rotation: 0, opacity: 1, duration: 1.2, ease: "back.out(1.7)", delay: 0.3 }
        );
      }
      if (heroTitleRef.current) {
        const chars = heroTitleRef.current.querySelectorAll(".hero-char");
        gsap.fromTo(chars,
          { y: 100, opacity: 0, rotationX: -90 },
          { y: 0, opacity: 1, rotationX: 0, duration: 0.8, stagger: 0.04, ease: "back.out(1.7)", delay: 0.6 }
        );
      }
      if (heroSubtitleRef.current) {
        gsap.fromTo(heroSubtitleRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 1.2 }
        );
      }
      if (statCardsRef.current) {
        const cards = statCardsRef.current.querySelectorAll(".stat-card");
        gsap.fromTo(cards,
          { y: 60, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.1, ease: "back.out(1.4)", delay: 1.5 }
        );
      }
    });
    return () => ctx.revert();
  }, [isMounted, showMain]);

  if (!isMounted || loading) {
    return (
      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, fontFamily: FONT_FAMILY }}>
        <div style={{ display: "flex", alignItems: "center", gap: "40px", overflow: "hidden" }}>
          <span style={{ fontSize: "100px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em" }}>Menuru</span>
          <span style={{ fontSize: "50px", fontWeight: 600, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.02em", display: "inline-block" }}>Shop</span>
        </div>
      </div>
    );
  }

  // ===== HELPER: Split text into chars for animation =====
  const splitTextToChars = (text: string) => {
    return text.split("").map((char, i) => (
      <span 
        key={i} 
        className="hero-char"
        style={{ 
          display: "inline-block",
          willChange: "transform, opacity",
          transformOrigin: "50% 100%"
        }}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    ));
  };

  return (
    <>
      <Head>
        <title>Achievements 2024 - 2026 | Menuru Official</title>
        <meta name="description" content="Menuru Achievements from 2024 to 2026" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content={BLUE} />
        <link rel="icon" href="/images/ai.jpg" type="image/jpeg" />
      </Head>
      <div ref={wrapperRef} style={{ position: "relative", width: "100%", minHeight: "100vh", overflow: "hidden", backgroundColor: WHITE }}>
        {/* PRELOADER */}
        <div ref={preloaderRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: WHITE, zIndex: 9999, fontFamily: FONT_FAMILY, overflow: "hidden", willChange: "transform" }}>
          <span ref={counterRef} style={{ position: "absolute", top: "10px", right: "40px", fontSize: "400px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.04em", lineHeight: 0.9, display: "inline-block", userSelect: "none", pointerEvents: "none" }}>01</span>
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "40px", overflow: "hidden" }}>
              <span style={{ fontSize: "100px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em" }}>Menuru</span>
              <span ref={textRef} style={{ fontSize: "50px", fontWeight: 600, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.02em", display: "inline-block" }}>Shop</span>
            </div>
          </div>
        </div>

        {showDashboard && (
          <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "100%", maxWidth: "600px", backgroundColor: WHITE, zIndex: 9998, display: "flex", flexDirection: "column", fontFamily: FONT_FAMILY, color: BLUE, boxShadow: "-10px 0 40px rgba(0,0,0,0.2)", overflow: "hidden" }}>
            <div style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ fontSize: "28px", fontWeight: 800, margin: 0, color: BLUE }}>Dashboard</h2>
              <button onClick={() => setShowDashboard(false)} style={{ background: BLUE, border: "none", color: WHITE, borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <PlusIcon size={24} color={WHITE} />
              </button>
            </div>
            <div style={{ padding: "0 24px 24px 24px", flex: 1, overflowY: "auto" }}>
              <div style={{ backgroundColor: BLUE, borderRadius: "24px", padding: "24px", color: WHITE }}>
                <h3 style={{ fontSize: "22px", fontWeight: 800, margin: "0 0 8px 0" }}>Welcome to Dashboard</h3>
                <p style={{ fontSize: "14px", margin: 0, opacity: 0.9 }}>Manage your account settings here.</p>
              </div>
            </div>
          </div>
        )}

        {showSystemMessages && (
          <SystemMessagesPanel onClose={() => setShowSystemMessages(false)} />
        )}

        <div ref={mainPageRef} style={{ position: "relative", width: "100%", minHeight: "100vh", backgroundColor: WHITE, margin: 0, padding: 0, fontFamily: FONT_FAMILY, overflow: "visible", display: "flex", flexDirection: "column", willChange: "transform" }}>
          <TopBanner />
          <div style={{ position: "fixed", top: "44px", left: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
          <div style={{ position: "fixed", top: "44px", right: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
          <LeftNavbar shifted={navbarShifted} />
          <RightNavbar 
            user={user} 
            auth={auth} 
            db={db} 
            onOpenDashboard={() => setShowDashboard(true)}
            onOpenSystemMessages={() => setShowSystemMessages(true)}
          />
          <div style={{ marginTop: "44px" }}><div style={{ paddingTop: "120px" }} /></div>

          {/* ===== MAIN CONTENT: ACHIEVEMENTS HERO SECTION ===== */}
          <div style={{ position: "relative", zIndex: 1, flex: "1 0 auto", backgroundColor: WHITE }}>
            {/* HERO - BG BIRU TEKS PUTIH (DESIGN SAMA SEPERTI DI FOOTER) */}
            <div style={{
              width: "100%",
              backgroundColor: BLUE,
              padding: "120px 40px 100px 40px",
              position: "relative",
              overflow: "hidden",
              boxSizing: "border-box",
            }}>
              {/* DECORATIVE BACKGROUND ELEMENTS */}
              <div style={{ position: "absolute", top: "-100px", right: "-100px", width: "400px", height: "400px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: "-150px", left: "-150px", width: "500px", height: "500px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.03)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", top: "50%", right: "10%", width: "200px", height: "200px", borderRadius: "50%", backgroundColor: "rgba(227,251,150,0.08)", pointerEvents: "none" }} />

              <div style={{ maxWidth: "1600px", margin: "0 auto", position: "relative", zIndex: 2 }}>
                {/* TROPHY ICON */}
                <div ref={trophyRef} style={{ 
                  width: "120px", 
                  height: "120px", 
                  borderRadius: "30px", 
                  backgroundColor: "rgba(255,255,255,0.15)", 
                  border: "2px solid rgba(255,255,255,0.3)",
                  display: "flex", 
                  alignItems: "center", 
                  justifyContent: "center",
                  marginBottom: "40px"
                }}>
                  <TrophyIcon size={60} color={WHITE} />
                </div>

                {/* MAIN TITLE - DESIGN SAMA SEPERTI FOOTER "MENURU" */}
                <div ref={heroTitleRef} style={{ 
                  marginBottom: "24px",
                  maxWidth: "1200px"
                }}>
                  <div style={{ 
                    fontSize: "clamp(60px, 10vw, 140px)", 
                    fontWeight: 800, 
                    color: WHITE, 
                    fontFamily: FONT_FAMILY, 
                    letterSpacing: "-0.04em", 
                    lineHeight: 0.95,
                    margin: 0,
                  }}>
                    {splitTextToChars("Achievements")}
                  </div>
                  <div style={{ 
                    fontSize: "clamp(60px, 10vw, 140px)", 
                    fontWeight: 400, 
                    color: WHITE, 
                    fontFamily: FONT_FAMILY, 
                    letterSpacing: "-0.04em", 
                    lineHeight: 0.95,
                    margin: 0,
                    opacity: 0.95,
                  }}>
                    {splitTextToChars("2024 — 2026")}
                  </div>
                </div>

                {/* SUBTITLE */}
                <div ref={heroSubtitleRef} style={{ 
                  maxWidth: "700px",
                  marginBottom: "60px"
                }}>
                  <p style={{ 
                    fontSize: "20px", 
                    fontWeight: 400, 
                    color: "rgba(255,255,255,0.85)", 
                    fontFamily: FONT_FAMILY, 
                    lineHeight: 1.6,
                    margin: 0,
                    letterSpacing: "-0.01em"
                  }}>
                    A journey of growth, innovation, and excellence. Celebrating the milestones we've achieved together as a community over the past three years.
                  </p>
                </div>

                {/* STAT CARDS */}
                <div ref={statCardsRef} style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "20px",
                  maxWidth: "1200px"
                }}>
                  {[
                    { number: "3+", label: "Years of Excellence", sublabel: "2024 — 2026" },
                    { number: "100K+", label: "Active Users", sublabel: "Worldwide Community" },
                    { number: "50+", label: "Features Launched", sublabel: "Product Innovation" },
                    { number: "24/7", label: "Support Available", sublabel: "Always Here for You" },
                  ].map((stat, i) => (
                    <div key={i} className="stat-card" style={{
                      backgroundColor: "rgba(255,255,255,0.12)",
                      border: "1.5px solid rgba(255,255,255,0.25)",
                      borderRadius: "20px",
                      padding: "28px",
                      backdropFilter: "blur(10px)",
                      transition: "all 0.3s ease",
                      cursor: "pointer"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.2)";
                      e.currentTarget.style.transform = "translateY(-4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }}>
                      <div style={{ 
                        fontSize: "48px", 
                        fontWeight: 800, 
                        color: WHITE, 
                        fontFamily: FONT_FAMILY, 
                        letterSpacing: "-0.03em",
                        lineHeight: 1,
                        marginBottom: "8px"
                      }}>
                        {stat.number}
                      </div>
                      <div style={{ 
                        fontSize: "15px", 
                        fontWeight: 700, 
                        color: WHITE, 
                        fontFamily: FONT_FAMILY,
                        marginBottom: "4px"
                      }}>
                        {stat.label}
                      </div>
                      <div style={{ 
                        fontSize: "12px", 
                        color: "rgba(255,255,255,0.7)", 
                        fontFamily: FONT_FAMILY,
                        fontWeight: 500
                      }}>
                        {stat.sublabel}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TIMELINE SECTION */}
            <div ref={timelineRef} style={{
              width: "100%",
              padding: "100px 40px",
              backgroundColor: WHITE,
              boxSizing: "border-box"
            }}>
              <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
                <div style={{ marginBottom: "60px" }}>
                  <div style={{ 
                    fontSize: "13px", 
                    fontWeight: 800, 
                    color: BLUE, 
                    letterSpacing: "0.15em", 
                    textTransform: "uppercase",
                    marginBottom: "12px",
                    fontFamily: FONT_FAMILY
                  }}>
                    Our Journey
                  </div>
                  <h2 style={{ 
                    fontSize: "clamp(40px, 6vw, 80px)", 
                    fontWeight: 800, 
                    color: BLUE, 
                    fontFamily: FONT_FAMILY, 
                    letterSpacing: "-0.03em",
                    lineHeight: 1,
                    margin: 0
                  }}>
                    Milestones That<br />Define Us
                  </h2>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
                  {[
                    { year: "2024", title: "The Beginning", desc: "Menuru was founded with a vision to provide ease without cost. We launched our first product and welcomed our initial community of early adopters." },
                    { year: "2025", title: "Rapid Growth", desc: "Expanded our product line, reached 50,000+ users worldwide, and introduced groundbreaking features that redefined user experience in our industry." },
                    { year: "2026", title: "Excellence Achieved", desc: "Celebrating 100,000+ active users, multiple industry awards, and a thriving community that continues to grow and innovate together." },
                  ].map((item, i) => (
                    <div key={i} style={{
                      display: "flex",
                      gap: "40px",
                      alignItems: "flex-start",
                      padding: "40px",
                      backgroundColor: "#FAFBFF",
                      borderRadius: "24px",
                      border: `1.5px solid ${BLUE}15`,
                      transition: "all 0.3s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = BLUE;
                      const texts = e.currentTarget.querySelectorAll("[data-timeline-text]");
                      texts.forEach((t: any) => { t.style.color = WHITE; });
                      const year = e.currentTarget.querySelector("[data-year]") as HTMLElement;
                      if (year) year.style.color = LIME;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#FAFBFF";
                      const texts = e.currentTarget.querySelectorAll("[data-timeline-text]");
                      texts.forEach((t: any) => { t.style.color = BLUE; });
                      const year = e.currentTarget.querySelector("[data-year]") as HTMLElement;
                      if (year) year.style.color = BLUE;
                    }}>
                      <div data-year style={{
                        fontSize: "clamp(60px, 8vw, 120px)",
                        fontWeight: 800,
                        color: BLUE,
                        fontFamily: FONT_FAMILY,
                        letterSpacing: "-0.04em",
                        lineHeight: 1,
                        flexShrink: 0,
                        transition: "color 0.3s ease"
                      }}>
                        {item.year}
                      </div>
                      <div style={{ flex: 1, paddingTop: "10px" }}>
                        <h3 data-timeline-text style={{
                          fontSize: "28px",
                          fontWeight: 800,
                          color: BLUE,
                          fontFamily: FONT_FAMILY,
                          letterSpacing: "-0.02em",
                          margin: "0 0 12px 0",
                          transition: "color 0.3s ease"
                        }}>
                          {item.title}
                        </h3>
                        <p data-timeline-text style={{
                          fontSize: "16px",
                          color: BLUE,
                          fontFamily: FONT_FAMILY,
                          lineHeight: 1.6,
                          margin: 0,
                          opacity: 0.85,
                          transition: "color 0.3s ease"
                        }}>
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA SECTION */}
            <div style={{
              width: "100%",
              padding: "80px 40px",
              backgroundColor: BLUE,
              boxSizing: "border-box",
              textAlign: "center"
            }}>
              <div style={{ maxWidth: "900px", margin: "0 auto" }}>
                <h2 style={{
                  fontSize: "clamp(36px, 5vw, 64px)",
                  fontWeight: 800,
                  color: WHITE,
                  fontFamily: FONT_FAMILY,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                  margin: "0 0 20px 0"
                }}>
                  Join Our Journey<br />Into 2027
                </h2>
                <p style={{
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.85)",
                  fontFamily: FONT_FAMILY,
                  lineHeight: 1.6,
                  margin: "0 0 32px 0",
                  maxWidth: "600px",
                  marginLeft: "auto",
                  marginRight: "auto"
                }}>
                  The best is yet to come. Be part of our next chapter as we continue to innovate and grow together.
                </p>
                <Link href="/signup" style={{ textDecoration: "none" }}>
                  <button style={{
                    padding: "16px 40px",
                    backgroundColor: WHITE,
                    color: BLUE,
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "16px",
                    fontWeight: 800,
                    fontFamily: FONT_FAMILY,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    letterSpacing: "0.02em"
                  }}>
                    Get Started Free
                    <NorthEastArrow size={18} color={BLUE} />
                  </button>
                </Link>
              </div>
            </div>

            <FooterSection />
          </div>
        </div>
      </div>
      <style jsx global>{`
        html { overflow: auto !important; -ms-overflow-style: none !important; scrollbar-width: none !important; height: 100% !important; }
        html::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
        body { overflow: auto !important; -ms-overflow-style: none !important; scrollbar-width: none !important; margin: 0; padding: 0; background-color: #ffffff !important; min-height: 100% !important; height: auto !important; }
        body::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
        * { background-color: transparent; }
        .footer-menuru-char { display: inline-block; will-change: transform, opacity; color: #ffffff !important; transform-origin: 50% 100%; }
        .hero-char { display: inline-block; will-change: transform, opacity; }
        @keyframes statusPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.35); }
        }
        .footer-gallery-row { gap: 12px !important; }
        .footer-gallery-item img { mix-blend-mode: screen !important; }
        @media (max-width: 1024px) { .footer-gallery-row { gap: 10px !important; } .footer-gallery-item { height: clamp(140px, 24vw, 280px) !important; } }
        @media (max-width: 768px) { .footer-gallery-row { gap: 8px !important; grid-template-columns: repeat(4, 1fr) !important; } .footer-gallery-item { height: clamp(120px, 28vw, 200px) !important; } }
        @media (max-width: 480px) { .footer-gallery-row { gap: 6px !important; grid-template-columns: repeat(3, 1fr) !important; } .footer-gallery-item { height: clamp(100px, 30vw, 160px) !important; } }
      `}</style>
    </>
  );
}
