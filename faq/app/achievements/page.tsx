'use client';
import React, { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

// ===== CONSTANTS =====
const FONT_FAMILY = "'Plus Jakarta Sans'";
const BLUE = "#0D3CFC";
const WHITE = "#FFFFFF";
const BLACK = "#000000";
const LIME = "#E3FB96";
const GREEN = "#4ADE80";
const RED = "#DC2626";
const STORE_LINK = "https://apps.microsoft.com/detail/9nv1fg4b6xvn?hl=id-ID&gl=ID";
const FOOTER_GALLERY_IMAGES = ["/images/a1.JPG","/images/a2.JPG","/images/a3.JPG","/images/a4.JPG","/images/a5.JPG","/images/a6.JPG","/images/a71.JPG"];

// ===== ICONS =====
const NorthEastArrow = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M7 17L17 7M17 7H8M17 7V16" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
    <path d="M7 4H17V9C17 11.7614 14.7614 14 12 14C9.23858 14 7 11.7614 7 9V4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 5H19C20.1046 5 21 5.89543 21 7V7C21 8.65685 19.6569 10 18 10H17" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 5H5C3.89543 5 3 5.89543 3 7V7C3 8.65685 4.34315 10 6 10H7" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const RocketIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4.5 16.5C3 18 2.5 21.5 2.5 21.5C2.5 21.5 6 21 7.5 19.5C8.32843 18.6716 8.32843 17.3284 7.5 16.5C6.67157 15.6716 5.32843 15.6716 4.5 16.5Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.5 4C14.5 4 17.3652 3.17269 20.0429 5.95711C22.7206 8.74153 22 11.5 22 11.5L15 18.5L7 17L5.5 9L14.5 4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M11 9.5L14.5 13" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const StarIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const UsersIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="9" cy="7" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M23 21V19C22.9986 17.177 21.765 15.5857 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 3.13C17.7699 3.58317 19.0078 5.17799 19.0078 7.005C19.0078 8.83201 17.7699 10.4268 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const GlobeIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <path d="M2 12H22" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M12 2C14.5 4.5 16 8 16 12C16 16 14.5 19.5 12 22C9.5 19.5 8 16 8 12C8 8 9.5 4.5 12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SparklesIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5L12 3Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19 15L19.75 17.25L22 18L19.75 18.75L19 21L18.25 18.75L16 18L18.25 17.25L19 15Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ShieldIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 12L11 14L15 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CodeIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M16 18L22 12L16 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 6L2 12L8 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CalendarIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 2V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M8 2V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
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

// ===== TOP BANNER =====
const TopBanner = () => {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9100, height: "44px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 20px", fontFamily: FONT_FAMILY }}>
      <span style={{ color: WHITE, fontSize: "14px", fontWeight: 600, letterSpacing: "0.02em", textAlign: "center", display: "flex", alignItems: "center", gap: "8px" }}>
        Website this is build the develope{" "}
        <button style={{ color: BLUE, fontWeight: 800, display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: WHITE, padding: "2px 8px", borderRadius: "6px", border: "none", cursor: "pointer", fontFamily: FONT_FAMILY, fontSize: "14px", lineHeight: 1.4 }}>
          Farid Ardiansyah
          <VerifiedBadgeBlue size={16} />
        </button>
      </span>
    </div>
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
        gsap.to(split.chars, { yPercent: 0, opacity: 1, rotationX: 0, duration: 1, stagger: 0.08, ease: "back.out(1.7)", scrollTrigger: { trigger: containerRef.current, start: "top 90%", end: "top 40%", scrub: 1, toggleActions: "play none none reverse" } });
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

  const footerLinks = [
    { title: "Get in Touch", links: ["Contact Us", "Instagram", "Live Chat"] },
    { title: "Product", links: ["Shop", "Note", "Calendar", "Blog", "Donation", "Community", "Live Chat Agent", "Stories"] },
    { title: "Attention", links: ["Privacy Policy", "Terms & Conditions", "About Us", "Terms of Use", "Cookies Policy", "Help Center"] },
  ];

  return (
    <div ref={containerRef} style={{ width: "calc(100% - 40px)", margin: "100px auto 20px auto", backgroundColor: BLUE, borderRadius: "32px", padding: "60px 40px 40px 40px", position: "relative", overflow: "hidden", boxSizing: "border-box", color: WHITE }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", maxWidth: "1400px", margin: "0 auto", gap: "40px", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
        {footerLinks.map((section, idx) => (
          <div key={idx} style={{ flex: "1", minWidth: "200px" }}>
            <h3 style={{ fontFamily: FONT_FAMILY, fontSize: "28px", fontWeight: 700, color: WHITE, margin: 0, marginBottom: "16px" }}>{section.title}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {section.links.map((link, linkIdx) => (
                <div key={linkIdx} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Link href="#" style={{ textDecoration: "none" }}>
                    <span style={{ fontFamily: FONT_FAMILY, fontSize: "20px", fontWeight: 500, color: WHITE, letterSpacing: "-0.01em", cursor: "pointer" }}>{link}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ flex: "0 0 auto", minWidth: "200px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: RED, borderRadius: "12px" }}>
            <WindowsIcon size={24} color={WHITE} />
            <span style={{ fontFamily: FONT_FAMILY, fontSize: "18px", fontWeight: 700, color: WHITE }}>Download for Windows</span>
          </a>
          <div style={{ backgroundColor: WHITE, borderRadius: "16px", padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "20px" }}>
            <span style={{ fontSize: "50px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", lineHeight: 1, textAlign: "right" }}>
              Achievements in<br />2024 — 2026
            </span>
            <ArrowRightIcon size={50} color={BLUE} />
          </div>
        </div>
      </div>
      <div style={{ maxWidth: "1400px", margin: "40px auto 0 auto", paddingTop: "20px", borderTop: "1px solid rgba(255,255,255,0.2)" }}>
        <p style={{ fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 400, color: WHITE, margin: 0, textAlign: "center", opacity: 0.8 }}>Terms and conditions apply. By using this website, you agree to our Terms of Use and Privacy Policy.</p>
      </div>
      <div style={{ marginTop: "40px", marginBottom: "24px" }}>
        <a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "12px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: WHITE, borderRadius: "14px" }}>
          <MicrosoftStoreIcon size={36} />
          <span style={{ fontFamily: FONT_FAMILY, fontSize: "24px", fontWeight: 700, color: BLUE }}>Unduh Menuru</span>
        </a>
      </div>
      <div ref={galleryRef} className="footer-gallery-row" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "12px", alignItems: "end", marginBottom: "20px", width: "100%" }}>
        {FOOTER_GALLERY_IMAGES.map((src, i) => (
          <div key={i} className="footer-gallery-item" style={{ width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", height: "clamp(180px, 22vw, 360px)", overflow: "visible" }}>
            <img src={src} alt={`footer-gallery-${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "bottom center", display: "block", mixBlendMode: "screen", filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.28))" }} draggable={false} />
          </div>
        ))}
      </div>
      <div>
        <span ref={titleRef} style={{ fontFamily: FONT_FAMILY, fontSize: "600px", fontWeight: 400, color: WHITE, letterSpacing: "-0.05em", lineHeight: "0.85", display: "block", textAlign: "left", whiteSpace: "nowrap", margin: 0, padding: 0 }}>Menuru</span>
        <div style={{ width: "100%", display: "flex", justifyContent: "flex-start", marginTop: "10px" }}>
          <span style={{ fontFamily: FONT_FAMILY, fontSize: "16px", fontWeight: 400, color: WHITE, opacity: 0.85 }}>2024 - 2026 Menuru. All rights reserved.</span>
        </div>
      </div>
    </div>
  );
};

// ===== NAVBAR BUTTON =====
const NavbarButton = ({ label, panelTitle, panelDescription, panelImage, panelRightTitle, panelRightDescription, iconType, bigPanelWidth = 850, bigPanelHeight = 260, buttonColor = BLUE, panelColor = BLUE, iconComponent = null, isResources = false }: any) => {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const PanelItem = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: "14px", backgroundColor: WHITE, border: `1.5px solid ${BLUE}20`, borderRadius: "12px", padding: "14px 16px", cursor: "pointer" }}>
      <div style={{ width: "44px", height: "44px", borderRadius: "10px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "15px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, marginBottom: "2px" }}>{title}</div>
        <div style={{ fontSize: "12px", color: BLUE, opacity: 0.75, fontFamily: FONT_FAMILY }}>{description}</div>
      </div>
      <ArrowRightIcon size={30} color={BLUE} />
    </div>
  );

  return (
    <div style={{ position: "relative" }} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", backgroundColor: open ? BLACK : buttonColor, borderRadius: "10px", border: "1px solid rgba(255,255,255,0.18)", cursor: "pointer" }}>
        <span style={{ color: WHITE, fontSize: "13px", fontWeight: 600, fontFamily: FONT_FAMILY }}>{label}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "20px", height: "20px", backgroundColor: BLACK, borderRadius: "6px" }}>
          {iconComponent ? iconComponent : <StriperIcon size={13} color={WHITE} />}
        </div>
      </div>
      {open && (
        <div ref={panelRef} style={{ position: "absolute", top: "calc(100% + 10px)", left: "0px", width: `${bigPanelWidth}px`, minHeight: `${bigPanelHeight}px`, backgroundColor: panelColor, borderRadius: "10px", border: "1px solid rgba(255,255,255,0.2)", zIndex: 1, fontFamily: FONT_FAMILY, color: WHITE, padding: "22px 26px", display: "flex", gap: "20px" }}>
          <div style={{ flex: "1 1 0", display: "flex", flexDirection: "column", gap: "12px" }}>
            {isResources ? (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}><DocsIcon size={22} color={WHITE} /><span style={{ fontSize: "16px", fontWeight: 700 }}>Docs</span></div>
                <PanelItem icon={<DocsIcon size={22} color={WHITE} />} title="Documentation" description="Product guides and tutorials" />
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px" }}><BrandIcon size={22} color={WHITE} /><span style={{ fontSize: "16px", fontWeight: 700 }}>Brand</span></div>
                <PanelItem icon={<BrandIcon size={22} color={WHITE} />} title="Brand Assets" description="Logos and brand guidelines" />
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {iconComponent ? iconComponent : iconType === "trust" ? <TrustIcon size={26} color={WHITE} /> : <CareerIcon size={26} color={WHITE} />}
                  <span style={{ fontSize: "20px", fontWeight: 700 }}>{panelTitle}</span>
                </div>
                <p style={{ fontSize: "13px", lineHeight: 1.5, margin: 0, maxWidth: "340px" }}>{panelDescription}</p>
                <PanelItem 
                  icon={iconType === "trust" ? <TrustIcon size={22} color={WHITE} /> : <CareerIcon size={22} color={WHITE} />} 
                  title={panelRightTitle} 
                  description={panelRightDescription} 
                />
              </>
            )}
          </div>
          <div style={{ flex: "0 0 380px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "12px", padding: "14px" }}>
              <img src={panelImage} alt={panelTitle} style={{ width: "100%", height: "170px", objectFit: "contain", display: "block", borderRadius: "10px" }} />
              <span style={{ fontSize: "15px", fontWeight: 700, marginTop: "10px", display: "block" }}>{panelRightTitle}</span>
              <p style={{ fontSize: "12px", lineHeight: 1.5, margin: 0 }}>{panelRightDescription}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LeftNavbar = () => {
  return (
    <div style={{ position: "fixed", top: "64px", left: "60px", zIndex: 9000, display: "flex", alignItems: "center", gap: "8px", fontFamily: FONT_FAMILY }}>
      <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px", marginRight: "16px" }}>
        <img src="/images/gfssa.jpg" alt="Menuru" style={{ height: "60px", width: "auto", objectFit: "contain", display: "block" }} />
        <span style={{ color: BLUE, fontSize: "60px", fontWeight: 700, letterSpacing: "-0.03em", fontFamily: FONT_FAMILY, lineHeight: 1 }}>Menuru</span>
      </Link>
      <NavbarButton label="Teams" panelTitle="Trust" panelDescription="Your security and privacy are our top priorities." panelImage="/images/p0l.jpg" panelRightTitle="Why Trust Us" panelRightDescription="Our systems are monitored 24/7." iconType="trust" bigPanelWidth={850} bigPanelHeight={260} />
      <NavbarButton label="Individual" panelTitle="Careers" panelDescription="Join our team and build a meaningful career." panelImage="/images/xxz.jpg" panelRightTitle="Life at Menuru" panelRightDescription="A collaborative work culture." iconType="career" bigPanelWidth={850} bigPanelHeight={260} />
      <NavbarButton 
        label="Resources" 
        panelTitle="Docs & Brand" 
        panelDescription="Access complete documentation and brand assets." 
        panelImage="/images/p0l.jpg" 
        panelRightTitle="Docs & Brand" 
        panelRightDescription="Guides and official references." 
        iconType="resources" 
        iconComponent={<ResourcesIcon size={22} color="#ffffff" />} 
        bigPanelWidth={850} 
        bigPanelHeight={340} 
        isResources={true} 
      />
    </div>
  );
};

// ===== RIGHT NAVBAR =====
const RotatingSignUpButton = () => {
  const [textIndex, setTextIndex] = useState(0);
  const textRef = useRef<HTMLSpanElement>(null);
  const texts = ["Sign up", "for free"];
    
  useEffect(() => {
    const interval = setInterval(() => {
      if (textRef.current) {
        gsap.to(textRef.current, {
          y: -30,
          opacity: 0,
          duration: 0.3,
          ease: "power2.in",
          onComplete: () => {
            setTextIndex((prev) => (prev + 1) % texts.length);
            if (textRef.current) {
              gsap.fromTo(textRef.current, 
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }
              );
            }
          }
        });
      }
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Link href="/signup" style={{ textDecoration: "none" }}>
      <button style={{ display: "inline-flex", alignItems: "center", gap: "12px", padding: "16px 32px", backgroundColor: BLUE, color: WHITE, borderRadius: "14px", border: `2px solid ${BLUE}`, fontFamily: FONT_FAMILY, cursor: "pointer", overflow: "hidden", height: "100px" }}>
        <span ref={textRef} style={{ fontSize: "70px", fontWeight: 800, color: WHITE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", lineHeight: 1, display: "inline-block" }}>
          {texts[textIndex]}
        </span>
        <NorthEastArrow size={30} color={WHITE} />
      </button>
    </Link>
  );
};

const RightNavbar = () => {
  return (
    <div style={{ position: "fixed", top: "64px", right: "24px", zIndex: 9000, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px", fontFamily: FONT_FAMILY }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Link href="/signin" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "10px", padding: "10px 18px 10px 16px", backgroundColor: BLUE, borderRadius: "10px", border: `1px solid ${BLUE}` }}>
          <PeopleIcon size={20} color="#ffffff" />
          <span style={{ color: "#ffffff", fontSize: "14px", fontWeight: 700, fontFamily: FONT_FAMILY }}>Sign In</span>
        </Link>
        <RotatingSignUpButton />
      </div>
    </div>
  );
};

// ===== TIMELINE DATA =====
interface TimelineMilestone {
  id: string;
  date: string;
  month: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  highlight?: boolean;
}

interface TimelineYear {
  year: number;
  label: string;
  subtitle: string;
  milestones: TimelineMilestone[];
}

const TIMELINE_DATA: TimelineYear[] = [
  {
    year: 2024,
    label: "2024",
    subtitle: "The Beginning",
    milestones: [
      {
        id: "2024-01",
        date: "January 15, 2024",
        month: "Jan",
        title: "Menuru Founded",
        description: "The journey begins. Menuru was officially founded with a vision to provide seamless digital experiences without the burden of cost.",
        icon: <RocketIcon size={28} color={WHITE} />,
        category: "Foundation",
        highlight: true,
      },
      {
        id: "2024-03",
        date: "March 22, 2024",
        month: "Mar",
        title: "First Product Launch",
        description: "Our first product was released to the public, marking the transition from concept to reality.",
        icon: <StarIcon size={28} color={WHITE} />,
        category: "Product",
      },
      {
        id: "2024-06",
        date: "June 10, 2024",
        month: "Jun",
        title: "1,000 Users Milestone",
        description: "We celebrated our first major user milestone — 1,000 active users.",
        icon: <UsersIcon size={28} color={WHITE} />,
        category: "Growth",
      },
      {
        id: "2024-09",
        date: "September 05, 2024",
        month: "Sep",
        title: "Mobile App Beta",
        description: "The beta version of our mobile application was launched.",
        icon: <CodeIcon size={28} color={WHITE} />,
        category: "Development",
      },
      {
        id: "2024-12",
        date: "December 20, 2024",
        month: "Dec",
        title: "Year End Review",
        description: "Our first year wrapped up with incredible learnings and achievements.",
        icon: <TrophyIcon size={28} color={WHITE} />,
        category: "Milestone",
      },
    ]
  },
  {
    year: 2025,
    label: "2025",
    subtitle: "Growth & Innovation",
    milestones: [
      {
        id: "2025-02",
        date: "February 14, 2025",
        month: "Feb",
        title: "Live Chat Agent Launch",
        description: "We introduced our revolutionary Live Chat Agent, enabling real-time communication.",
        icon: <SparklesIcon size={28} color={WHITE} />,
        category: "Feature",
        highlight: true,
      },
      {
        id: "2025-05",
        date: "May 18, 2025",
        month: "May",
        title: "Security Center Release",
        description: "Security became our top priority with the launch of Menuru Security Center.",
        icon: <ShieldIcon size={28} color={WHITE} />,
        category: "Security",
      },
      {
        id: "2025-08",
        date: "August 08, 2025",
        month: "Aug",
        title: "10,000 Users Worldwide",
        description: "A monumental achievement — 10,000 users from around the globe now trust Menuru.",
        icon: <GlobeIcon size={28} color={WHITE} />,
        category: "Growth",
        highlight: true,
      },
      {
        id: "2025-10",
        date: "October 25, 2025",
        month: "Oct",
        title: "Windows App Launch",
        description: "Menuru officially arrived on the Microsoft Store.",
        icon: <WindowsIcon size={28} color={WHITE} />,
        category: "Platform",
      },
      {
        id: "2025-12",
        date: "December 31, 2025",
        month: "Dec",
        title: "Global Expansion",
        description: "We expanded our services globally, supporting multiple languages and regions.",
        icon: <GlobeIcon size={28} color={WHITE} />,
        category: "Expansion",
      },
    ]
  },
  {
    year: 2026,
    label: "2026",
    subtitle: "The Present & Beyond",
    milestones: [
      {
        id: "2026-01",
        date: "January 12, 2026",
        month: "Jan",
        title: "Chatbot Mode Introduction",
        description: "We launched Chatbot Mode, allowing guests to interact without requiring login.",
        icon: <SparklesIcon size={28} color={WHITE} />,
        category: "Innovation",
      },
      {
        id: "2026-03",
        date: "March 20, 2026",
        month: "Mar",
        title: "Advanced Passkey Integration",
        description: "Passkey support was enhanced with biometric authentication.",
        icon: <ShieldIcon size={28} color={WHITE} />,
        category: "Security",
      },
      {
        id: "2026-06",
        date: "June 15, 2026",
        month: "Jun",
        title: "50,000 Users Milestone",
        description: "Fifty thousand users! Our community has grown exponentially.",
        icon: <UsersIcon size={28} color={WHITE} />,
        category: "Growth",
        highlight: true,
      },
      {
        id: "2026-09",
        date: "September 10, 2026",
        month: "Sep",
        title: "AI-Powered Features",
        description: "Artificial intelligence was integrated across the platform.",
        icon: <StarIcon size={28} color={WHITE} />,
        category: "AI",
      },
      {
        id: "2026-12",
        date: "December 05, 2026",
        month: "Dec",
        title: "Current — The Journey Continues",
        description: "Today, we stand at the forefront of innovation. The future of Menuru is brighter than ever.",
        icon: <RocketIcon size={28} color={WHITE} />,
        category: "Present",
        highlight: true,
      },
    ]
  }
];

// ===== TIMELINE COMPONENT =====
const TimelineSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const yearRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    if (!containerRef.current || typeof window === "undefined") return;

    const ctx = gsap.context(() => {
      Object.values(yearRefs.current).forEach((yearEl) => {
        if (!yearEl) return;
        const yearNum = yearEl.querySelector(".year-number");
        const yearSub = yearEl.querySelector(".year-subtitle");
        const yearLine = yearEl.querySelector(".year-line");
        if (yearNum) gsap.set(yearNum, { opacity: 0, x: -50 });
        if (yearSub) gsap.set(yearSub, { opacity: 0, x: -30 });
        if (yearLine) gsap.set(yearLine, { scaleY: 0, transformOrigin: "top" });

        ScrollTrigger.create({
          trigger: yearEl,
          start: "top 80%",
          onEnter: () => {
            if (yearNum) gsap.to(yearNum, { opacity: 1, x: 0, duration: 0.8, ease: "power3.out" });
            if (yearSub) gsap.to(yearSub, { opacity: 1, x: 0, duration: 0.8, ease: "power3.out", delay: 0.15 });
            if (yearLine) gsap.to(yearLine, { scaleY: 1, duration: 1.2, ease: "power3.out", delay: 0.3 });
          },
          once: true,
        });
      });

      Object.values(cardRefs.current).forEach((cardEl, idx) => {
        if (!cardEl) return;
        gsap.set(cardEl, { opacity: 0, y: 60, scale: 0.95 });
        ScrollTrigger.create({
          trigger: cardEl,
          start: "top 85%",
          onEnter: () => {
            gsap.to(cardEl, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: "back.out(1.4)",
              delay: (idx % 3) * 0.1,
            });
          },
          once: true,
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      "Foundation": BLACK,
      "Product": BLUE,
      "Growth": GREEN,
      "Development": "#8B5CF6",
      "Milestone": LIME,
      "Feature": "#00E3AA",
      "Security": RED,
      "Platform": BLUE,
      "Expansion": GREEN,
      "Innovation": "#8B5CF6",
      "AI": "#00E3AA",
      "Present": BLUE,
    };
    return colors[category] || BLUE;
  };

  return (
    <div ref={containerRef} style={{ width: "100%", padding: "80px 0" }}>
      {TIMELINE_DATA.map((yearData) => (
        <div 
          key={yearData.year}
          ref={(el) => { yearRefs.current[yearData.year] = el; }}
          style={{ marginBottom: "120px", position: "relative" }}
        >
          <div style={{ display: "flex", alignItems: "flex-end", gap: "24px", marginBottom: "60px", paddingLeft: "40px" }}>
            <div className="year-number" style={{
              fontSize: "180px",
              fontWeight: 800,
              color: BLUE,
              fontFamily: FONT_FAMILY,
              letterSpacing: "-0.05em",
              lineHeight: 0.85,
            }}>
              {yearData.label}
            </div>
            <div style={{ paddingBottom: "20px" }}>
              <div className="year-subtitle" style={{
                fontSize: "14px",
                fontWeight: 800,
                color: BLUE,
                fontFamily: FONT_FAMILY,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                marginBottom: "4px",
              }}>
                {yearData.subtitle}
              </div>
              <div style={{
                fontSize: "18px",
                fontWeight: 600,
                color: BLACK,
                fontFamily: FONT_FAMILY,
                opacity: 0.7,
              }}>
                {yearData.milestones.length} Milestones
              </div>
            </div>
          </div>

          <div style={{ position: "relative", paddingLeft: "40px" }}>
            <div className="year-line" style={{
              position: "absolute",
              left: "80px",
              top: 0,
              bottom: 0,
              width: "3px",
              background: `linear-gradient(180deg, ${BLUE} 0%, ${BLUE}40 100%)`,
            }} />

            <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
              {yearData.milestones.map((milestone, idx) => {
                const catColor = getCategoryColor(milestone.category);
                return (
                  <div
                    key={milestone.id}
                    ref={(el) => { cardRefs.current[milestone.id] = el; }}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "40px",
                      position: "relative",
                      paddingLeft: "80px",
                    }}
                  >
                    <div style={{
                      position: "absolute",
                      left: "68px",
                      top: "30px",
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      backgroundColor: milestone.highlight ? BLUE : WHITE,
                      border: `3px solid ${BLUE}`,
                      zIndex: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: milestone.highlight ? `0 0 0 6px ${BLUE}20` : "none",
                    }}>
                      {milestone.highlight && (
                        <div style={{
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          backgroundColor: WHITE,
                        }} />
                      )}
                    </div>

                    <div style={{
                      flex: 1,
                      backgroundColor: milestone.highlight ? BLUE : WHITE,
                      border: milestone.highlight ? "none" : `2px solid ${BLUE}15`,
                      borderRadius: "20px",
                      padding: "28px",
                      boxShadow: milestone.highlight 
                        ? "0 20px 60px rgba(13,60,252,0.25)" 
                        : "0 8px 24px rgba(0,0,0,0.06)",
                      transition: "all 0.3s ease",
                      cursor: "pointer",
                      maxWidth: "800px",
                    }}
                    onMouseEnter={(e) => {
                      if (!milestone.highlight) {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.boxShadow = "0 16px 40px rgba(13,60,252,0.15)";
                        e.currentTarget.style.borderColor = BLUE;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!milestone.highlight) {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.06)";
                        e.currentTarget.style.borderColor = `${BLUE}15`;
                      }
                    }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "16px",
                        marginBottom: "16px",
                        flexWrap: "wrap",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                          <div style={{
                            width: "56px",
                            height: "56px",
                            borderRadius: "14px",
                            backgroundColor: milestone.highlight ? WHITE : BLUE,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}>
                            <div style={{ color: milestone.highlight ? BLUE : WHITE }}>
                              {milestone.icon}
                            </div>
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                              <span style={{
                                fontSize: "11px",
                                fontWeight: 800,
                                color: milestone.highlight ? WHITE : catColor,
                                fontFamily: FONT_FAMILY,
                                letterSpacing: "0.1em",
                                textTransform: "uppercase",
                                padding: "3px 10px",
                                backgroundColor: milestone.highlight ? "rgba(255,255,255,0.2)" : `${catColor}15`,
                                borderRadius: "6px",
                              }}>
                                {milestone.category}
                              </span>
                              {milestone.highlight && (
                                <span style={{
                                  fontSize: "10px",
                                  fontWeight: 800,
                                  color: BLUE,
                                  fontFamily: FONT_FAMILY,
                                  letterSpacing: "0.1em",
                                  textTransform: "uppercase",
                                  padding: "3px 10px",
                                  backgroundColor: LIME,
                                  borderRadius: "6px",
                                }}>
                                  ★ Highlight
                                </span>
                              )}
                            </div>
                            <div style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              color: milestone.highlight ? "rgba(255,255,255,0.85)" : BLUE,
                              fontSize: "12px",
                              fontWeight: 600,
                              fontFamily: FONT_FAMILY,
                            }}>
                              <CalendarIcon size={12} color={milestone.highlight ? "rgba(255,255,255,0.85)" : BLUE} />
                              {milestone.date}
                            </div>
                          </div>
                        </div>
                        <div style={{
                          fontSize: "48px",
                          fontWeight: 800,
                          color: milestone.highlight ? WHITE : BLUE,
                          fontFamily: FONT_FAMILY,
                          letterSpacing: "-0.03em",
                          lineHeight: 1,
                          opacity: 0.15,
                        }}>
                          {milestone.month}
                        </div>
                      </div>

                      <h3 style={{
                        fontSize: "26px",
                        fontWeight: 800,
                        color: milestone.highlight ? WHITE : BLUE,
                        fontFamily: FONT_FAMILY,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.2,
                        margin: "0 0 12px 0",
                      }}>
                        {milestone.title}
                      </h3>

                      <p style={{
                        fontSize: "15px",
                        color: milestone.highlight ? "rgba(255,255,255,0.9)" : BLACK,
                        fontFamily: FONT_FAMILY,
                        lineHeight: 1.7,
                        margin: 0,
                        opacity: milestone.highlight ? 1 : 0.8,
                        fontWeight: 400,
                      }}>
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ===== MAIN PAGE =====
export default function AchievementsPage(): React.JSX.Element {
  const [isMounted, setIsMounted] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (!isMounted || !titleRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current, 
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.2 }
      );
      if (subtitleRef.current) {
        gsap.fromTo(subtitleRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.4 }
        );
      }
      if (statsRef.current) {
        gsap.fromTo(statsRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", delay: 0.6 }
        );
      }
    }, document.body);
    return () => ctx.revert();
  }, [isMounted]);

  if (!isMounted) {
    return (
      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, fontFamily: FONT_FAMILY }}>
        <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
          <span style={{ fontSize: "100px", fontWeight: 400, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em" }}>Menuru</span>
          <span style={{ fontSize: "50px", fontWeight: 600, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.02em" }}>Achievements</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Achievements | Menuru Official</title>
        <meta name="description" content="Menuru Achievements Timeline 2024 - 2026" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="theme-color" content={BLUE} />
        <link rel="icon" href="/images/ai.jpg" type="image/jpeg" />
      </Head>
      <div style={{ position: "relative", width: "100%", minHeight: "100vh", overflow: "hidden", backgroundColor: WHITE }}>
        <TopBanner />
        <div style={{ position: "fixed", top: "44px", left: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
        <div style={{ position: "fixed", top: "44px", right: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
        <LeftNavbar />
        <RightNavbar />
        <div style={{ marginTop: "44px" }}><div style={{ paddingTop: "120px" }} /></div>

        <div style={{ position: "relative", zIndex: 1, flex: "1 0 auto", backgroundColor: WHITE }}>
          <div style={{ padding: "0 40px", maxWidth: "1600px", margin: "0 auto", width: "100%" }}>
            <div style={{ marginBottom: "40px" }}>
              <div style={{ marginTop: "20px", marginBottom: "20px", maxWidth: "1000px" }}>
                <div style={{ fontSize: "70px", fontWeight: 400, color: BLACK, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", lineHeight: 1.05, margin: 0 }}>
                  Providing ease<br />without cost in all products
                </div>
              </div>

              <h1 
                ref={titleRef}
                style={{
                  fontSize: "120px",
                  fontWeight: 800,
                  color: BLUE,
                  fontFamily: FONT_FAMILY,
                  letterSpacing: "-0.04em",
                  lineHeight: 0.95,
                  margin: "40px 0 24px 0",
                  opacity: 0,
                }}
              >
                Our Journey<br />of Achievements
              </h1>

              <div 
                ref={subtitleRef}
                style={{
                  fontSize: "20px",
                  fontWeight: 500,
                  color: BLACK,
                  fontFamily: FONT_FAMILY,
                  lineHeight: 1.6,
                  maxWidth: "700px",
                  margin: "0 0 40px 0",
                  opacity: 0,
                }}
              >
                From a small idea in 2024 to a global platform in 2026 — explore the milestones that shaped Menuru into what it is today.
              </div>

              <div 
                ref={statsRef}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "20px",
                  maxWidth: "1000px",
                  marginBottom: "80px",
                  opacity: 0,
                }}
              >
                {[
                  { value: "3", label: "Years of Innovation", icon: <CalendarIcon size={20} color={BLUE} /> },
                  { value: "50K+", label: "Active Users", icon: <UsersIcon size={20} color={BLUE} /> },
                  { value: "15", label: "Major Milestones", icon: <TrophyIcon size={20} color={BLUE} /> },
                  { value: "∞", label: "Possibilities Ahead", icon: <RocketIcon size={20} color={BLUE} /> },
                ].map((stat, i) => (
                  <div key={i} style={{
                    backgroundColor: WHITE,
                    border: `2px solid ${BLUE}15`,
                    borderRadius: "20px",
                    padding: "24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = BLUE;
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 12px 32px rgba(13,60,252,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = `${BLUE}15`;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  >
                    <div style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      backgroundColor: `${BLUE}10`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                      {stat.icon}
                    </div>
                    <div style={{
                      fontSize: "48px",
                      fontWeight: 800,
                      color: BLUE,
                      fontFamily: FONT_FAMILY,
                      letterSpacing: "-0.03em",
                      lineHeight: 1,
                    }}>
                      {stat.value}
                    </div>
                    <div style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: BLACK,
                      fontFamily: FONT_FAMILY,
                      opacity: 0.7,
                    }}>
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <TimelineSection />

            <div style={{
              backgroundColor: BLUE,
              borderRadius: "32px",
              padding: "80px 60px",
              margin: "80px 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{
                position: "absolute",
                top: "-100px",
                right: "-100px",
                width: "400px",
                height: "400px",
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.05)",
                pointerEvents: "none",
              }} />
              <div style={{
                position: "absolute",
                bottom: "-150px",
                left: "-150px",
                width: "500px",
                height: "500px",
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.05)",
                pointerEvents: "none",
              }} />
              <h2 style={{
                fontSize: "64px",
                fontWeight: 800,
                color: WHITE,
                fontFamily: FONT_FAMILY,
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
                margin: 0,
                maxWidth: "800px",
                position: "relative",
                zIndex: 1,
              }}>
                The Best is Yet to Come
              </h2>
              <p style={{
                fontSize: "18px",
                color: "rgba(255,255,255,0.9)",
                fontFamily: FONT_FAMILY,
                lineHeight: 1.6,
                margin: 0,
                maxWidth: "600px",
                position: "relative",
                zIndex: 1,
              }}>
                Join us on this incredible journey. Together, we'll continue building the future of seamless digital experiences.
              </p>
              <Link href="/" style={{ textDecoration: "none", position: "relative", zIndex: 1 }}>
                <button style={{
                  padding: "16px 32px",
                  backgroundColor: WHITE,
                  color: BLUE,
                  border: "none",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: 800,
                  cursor: "pointer",
                  fontFamily: FONT_FAMILY,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  marginTop: "8px",
                  letterSpacing: "0.02em",
                }}>
                  Back to Home
                  <NorthEastArrow size={18} color={BLUE} />
                </button>
              </Link>
            </div>
          </div>
          <FooterSection />
        </div>
      </div>

      <style jsx global>{`
        html { overflow: auto !important; -ms-overflow-style: none !important; scrollbar-width: none !important; height: 100% !important; }
        html::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
        body { overflow: auto !important; -ms-overflow-style: none !important; scrollbar-width: none !important; margin: 0; padding: 0; background-color: #ffffff !important; min-height: 100% !important; height: auto !important; }
        body::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
        * { background-color: transparent; }
        .footer-menuru-char { display: inline-block; will-change: transform, opacity; color: #ffffff !important; transform-origin: 50% 100%; }
        .footer-gallery-row { gap: 12px !important; }
        .footer-gallery-item img { mix-blend-mode: screen !important; }
        @media (max-width: 1024px) { .footer-gallery-row { gap: 10px !important; } .footer-gallery-item { height: clamp(140px, 24vw, 280px) !important; } }
        @media (max-width: 768px) { .footer-gallery-row { gap: 8px !important; grid-template-columns: repeat(4, 1fr) !important; } .footer-gallery-item { height: clamp(120px, 28vw, 200px) !important; } }
        @media (max-width: 480px) { .footer-gallery-row { gap: 6px !important; grid-template-columns: repeat(3, 1fr) !important; } .footer-gallery-item { height: clamp(100px, 30vw, 160px) !important; } }
      `}</style>
    </>
  );
}
