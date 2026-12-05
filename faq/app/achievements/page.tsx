'use client';
import React, { useState, useEffect, useRef } from "react";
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
  serverTimestamp,
  getDoc,
  limit,
} from "firebase/firestore";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Physics2DPlugin);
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
const TrophyIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M8 21H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M12 17V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 4H17V10C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10V4Z" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M17 6H19C20.1046 6 21 6.89543 21 8V9C21 10.6569 19.6569 12 18 12H17" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 6H5C3.89543 6 3 6.89543 3 8V9C3 10.6569 4.34315 12 6 12H7" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const CalendarIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 2V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M8 2V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const TagIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M20 12L12 20C11.6111 20.3889 10.9722 20.3889 10.5833 20L4 13.4167C3.61111 13.0278 3.61111 12.3889 4 12L12 4C12.3889 3.61111 13.0278 3.61111 13.4167 4L20 10.5833C20.3889 10.9722 20.3889 11.6111 20 12Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="8.5" cy="8.5" r="1.5" fill={color} />
  </svg>
);

// ===== VERIFIED BADGE =====
const VerifiedBadgeBlue = ({ size = 16 }: { size?: number }) => (
  <span style={{ position: "relative", display: "inline-block", marginLeft: "4px", verticalAlign: "middle" }}>
    <svg width={size} height={size} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" style={{ display: "inline-block", verticalAlign: "middle" }}>
      <path fill={BLUE} d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" />
    </svg>
  </span>
);

// ===== STABILO BADGE =====
const StabiloBadge = ({ label, bg, text, border, size = "sm" }: { label: string; bg: string; text: string; border: string; size?: "sm" | "md" }) => {
  const isSmall = size === "sm";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: isSmall ? "4px 10px" : "5px 12px", borderRadius: "4px", border: `1.5px solid ${border}`, backgroundColor: bg, color: text, fontSize: isSmall ? "10px" : "11px", fontWeight: 800, letterSpacing: "0.6px", textTransform: "uppercase", fontFamily: FONT_FAMILY, lineHeight: 1.3, whiteSpace: "nowrap" }}>{label}</span>
  );
};

const footerLinks = [
  { title: "Get in Touch", links: ["Contact Us", "Instagram", "Live Chat"] },
  { title: "Product", links: ["Shop", "Note", "Calendar", "Blog", "Donation", "Community", "Live Chat Agent", "Stories"] },
  { title: "Attention", links: ["Privacy Policy", "Terms & Conditions", "About Us", "Terms of Use", "Cookies Policy", "Help Center"] },
];

// ===== ACHIEVEMENTS DATA (2024 - 2026) =====
const ACHIEVEMENTS_DATA = [
  {
    id: "ach-2024-001",
    title: "Menuru Platform Official Launch",
    description: "The official launch of Menuru platform, introducing core features including live chat agent, user authentication system, and real-time messaging infrastructure. This marked the beginning of our journey to provide seamless communication solutions.",
    date: "January 15, 2024",
    category: "Product Launch",
    year: 2024,
    milestone: "v1.0 Release"
  },
  {
    id: "ach-2024-002",
    title: "End-to-End Encryption Implementation",
    description: "Successfully implemented AES-GCM encryption for all messages across the platform, ensuring user privacy and data security. This security milestone established Menuru as a trusted communication platform.",
    date: "March 22, 2024",
    category: "Security",
    year: 2024,
    milestone: "Security Certified"
  },
  {
    id: "ach-2024-003",
    title: "10,000 Active Users Milestone",
    description: "Reached 10,000 active registered users within the first year of operation, demonstrating strong market adoption and user trust in the Menuru platform ecosystem.",
    date: "June 10, 2024",
    category: "Community",
    year: 2024,
    milestone: "10K Users"
  },
  {
    id: "ach-2024-004",
    title: "Windows Desktop Application Release",
    description: "Launched the native Windows desktop application on Microsoft Store, expanding platform accessibility and providing users with a seamless desktop experience alongside the web version.",
    date: "August 5, 2024",
    category: "Product Launch",
    year: 2024,
    milestone: "Desktop App"
  },
  {
    id: "ach-2024-005",
    title: "Passkey WebAuthn Integration",
    description: "Integrated Passkey authentication using WebAuthn standard, enabling passwordless login with biometric verification including fingerprint, Face ID, and Windows Hello support.",
    date: "October 18, 2024",
    category: "Security",
    year: 2024,
    milestone: "Passwordless Auth"
  },
  {
    id: "ach-2025-001",
    title: "Google Authenticator 2FA Launch",
    description: "Introduced two-factor authentication using Google Authenticator with TOTP standard, providing an additional layer of security for user accounts with recovery codes backup system.",
    date: "February 3, 2025",
    category: "Security",
    year: 2025,
    milestone: "2FA Enabled"
  },
  {
    id: "ach-2025-002",
    title: "50,000 Users Community Growth",
    description: "The Menuru community grew to 50,000 registered users, establishing a strong user base across multiple regions. This growth validated our product-market fit and user experience design.",
    date: "May 20, 2025",
    category: "Community",
    year: 2025,
    milestone: "50K Users"
  },
  {
    id: "ach-2025-003",
    title: "Live Chat Agent System Deployment",
    description: "Deployed the advanced Live Chat Agent system with real-time typing indicators, message delivery status, reply functionality, and admin moderation tools for enhanced customer support.",
    date: "July 14, 2025",
    category: "Product Launch",
    year: 2025,
    milestone: "Agent System"
  },
  {
    id: "ach-2025-004",
    title: "Anti-Bot Security Framework",
    description: "Implemented comprehensive anti-bot security framework with keyword detection for gambling, phishing, malicious content, and suspicious links, protecting users from harmful activities.",
    date: "September 8, 2025",
    category: "Security",
    year: 2025,
    milestone: "Anti-Bot Active"
  },
  {
    id: "ach-2025-005",
    title: "Strategic Partnership Expansion",
    description: "Established strategic partnerships with leading technology providers and community organizations, expanding Menuru's ecosystem and creating new opportunities for user engagement.",
    date: "November 25, 2025",
    category: "Partnership",
    year: 2025,
    milestone: "Partnerships"
  },
  {
    id: "ach-2026-001",
    title: "100,000 Users Milestone Achievement",
    description: "Celebrated reaching 100,000 registered users, a significant milestone that reflects the trust and adoption of Menuru platform across diverse user demographics and regions.",
    date: "January 20, 2026",
    category: "Community",
    year: 2026,
    milestone: "100K Users"
  },
  {
    id: "ach-2026-002",
    title: "Chatbot Mode Single Page Interface",
    description: "Launched the innovative Chatbot Mode with single-page interface design, enabling users to chat without login as guests while maintaining full functionality and seamless user experience.",
    date: "March 12, 2026",
    category: "Product Launch",
    year: 2026,
    milestone: "Chatbot Mode"
  },
  {
    id: "ach-2026-003",
    title: "Modular Design System Implementation",
    description: "Implemented a comprehensive modular design system with consistent visual language, reusable components, and scalable architecture that powers all Menuru interfaces and future products.",
    date: "May 30, 2026",
    category: "Design",
    year: 2026,
    milestone: "Design System"
  },
  {
    id: "ach-2026-004",
    title: "Appeal Ticket System Launch",
    description: "Introduced the Appeal Ticket System allowing users to submit and track appeals for account issues, with real-time chat support between users and administrators for efficient resolution.",
    date: "July 22, 2026",
    category: "Product Launch",
    year: 2026,
    milestone: "Appeal System"
  },
  {
    id: "ach-2026-005",
    title: "Global Recognition Award",
    description: "Received global recognition for innovation in secure communication platforms, acknowledging Menuru's commitment to user privacy, security excellence, and exceptional user experience design.",
    date: "September 15, 2026",
    category: "Award",
    year: 2026,
    milestone: "Global Award"
  },
  {
    id: "ach-2026-006",
    title: "200,000 Users Community Milestone",
    description: "Achieved 200,000 registered users milestone, solidifying Menuru's position as a leading communication platform with strong community engagement and continuous growth trajectory.",
    date: "November 8, 2026",
    category: "Community",
    year: 2026,
    milestone: "200K Users"
  },
  {
    id: "ach-2026-007",
    title: "Year-End Innovation Summit",
    description: "Hosted the Year-End Innovation Summit showcasing Menuru's technological achievements, future roadmap, and commitment to providing ease without cost in all products for the global community.",
    date: "December 5, 2026",
    category: "Event",
    year: 2026,
    milestone: "Innovation Summit"
  }
];

// ===== TOP BANNER =====
const TopBanner = () => {
  const [showPanel, setShowPanel] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClickFarid = (e: React.MouseEvent) => {
    e.preventDefault();
    if (showPanel) { setShowPanel(false); return; }
    if (btnRef.current) setAnchorRect(btnRef.current.getBoundingClientRect());
    setShowPanel(true);
  };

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
    </>
  );
};

// ===== FOOTER =====
const FooterSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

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
        <div style={{ flex: "0 0 auto", minWidth: "200px" }}>
          <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: RED, borderRadius: "12px", boxShadow: "0 6px 24px rgba(220,38,38,0.35)", pointerEvents: "auto" }}>
            <WindowsIcon size={24} color={WHITE} />
            <span style={{ fontFamily: FONT_FAMILY, fontSize: "18px", fontWeight: 700, color: WHITE, letterSpacing: "-0.01em", lineHeight: 1.2, whiteSpace: "nowrap" }}>Download for Windows</span>
          </a>
        </div>
      </div>
      <div style={{ maxWidth: "1400px", margin: "40px auto 0 auto", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.2)", position: "relative", zIndex: 1 }}>
        <p style={{ fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 400, color: WHITE, margin: 0, textAlign: "center", letterSpacing: "0.01em", opacity: 0.8 }}>Terms and conditions apply. By using this website, you agree to our Terms of Use and Privacy Policy.</p>
      </div>
      <div style={{ marginTop: "40px", marginBottom: "24px", position: "relative", zIndex: 1 }}>
        <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "12px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: WHITE, borderRadius: "14px", boxShadow: "0 6px 24px rgba(0,0,0,0.12)", pointerEvents: "auto" }}>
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
  return (
    <div style={{ position: "relative" }} onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", backgroundColor: open ? buttonHoverColor : buttonColor, backdropFilter: "blur(20px)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.18)", boxShadow: open ? "0 8px 24px rgba(0,0,0,0.35)" : `0 8px 24px ${buttonColor}55`, transition: "background-color 0.25s ease", cursor: "pointer", position: "relative", zIndex: 2 }}>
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
        <div ref={panelRef} onMouseEnter={handleEnter} onMouseLeave={handleLeave} style={{ position: "absolute", top: "calc(100% + 10px)", left: "0px", width: `${bigPanelWidth}px`, minHeight: `${bigPanelHeight}px`, backgroundColor: panelColor, backdropFilter: "blur(24px)", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.2)", boxShadow: `0 8px 32px ${panelColor}55`, zIndex: 1, fontFamily: FONT_FAMILY, color: titleTextColor, padding: "22px 26px", display: "flex", gap: "20px", alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
            {isResources ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><DocsIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Docs</span></div>
                  <p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Complete documentation of product guides, API, and Menuru tutorials.</p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><BrandIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Brand</span></div>
                  <p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Visual assets, logos, and Menuru brand identity guidelines.</p>
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {iconComponent ? iconComponent : iconType === "trust" ? <TrustIcon size={26} color={titleTextColor} /> : iconType === "career" ? <CareerIcon size={26} color={titleTextColor} /> : <ResourcesIcon size={26} color={titleTextColor} />}
                  <span style={{ fontSize: "20px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>{panelTitle}</span>
                </div>
                <p style={{ fontSize: "13px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>{panelDescription}</p>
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
      <NavbarButton label="Resources" panelTitle="Docs & Brand" panelDescription="Access complete documentation and Menuru brand assets in one place." panelImage="/images/p0l.jpg" panelRightTitle="Docs & Brand" panelRightDescription="Guides, visual assets, and official Menuru brand references." iconType="resources" iconComponent={<StriperIcon size={22} color="#ffffff" />} bigPanelWidth={850} bigPanelHeight={340} buttonColor={BLUE} buttonHoverColor={BLUE} panelColor="#000000" iconButtonColor="#000000" iconButtonHoverColor="#000000" panelBoxColor="rgba(255,255,255,0.12)" panelBoxBorder="rgba(255,255,255,0.25)" labelTextColor="#ffffff" labelTextHoverColor="#ffffff" titleTextColor="#ffffff" descriptionTextColor="rgba(255,255,255,0.92)" isResources={true} />
    </div>
  );
};

// ===== RIGHT NAVBAR =====
const RightNavbar = ({ user, auth, db }: { user: any; auth: any; db: any }) => {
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
        <Link href="/signin" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "10px", padding: "10px 18px 10px 16px", backgroundColor: BLUE, borderRadius: "10px", border: `1px solid ${BLUE}`, boxShadow: "0 8px 24px rgba(13,60,252,0.35)", cursor: "pointer" }}>
          <PeopleIcon size={20} color="#ffffff" />
          <span style={{ color: "#ffffff", fontSize: "14px", fontWeight: 700, letterSpacing: "0.02em", fontFamily: FONT_FAMILY, whiteSpace: "nowrap" }}>Sign In</span>
        </Link>
      </div>
    );
  }
  return (
    <div style={{ position: "fixed", top: "64px", right: "24px", zIndex: 9000, fontFamily: FONT_FAMILY, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", backgroundColor: BLUE, borderRadius: "10px", border: `1px solid ${BLUE}`, boxShadow: "0 8px 24px rgba(13,60,252,0.35)" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "8px", overflow: "hidden", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {photoURL && !isAnonymous ? <img src={photoURL} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} referrerPolicy="no-referrer" /> : <span style={{ fontSize: "16px", fontWeight: 800, color: BLUE }}>{displayNameAnon.charAt(0).toUpperCase()}</span>}
          </div>
          <span style={{ color: WHITE, fontSize: "14px", fontWeight: 700, letterSpacing: "0.02em", fontFamily: FONT_FAMILY, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "6px" }}>{displayNameAnon}{userIsAdmin && <VerifiedBadgeBlue size={18} />}</span>
        </div>
        <button onClick={handleLogout} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, boxShadow: "0 8px 24px rgba(13,60,252,0.35)", fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>Logout<LogoutIcon size={16} color={WHITE} /></button>
      </div>
    </div>
  );
};

// ===== ACHIEVEMENT CARD COMPONENT =====
const AchievementCard = ({ achievement, index }: { achievement: typeof ACHIEVEMENTS_DATA[0]; index: number }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(cardRef.current, 
        { opacity: 0, y: 60, scale: 0.95 },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          duration: 0.8, 
          delay: index * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 90%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }, cardRef);
    return () => ctx.revert();
  }, [index]);

  return (
    <div 
      ref={cardRef}
      style={{ 
        backgroundColor: BLUE, 
        borderRadius: "24px", 
        padding: "36px", 
        color: WHITE,
        boxShadow: "0 12px 40px rgba(13,60,252,0.25)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-8px)";
        e.currentTarget.style.boxShadow = "0 20px 50px rgba(13,60,252,0.35)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 12px 40px rgba(13,60,252,0.25)";
      }}
    >
      {/* Background decorative element */}
      <div style={{
        position: "absolute",
        top: "-40px",
        right: "-40px",
        width: "200px",
        height: "200px",
        borderRadius: "50%",
        backgroundColor: "rgba(255,255,255,0.05)",
        pointerEvents: "none"
      }} />
      
      {/* Header: Year + Category Badge */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start", 
        marginBottom: "20px",
        position: "relative",
        zIndex: 1
      }}>
        <div style={{
          fontSize: "14px",
          fontWeight: 800,
          color: "rgba(255,255,255,0.7)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          fontFamily: FONT_FAMILY
        }}>
          {achievement.year}
        </div>
        <StabiloBadge 
          label={achievement.category} 
          bg={WHITE} 
          text={BLUE} 
          border={WHITE} 
          size="sm" 
        />
      </div>

      {/* Title */}
      <h3 style={{ 
        fontSize: "28px", 
        fontWeight: 800, 
        color: WHITE, 
        margin: "0 0 16px 0", 
        letterSpacing: "-0.02em",
        lineHeight: 1.2,
        fontFamily: FONT_FAMILY,
        position: "relative",
        zIndex: 1
      }}>
        {achievement.title}
      </h3>

      {/* Description */}
      <p style={{ 
        fontSize: "15px", 
        color: "rgba(255,255,255,0.9)", 
        margin: "0 0 24px 0", 
        lineHeight: 1.7,
        fontFamily: FONT_FAMILY,
        fontWeight: 400,
        position: "relative",
        zIndex: 1
      }}>
        {achievement.description}
      </p>

      {/* Footer: Date + Milestone */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        paddingTop: "20px",
        borderTop: "1px solid rgba(255,255,255,0.2)",
        position: "relative",
        zIndex: 1,
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <CalendarIcon size={16} color={WHITE} />
          <span style={{ 
            fontSize: "13px", 
            color: WHITE, 
            fontWeight: 600,
            fontFamily: FONT_FAMILY
          }}>
            {achievement.date}
          </span>
        </div>
        <div style={{
          fontSize: "12px",
          fontWeight: 800,
          color: LIME,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: FONT_FAMILY,
          padding: "6px 12px",
          backgroundColor: "rgba(227,251,150,0.15)",
          borderRadius: "6px",
          border: `1px solid ${LIME}`
        }}>
          {achievement.milestone}
        </div>
      </div>
    </div>
  );
};

// ===== YEAR SECTION HEADER =====
const YearSectionHeader = ({ year, count }: { year: number; count: number }) => {
  const headerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!headerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, x: -40 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }, headerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={headerRef} style={{
      display: "flex",
      alignItems: "center",
      gap: "20px",
      marginBottom: "32px",
      marginTop: "60px"
    }}>
      <div style={{
        fontSize: "80px",
        fontWeight: 800,
        color: BLUE,
        fontFamily: FONT_FAMILY,
        letterSpacing: "-0.04em",
        lineHeight: 1
      }}>
        {year}
      </div>
      <div style={{
        flex: 1,
        height: "2px",
        backgroundColor: BLUE,
        opacity: 0.3
      }} />
      <div style={{
        fontSize: "14px",
        fontWeight: 700,
        color: BLUE,
        fontFamily: FONT_FAMILY,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        opacity: 0.7
      }}>
        {count} {count === 1 ? "Achievement" : "Achievements"}
      </div>
    </div>
  );
};

// ===== ACHIEVEMENTS PAGE CONTENT =====
const AchievementsContent = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(heroRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1, ease: "power2.out" }
      );
      if (titleRef.current) {
        gsap.fromTo(titleRef.current,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, delay: 0.2, ease: "power3.out" }
        );
      }
      if (subtitleRef.current) {
        gsap.fromTo(subtitleRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, delay: 0.4, ease: "power3.out" }
        );
      }
      if (statsRef.current) {
        gsap.fromTo(statsRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, delay: 0.6, ease: "power3.out" }
        );
      }
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Group achievements by year
  const achievementsByYear = ACHIEVEMENTS_DATA.reduce((acc, ach) => {
    if (!acc[ach.year]) acc[ach.year] = [];
    acc[ach.year].push(ach);
    return acc;
  }, {} as Record<number, typeof ACHIEVEMENTS_DATA>);

  const totalAchievements = ACHIEVEMENTS_DATA.length;
  const years = Object.keys(achievementsByYear).map(Number).sort((a, b) => a - b);

  return (
    <div style={{ 
      minHeight: "100vh", 
      backgroundColor: WHITE,
      paddingTop: "160px",
      fontFamily: FONT_FAMILY
    }}>
      <div style={{ 
        maxWidth: "1400px", 
        margin: "0 auto", 
        padding: "0 40px" 
      }}>
        {/* HERO SECTION */}
        <div ref={heroRef} style={{ 
          marginBottom: "80px",
          position: "relative"
        }}>
          {/* Back to home link */}
          <Link href="/" style={{ 
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: BLUE,
            fontSize: "14px",
            fontWeight: 700,
            fontFamily: FONT_FAMILY,
            marginBottom: "32px",
            opacity: 0.8,
            transition: "opacity 0.2s ease"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.8"; }}
          >
            <ChevronLeftIcon size={16} color={BLUE} />
            Back to Home
          </Link>

          {/* Title */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            marginBottom: "24px"
          }}>
            <div style={{
              width: "80px",
              height: "80px",
              borderRadius: "20px",
              backgroundColor: BLUE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 12px 32px rgba(13,60,252,0.3)"
            }}>
              <TrophyIcon size={40} color={WHITE} />
            </div>
            <div>
              <div style={{
                fontSize: "14px",
                fontWeight: 800,
                color: BLUE,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                marginBottom: "8px",
                opacity: 0.7
              }}>
                Our Journey
              </div>
              <h1 ref={titleRef} style={{ 
                fontSize: "80px", 
                fontWeight: 800, 
                color: BLUE, 
                margin: 0, 
                letterSpacing: "-0.04em",
                lineHeight: 1,
                fontFamily: FONT_FAMILY
              }}>
                Achievements
              </h1>
            </div>
          </div>

          {/* Subtitle */}
          <p ref={subtitleRef} style={{ 
            fontSize: "24px", 
            fontWeight: 400, 
            color: BLACK, 
            margin: "0 0 48px 0", 
            letterSpacing: "-0.02em",
            lineHeight: 1.4,
            fontFamily: FONT_FAMILY,
            maxWidth: "800px",
            opacity: 0.85
          }}>
            A timeline of milestones, innovations, and growth from 2024 to 2026 that shaped Menuru into what it is today.
          </p>

          {/* Stats Section */}
          <div ref={statsRef} style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginBottom: "60px"
          }}>
            <div style={{
              backgroundColor: BLUE,
              borderRadius: "20px",
              padding: "28px",
              color: WHITE,
              boxShadow: "0 8px 24px rgba(13,60,252,0.25)"
            }}>
              <div style={{
                fontSize: "48px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                marginBottom: "8px"
              }}>
                {totalAchievements}
              </div>
              <div style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                opacity: 0.85
              }}>
                Total Milestones
              </div>
            </div>
            <div style={{
              backgroundColor: BLUE,
              borderRadius: "20px",
              padding: "28px",
              color: WHITE,
              boxShadow: "0 8px 24px rgba(13,60,252,0.25)"
            }}>
              <div style={{
                fontSize: "48px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                marginBottom: "8px"
              }}>
                {years.length}
              </div>
              <div style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                opacity: 0.85
              }}>
                Years of Growth
              </div>
            </div>
            <div style={{
              backgroundColor: BLUE,
              borderRadius: "20px",
              padding: "28px",
              color: WHITE,
              boxShadow: "0 8px 24px rgba(13,60,252,0.25)"
            }}>
              <div style={{
                fontSize: "48px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                marginBottom: "8px"
              }}>
                2024
              </div>
              <div style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                opacity: 0.85
              }}>
                Starting Year
              </div>
            </div>
            <div style={{
              backgroundColor: BLUE,
              borderRadius: "20px",
              padding: "28px",
              color: WHITE,
              boxShadow: "0 8px 24px rgba(13,60,252,0.25)"
            }}>
              <div style={{
                fontSize: "48px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1,
                marginBottom: "8px"
              }}>
                2026
              </div>
              <div style={{
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                opacity: 0.85
              }}>
                Current Year
              </div>
            </div>
          </div>

          {/* Large decorative text */}
          <div style={{
            fontSize: "200px",
            fontWeight: 800,
            color: BLUE,
            opacity: 0.05,
            letterSpacing: "-0.05em",
            lineHeight: 0.85,
            textAlign: "center",
            userSelect: "none",
            pointerEvents: "none",
            margin: "-40px 0 40px 0"
          }}>
            2024 — 2026
          </div>
        </div>

        {/* ACHIEVEMENTS BY YEAR */}
        {years.map(year => (
          <div key={year} style={{ marginBottom: "80px" }}>
            <YearSectionHeader year={year} count={achievementsByYear[year].length} />
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              gap: "24px"
            }}>
              {achievementsByYear[year].map((achievement, idx) => (
                <AchievementCard 
                  key={achievement.id} 
                  achievement={achievement} 
                  index={idx} 
                />
              ))}
            </div>
          </div>
        ))}

        {/* CLOSING SECTION */}
        <div style={{
          backgroundColor: BLUE,
          borderRadius: "32px",
          padding: "80px 60px",
          color: WHITE,
          textAlign: "center",
          marginBottom: "100px",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(13,60,252,0.3)"
        }}>
          <div style={{
            position: "absolute",
            top: "-100px",
            left: "-100px",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.05)",
            pointerEvents: "none"
          }} />
          <div style={{
            position: "absolute",
            bottom: "-150px",
            right: "-150px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.05)",
            pointerEvents: "none"
          }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{
              fontSize: "14px",
              fontWeight: 800,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginBottom: "20px",
              opacity: 0.8
            }}>
              The Journey Continues
            </div>
            <h2 style={{
              fontSize: "56px",
              fontWeight: 800,
              margin: "0 0 24px 0",
              letterSpacing: "-0.03em",
              lineHeight: 1.1
            }}>
              Building the Future,<br />One Milestone at a Time
            </h2>
            <p style={{
              fontSize: "18px",
              margin: "0 auto 40px auto",
              maxWidth: "700px",
              lineHeight: 1.6,
              opacity: 0.9,
              fontWeight: 400
            }}>
              Every achievement represents our commitment to providing ease without cost in all products. Thank you for being part of this journey with us.
            </p>
            <Link href="/" style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "16px 32px",
              backgroundColor: WHITE,
              color: BLUE,
              borderRadius: "12px",
              textDecoration: "none",
              fontSize: "15px",
              fontWeight: 800,
              fontFamily: FONT_FAMILY,
              letterSpacing: "0.02em",
              transition: "transform 0.2s ease",
              boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
            >
              Explore More
              <ArrowRightIcon size={18} color={BLUE} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MAIN PAGE WRAPPER =====
export default function AchievementsPage(): React.JSX.Element {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [navbarShifted, setNavbarShifted] = useState(false);
  const preloaderRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const mainPageRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (!auth || !isMounted) return;
    const unsub = onAuthStateChanged(auth, async (cu: any) => {
      setUser(cu);
      setLoading(false);
      if (cu) {
        setIsAdmin(cu.email === ADMIN_EMAIL);
        try {
          await updateDoc(doc(db, "users", cu.uid), {
            online: true,
            lastSeen: serverTimestamp(),
            email: cu.email || "",
            displayName: cu.displayName || cu.email?.split("@")[0] || "User",
            photoURL: cu.photoURL || ""
          });
        } catch (e) { console.error(e); }
      }
    });
    return () => unsub();
  }, [isMounted]);

  // Preloader animation
  useEffect(() => {
    if (!isMounted || loading) return;
    let killed = false;
    const pre = preloaderRef.current, tx = textRef.current, ct = counterRef.current, mn = mainPageRef.current;
    if (!pre || !tx || !ct || !mn) return;

    gsap.set(tx, { y: 100, opacity: 0 });
    gsap.set(ct, { opacity: 1, scale: 1, y: 0, xPercent: 0 });
    gsap.set(pre, { opacity: 1, scale: 1, xPercent: 0, display: "block" });
    gsap.set(mn, { xPercent: 100, opacity: 1, display: "flex" });

    const co = { value: 1 };
    if (ct) ct.textContent = "01";

    const tl = gsap.timeline();
    tl.to(tx, { y: 0, opacity: 1, duration: 1.0, ease: "back.out(1.7)" })
      .to(tx, { duration: 0.8 })
      .to(tx, { opacity: 0, y: -20, scale: 0.9, duration: 0.5, ease: "power2.out", onComplete: () => { if (tx) tx.textContent = "Note"; } })
      .to(tx, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.7)" })
      .to(tx, { duration: 1.2 });
    tl.to(co, { value: 100, duration: 6.5, ease: "power2.inOut", onUpdate: () => { if (ct) ct.textContent = String(Math.round(co.value)).padStart(2, "0"); } }, 0);
    tl.to(tx, { scale: 0.3, opacity: 0, duration: 0.8, ease: "power2.in" })
      .to(ct, { scale: 0.6, opacity: 0, duration: 0.8, ease: "power2.in" }, "-=0.8")
      .to(pre, { xPercent: -100, duration: 1.2, ease: "power3.inOut", onComplete: () => { if (pre) pre.style.display = "none"; } }, "-=0.2")
      .to(mn, { xPercent: 0, duration: 1.2, ease: "power3.inOut", onComplete: () => {
        if (killed) return;
        gsap.set(mn, { clearProps: "transform,willChange" });
        setTimeout(() => ScrollTrigger.refresh(), 300);
      } }, "<");

    return () => { killed = true; tl.kill(); };
  }, [isMounted, loading]);

  if (!isMounted || loading) {
    return (
      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, fontFamily: FONT_FAMILY }}>
        <div style={{ display: "flex", alignItems: "center", gap: "40px", overflow: "hidden" }}>
          <span style={{ fontSize: "100px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em" }}>Menuru</span>
          <span style={{ fontSize: "50px", fontWeight: 600, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.02em", display: "inline-block" }}>Achievements</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Achievements 2024 - 2026 | Menuru Official</title>
        <meta name="description" content="Menuru Achievements from 2024 to 2026 - Milestones, innovations, and growth" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content={BLUE} />
        <link rel="icon" href="/images/ai.jpg" type="image/jpeg" />
      </Head>
      <div ref={wrapperRef} style={{ position: "relative", width: "100%", minHeight: "100vh", overflow: "hidden", backgroundColor: WHITE }}>
        {/* Preloader */}
        <div ref={preloaderRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: WHITE, zIndex: 9999, fontFamily: FONT_FAMILY, overflow: "hidden", willChange: "transform" }}>
          <span ref={counterRef} style={{ position: "absolute", top: "10px", right: "40px", fontSize: "400px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.04em", lineHeight: 0.9, display: "inline-block", userSelect: "none", pointerEvents: "none" }}>01</span>
          <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "40px", overflow: "hidden" }}>
              <span style={{ fontSize: "100px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em" }}>Menuru</span>
              <span ref={textRef} style={{ fontSize: "50px", fontWeight: 600, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.02em", display: "inline-block" }}>Achievements</span>
            </div>
          </div>
        </div>

        <div ref={mainPageRef} style={{ position: "relative", width: "100%", minHeight: "100vh", backgroundColor: WHITE, margin: 0, padding: 0, fontFamily: FONT_FAMILY, overflow: "visible", display: "flex", flexDirection: "column", willChange: "transform" }}>
          <TopBanner />
          <div style={{ position: "fixed", top: "44px", left: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
          <div style={{ position: "fixed", top: "44px", right: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
          <LeftNavbar shifted={navbarShifted} />
          <RightNavbar user={user} auth={auth} db={db} />
          <div style={{ marginTop: "44px" }}><div style={{ paddingTop: "120px" }} /></div>
          
          <div style={{ position: "relative", zIndex: 1, flex: "1 0 auto", backgroundColor: WHITE }}>
            <AchievementsContent />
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
        @keyframes blinking-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(0.75); } }
        @keyframes statusPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.35); } }
        .footer-gallery-row { gap: 12px !important; }
        .footer-gallery-item img { mix-blend-mode: screen !important; }
        @media (max-width: 1024px) { 
          .footer-gallery-row { gap: 10px !important; } 
          .footer-gallery-item { height: clamp(140px, 24vw, 280px) !important; } 
        }
        @media (max-width: 768px) { 
          .footer-gallery-row { gap: 8px !important; grid-template-columns: repeat(4, 1fr) !important; } 
          .footer-gallery-item { height: clamp(120px, 28vw, 200px) !important; } 
        }
        @media (max-width: 480px) { 
          .footer-gallery-row { gap: 6px !important; grid-template-columns: repeat(3, 1fr) !important; } 
          .footer-gallery-item { height: clamp(100px, 30vw, 160px) !important; } 
        }
      `}</style>
    </>
  );
}
