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
deleteDoc,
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
// ===== ENCRYPTION =====
const ENCRYPTION_KEY_BASE64 = "bWVudXJ1LXNlY3JldC1rZXktMjAyNi0zMmJ5dGVzISEh";
const IV_LENGTH = 12;
function base64ToUint8Array(base64: string): Uint8Array {
const binaryString = atob(base64);
const bytes = new Uint8Array(binaryString.length);
for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
return bytes;
}
function uint8ArrayToBase64(uint8Array: Uint8Array): string {
let binary = "";
for (let i = 0; i < uint8Array.length; i++) binary += String.fromCharCode(uint8Array[i]);
return btoa(binary);
}
let cryptoKey: CryptoKey | null = null;
async function getCryptoKey(): Promise<CryptoKey> {
if (cryptoKey) return cryptoKey;
const keyData = base64ToUint8Array(ENCRYPTION_KEY_BASE64);
const keyBytes = keyData.slice(0, 32);
cryptoKey = await window.crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
return cryptoKey;
}
async function encryptMessage(text: string): Promise<string> {
try {
if (typeof window === "undefined" || !window.crypto) return `encrypted:${btoa(unescape(encodeURIComponent(text)))}`;
const key = await getCryptoKey();
const data = new TextEncoder().encode(text);
const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
const encrypted = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv, tagLength: 128 }, key, data);
const encArr = new Uint8Array(encrypted);
const combined = new Uint8Array(iv.length + encArr.length);
combined.set(iv, 0);
combined.set(encArr, iv.length);
return `encrypted:${uint8ArrayToBase64(combined)}`;
} catch (e) {
return `plain:${btoa(unescape(encodeURIComponent(text)))}`;
}
}
async function decryptMessage(encrypted: string): Promise<string> {
try {
if (typeof window === "undefined" || !window.crypto) {
if (encrypted.startsWith("encrypted:")) return decodeURIComponent(escape(atob(encrypted.substring(10))));
return encrypted;
}
if (encrypted.startsWith("plain:")) return decodeURIComponent(escape(atob(encrypted.substring(6))));
if (!encrypted.startsWith("encrypted:")) return encrypted;
const combined = base64ToUint8Array(encrypted.substring(10));
const iv = combined.slice(0, IV_LENGTH);
const data = combined.slice(IV_LENGTH);
const key = await getCryptoKey();
const dec = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv, tagLength: 128 }, key, data);
return new TextDecoder().decode(dec);
} catch {
if (encrypted.startsWith("encrypted:") || encrypted.startsWith("plain:")) {
try {
const enc = encrypted.includes(":") ? encrypted.split(":")[1] : encrypted;
return decodeURIComponent(escape(atob(enc)));
} catch {
return "[Message cannot be decrypted]";
}
}
return encrypted;
}
}
// ===== ANTI-BOT =====
const BAN_KEYWORDS = {
JUDOL: ["judi","slot","poker","casino","roulette","blackjack","baccarat","togel","toto","4d","3d","2d","colok","macau","singapore","hongkong","sydney","bandar","bookie","odds","bet","taruhan","jackpot","progressive","bonus","deposit","withdraw","wd","live casino","online casino","gambling","judol","slot online","maxwin","scatter","wild","free spin","situs judi","agen judi","bo","qq","domino","capsa","ceme","taruhan bola","sportsbook","parlay","mix parlay","over under","handicap","1x2"],
PHISHING: ["phishing","scam","fraud","penipuan","tipu","rekening","transfer","minta uang","pinjam uang","kartu kredit","kartu atm","pin","password","otp","verifikasi","validasi","konfirmasi","akun bank","nomor rekening","no rek","rek","minta kirim","kirim ke","bayar ke","setor ke","investasi bodong","money game","ponzi","phising","pishing","data pribadi","informasi pribadi","ktp","nik","kk","akte","ijazah","transkrip","password bank","m-banking","mobile banking","internet banking","i-banking","e-banking"],
MALICIOUS: ["<script","javascript:","onclick","onload","eval(","document.","window.","alert(","prompt(","confirm(","function","var ","const ","let ","=>","===","!==","localStorage","sessionStorage","document.cookie","fetch(","XMLHttpRequest","$.ajax","axios.","require(","import ","export ","module.exports"],
SUSPICIOUS_LINKS: ["bit.ly","tinyurl","shorturl","rb.gy","cutt.ly","t.co","ow.ly","buff.ly","adf.ly","shorte.st","goo.gl","is.gd","v.gd","migre.me","tiny.cc","short.link",".xyz",".top",".club",".online",".site",".win",".bid",".loan",".date",".download",".stream",".watch",".free",".click",".biz",".info",".name",".pro",".tech",".store",".shop",".live",".app",".dev",".work",".cloud",".host"],
};
function containsBannedContent(text: string): { isBanned: boolean; reason: string } {
const lowerText = text.toLowerCase();
for (const k of BAN_KEYWORDS.JUDOL) if (lowerText.includes(k)) return { isBanned: true, reason: `Online Gambling (${k})` };
for (const k of BAN_KEYWORDS.PHISHING) if (lowerText.includes(k)) return { isBanned: true, reason: `Phishing/Scam (${k})` };
for (const k of BAN_KEYWORDS.MALICIOUS) if (lowerText.includes(k)) return { isBanned: true, reason: `Malicious Content (${k})` };
for (const k of BAN_KEYWORDS.SUSPICIOUS_LINKS) if (lowerText.includes(k)) return { isBanned: true, reason: `Suspicious Link (${k})` };
if (/[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/.test(lowerText)) return { isBanned: true, reason: "Suspicious IP Address" };
if (/[0-9]{10,}/.test(lowerText)) return { isBanned: true, reason: "Suspicious Number" };
for (const p of [/kirim ke rek/i, /transfer ke/i, /bayar ke/i, /setor ke/i, /minta kirim/i, /mohon kirim/i, /tolong kirim/i]) if (p.test(lowerText)) return { isBanned: true, reason: "Transfer/Payment Request" };
return { isBanned: false, reason: "" };
}
const KENDALA_KEYWORDS = ["kendala","masalah","error","bug","tidak bisa","gagal","rusak","bermasalah","terkendala","help","tolong","bantuan","issue","crash","not working","tidak berfungsi","stuck","macet","lemot","lambat","susah","sulit","bingung","tidak jelas","tidak paham","butuh bantuan","mohon bantuan","problem","trouble","fail","failed"];
function containsKendala(text: string): boolean { const lowerText = text.toLowerCase(); return KENDALA_KEYWORDS.some((k) => lowerText.includes(k)); }
async function banUserPermanent(userId: string, userEmail: string, userName: string, reason: string, message: string) {
if (!db) return;
try {
const now = new Date().toISOString();
await setDoc(doc(db, "bot_blocks", userId), { userId, userEmail, userName, isBlocked: true, blockedAt: now, blockedReason: reason, blockedMessage: message, canCreateTicket: false, canSendMessage: false, violations: [{ type: "BANNED", reason, timestamp: now, message, confidence: 100 }], totalViolations: 1, warningCount: 0, firstViolation: now, lastViolation: now });
await updateDoc(doc(db, "users", userId), { botBlocked: true, botBlockedAt: serverTimestamp(), botBlockedReason: reason, botBlockedMessage: message, canCreateTicket: false, canSendMessage: false });
await addDoc(collection(db, "bot_violations_log"), { userId, userEmail, userName, violation: { type: "BANNED", reason, timestamp: now, message, confidence: 100 }, timestamp: serverTimestamp(), resolved: false, isBan: true });
} catch (error) { console.error("Error banning user:", error); }
}
async function unbanUser(userId: string) {
if (!db) return;
try {
await deleteDoc(doc(db, "bot_blocks", userId));
await updateDoc(doc(db, "users", userId), { 
botBlocked: false, 
botBlockedAt: null, 
botBlockedReason: "", 
botBlockedMessage: "", 
canCreateTicket: true, 
canSendMessage: true 
});
} catch (error) { console.error("Error unbanning user:", error); }
}
async function checkBanStatus(userId: string): Promise<any> {
if (!db) return { isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true };
try {
const botDoc = await getDoc(doc(db, "bot_blocks", userId));
if (botDoc.exists()) {
const d = botDoc.data();
return { isBanned: d.isBlocked || false, reason: d.blockedReason || "", message: d.blockedMessage || "", canCreateTicket: d.canCreateTicket !== false, canSendMessage: d.canSendMessage !== false };
}
const userDoc = await getDoc(doc(db, "users", userId));
if (userDoc.exists()) {
const u = userDoc.data();
if (u.botBlocked === true) return { isBanned: true, reason: u.botBlockedReason || "Blocked by system", message: u.botBlockedMessage || "", canCreateTicket: u.canCreateTicket !== false, canSendMessage: u.canSendMessage !== false };
}
return { isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true };
} catch { return { isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true }; }
}
// ===== TOTP =====
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32Encode(bytes: Uint8Array): string {
let bits = 0, value = 0, output = "";
for (let i = 0; i < bytes.length; i++) { value = (value << 8) | bytes[i]; bits += 8; while (bits >= 5) { output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; } }
if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
return output;
}
function base32Decode(input: string): Uint8Array {
const cleaned = input.replace(/=+$/g, "").toUpperCase();
const bytes: number[] = [];
let bits = 0, value = 0;
for (let i = 0; i < cleaned.length; i++) { const idx = BASE32_ALPHABET.indexOf(cleaned[i]); if (idx === -1) continue; value = (value << 5) | idx; bits += 5; if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 0xff); bits -= 8; } }
return new Uint8Array(bytes);
}
function generateSecret(length = 20): string {
const random = new Uint8Array(length);
if (typeof window !== "undefined" && window.crypto) window.crypto.getRandomValues(random);
else for (let i = 0; i < length; i++) random[i] = Math.floor(Math.random() * 256);
return base32Encode(random);
}
async function hotp(secret: string, counter: number, digits = 6): Promise<string> {
const keyBytes = base32Decode(secret);
const counterBytes = new Uint8Array(8);
let temp = counter;
for (let i = 7; i >= 0; i--) { counterBytes[i] = temp & 0xff; temp = Math.floor(temp / 256); }
if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
let hash = 0;
for (let i = 0; i < keyBytes.length; i++) hash = (hash * 31 + keyBytes[i]) >>> 0;
for (let i = 0; i < 8; i++) hash = (hash * 31 + counterBytes[i]) >>> 0;
return String(hash % Math.pow(10, digits)).padStart(digits, "0");
}
const cryptoKey = await window.crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
const sig = await window.crypto.subtle.sign("HMAC", cryptoKey, counterBytes);
const h = new Uint8Array(sig);
const offset = h[h.length - 1] & 0x0f;
const code = ((h[offset] & 0x7f) << 24) | ((h[offset + 1] & 0xff) << 16) | ((h[offset + 2] & 0xff) << 8) | (h[offset + 3] & 0xff);
return String(code % Math.pow(10, digits)).padStart(digits, "0");
}
async function totp(secret: string): Promise<string> { const counter = Math.floor(Math.floor(Date.now() / 1000) / 30); return hotp(secret, counter, 6); }
async function verifyTotp(secret: string, token: string, window_ = 1): Promise<boolean> {
const clean = token.replace(/\s+/g, "");
if (!/^\d{6}$/.test(clean)) return false;
const counter = Math.floor(Math.floor(Date.now() / 1000) / 30);
for (let i = -window_; i <= window_; i++) if ((await hotp(secret, counter + i, 6)) === clean) return true;
return false;
}
function buildOtpAuthUri(secret: string, label: string, issuer: string): string {
return `otpauth://totp/${encodeURIComponent(`${issuer}:${label}`)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}
function qrImageUrl(data: string, size = 240): string {
return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}&margin=0`;
}
function generateRecoveryCodes(count = 8): string[] {
const codes: string[] = [];
for (let i = 0; i < count; i++) {
const raw = new Uint8Array(5);
if (typeof window !== "undefined" && window.crypto) window.crypto.getRandomValues(raw);
else for (let j = 0; j < 5; j++) raw[j] = Math.floor(Math.random() * 256);
let hex = "";
for (let j = 0; j < raw.length; j++) hex += raw[j].toString(16).padStart(2, "0");
codes.push(hex.toUpperCase().match(/.{1,4}/g)?.join("-") || hex.toUpperCase());
}
return codes;
}
// ===== PASSKEY =====
function bufToB64Url(buf: ArrayBuffer): string {
const bytes = new Uint8Array(buf);
let binary = "";
for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b64UrlToBuf(b64url: string): ArrayBuffer {
const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
const binary = atob(b64 + pad);
const bytes = new Uint8Array(binary.length);
for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
return bytes.buffer;
}
function randomChallenge(len = 32): Uint8Array {
const c = new Uint8Array(len);
if (typeof window !== "undefined" && window.crypto) window.crypto.getRandomValues(c);
else for (let i = 0; i < len; i++) c[i] = Math.floor(Math.random() * 256);
return c;
}
function supportsWebAuthn(): boolean { if (typeof window === "undefined") return false; return !!(window.PublicKeyCredential && navigator.credentials); }
async function platformAuthenticatorAvailable(): Promise<boolean> {
try { if (!supportsWebAuthn()) return false; const anyCred = window.PublicKeyCredential as any; if (anyCred.isUserVerifyingPlatformAuthenticatorAvailable) return await anyCred.isUserVerifyingPlatformAuthenticatorAvailable(); return true; } catch { return false; }
}
// ===== CONSTANTS =====
const FONT_FAMILY = "'Plus Jakarta Sans'";
const ADMIN_EMAIL = "faridardiansyah061@gmail.com";
const AGENT_NAME = "Farid Ardiansyah";
const OWNER_NAME = "Farid Ardiansyah";
const OWNER_EMAIL = "faridardiansyah061@gmail.com";
const TOUR_STORAGE_KEY = "menuru_livechat_tour_completed_v1";
const BLUE = "#0D3CFC";
const WHITE = "#FFFFFF";
const BLACK = "#000000";
const LIME = "#E3FB96";
const GREEN = "#4ADE80";
const MINT = "#00E3AA";
const RED = "#DC2626";
const STORE_LINK = "https://apps.microsoft.com/detail/9nv1fg4b6xvn?hl=id-ID&gl=ID";
const FARID_LINK = "https://farid-ardiansyah.netlify.app/";
const SECURITY_ISSUER = "Menuru Security Center";
const RP_NAME = "Menuru";
const FOOTER_GALLERY_IMAGES = ["/images/a1.JPG","/images/a2.JPG","/images/a3.JPG","/images/a4.JPG","/images/a5.JPG","/images/a6.JPG","/images/a71.JPG"];
const STATUS_STYLES: any = {
waiting: { label: "Waiting", bg: LIME, text: BLACK, border: LIME },
active: { label: "Active", bg: RED, text: WHITE, border: RED },
resolved: { label: "Selesai", bg: BLACK, text: WHITE, border: BLACK },
closed: { label: "Ditolak", bg: BLUE, text: WHITE, border: BLUE },
};
const TOPIC_STYLES: any = {
"Product Inquiry": { bg: WHITE, text: BLUE, border: BLUE },
"Technical Support": { bg: WHITE, text: BLUE, border: BLUE },
"Account Issues": { bg: WHITE, text: BLUE, border: BLUE },
"Donation": { bg: WHITE, text: BLUE, border: BLUE },
"Partnership": { bg: WHITE, text: BLUE, border: BLUE },
"Billing & Payment": { bg: WHITE, text: BLUE, border: BLUE },
"Feature Request": { bg: WHITE, text: BLUE, border: BLUE },
"Bug Report": { bg: WHITE, text: BLUE, border: BLUE },
"General Question": { bg: WHITE, text: BLUE, border: BLUE },
"Feedback & Suggestion": { bg: WHITE, text: BLUE, border: BLUE },
"Other": { bg: WHITE, text: BLUE, border: BLUE },
};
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
const CheckIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const DoubleCheckIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M1 12L5 16L13 8" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d="M11 12L15 16L23 8" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ClockIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" /><path d="M12 6V12L16 14" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ErrorIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" /><path d="M12 8V12" stroke={color} strokeWidth="2.5" strokeLinecap="round" /><circle cx="12" cy="16" r="1" fill={color} /></svg>
);
const SearchIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 21L16.65 16.65" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const PlusIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2.5" strokeLinecap="round" /><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" /></svg>
);
const CloseIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18M18 6L6 18" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const PeopleIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 21V19C4 16.7909 5.79086 15 8 15H16C18.2091 15 20 16.7909 20 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const AgentIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 21V19C5 16.7909 6.79086 15 9 15H15C17.2091 15 19 16.7909 19 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M16 3L18 5L16 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 5H14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const StriperIcon = ({ size = 22, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M3 6H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /><path d="M3 12H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /><path d="M3 18H21" stroke={color} strokeWidth="3.5" strokeLinecap="round" /></svg>
);
const TrustIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 12L11 14L15 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ShieldCheckIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 12L11 14L15 10" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
const ReplyIcon = ({ size = 14, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M9 17L4 12L9 7" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 12H14C17.3137 12 20 14.6863 20 18V19" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ShieldBanIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M9 9L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" /><path d="M15 9L9 15" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>
);
const ShieldLockIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5V11C4 16 8 20 12 22C16 20 20 16 20 11V5L12 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><rect x="9" y="11" width="6" height="5" rx="1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M10 11V9C10 8 10.5 7 12 7C13.5 7 14 8 14 9V11" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const KeyIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="8" cy="15" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M10.85 12.15L19 4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 5L20 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M15 8L17 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
const SendIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 2L15 22L11 13L2 9L22 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const XCircleIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" /><path d="M8 8L16 16M16 8L8 16" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>
);
const CheckCircleIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" /><path d="M8 12L11 15L16 9" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ArrowRightIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ChatIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.8452 20 9.74371 19.7964 8.73507 19.4276L4 21L5.45177 16.7441C4.53668 15.3762 4 13.7581 4 12C4 7.30558 8.02944 3.5 12 3.5C16.9706 3.5 21 7.30558 21 11.5Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ToggleLayoutIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
<rect x="3" y="3" width="7" height="18" rx="1.5" stroke={color} strokeWidth="2" />
<rect x="14" y="3" width="7" height="18" rx="1.5" stroke={color} strokeWidth="2" />
</svg>
);
const ToggleChatbotIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
<rect x="6" y="3" width="12" height="18" rx="2" stroke={color} strokeWidth="2" />
<circle cx="12" cy="18" r="1" fill={color} />
<path d="M9 7H15M9 10H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
</svg>
);

// ===== VERIFIED SEAL =====
const VERIFIED_SEAL_PATH = "M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z";
const VERIFIED_CHECK_PATH = "M13.6 20.4L17.9 24.7L26.4 15.9";

const VerifiedSeal = ({ size = 16, variant = "white-on-blue", animated = false, strokeWidth = 2.2 }: { size?: number; variant?: "white-on-blue" | "blue-on-white"; animated?: boolean; strokeWidth?: number }) => {
const wrapRef = useRef<HTMLSpanElement>(null);
const sealRef = useRef<SVGPathElement>(null);
const checkRef = useRef<SVGPathElement>(null);
const ringRef = useRef<SVGCircleElement>(null);
const sealFill = variant === "white-on-blue" ? WHITE : BLUE;
const checkColor = variant === "white-on-blue" ? BLUE : WHITE;
useEffect(() => {
if (!animated || !wrapRef.current) return;
const ctx = gsap.context(() => {
gsap.set(wrapRef.current, { scale: 0, opacity: 0, rotate: -40 });
gsap.set(checkRef.current, { strokeDasharray: 40, strokeDashoffset: 40, opacity: 0 });
gsap.set(ringRef.current, { scale: 0.4, opacity: 0.55, transformOrigin: "50% 50%" });
const tl = gsap.timeline();
tl.to(ringRef.current, { scale: 2, opacity: 0, duration: 0.9, ease: "power2.out" }, 0)
.to(wrapRef.current, { scale: 1, opacity: 1, rotate: 0, duration: 0.55, ease: "back.out(2.2)" }, 0.05)
.to(sealRef.current, { rotate: 8, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: "50% 50%", ease: "sine.inOut" }, 0.35)
.to(checkRef.current, { opacity: 1, duration: 0.05 }, 0.4)
.to(checkRef.current, { strokeDashoffset: 0, duration: 0.45, ease: "power3.out" }, 0.42);
}, wrapRef);
return () => ctx.revert();
}, [animated]);
return (
<span ref={wrapRef} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginLeft: 4, verticalAlign: "middle", lineHeight: 0 }}>
<svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block", overflow: "visible" }}>
<circle ref={ringRef} cx="20" cy="20" r="18" fill="none" stroke={sealFill} strokeWidth="2" opacity={animated ? 0.5 : 0} />
<path ref={sealRef} fill={sealFill} d={VERIFIED_SEAL_PATH} />
<path ref={checkRef} d={VERIFIED_CHECK_PATH} fill="none" stroke={checkColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
</svg>
</span>
);
};

const RealInstagramBadge = VerifiedSeal;

const appealStatusMeta = (status?: string) => {
if (status === "resolved") return { label: "SELESAI", bg: BLACK, text: WHITE, border: BLACK };
if (status === "closed") return { label: "DITOLAK", bg: BLUE, text: WHITE, border: BLUE };
if (status === "active") return { label: "ACTIVE", bg: RED, text: WHITE, border: RED };
return { label: "WAITING", bg: LIME, text: BLACK, border: LIME };
};

const TypingBubble = ({ name }: { name: string }) => {
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
if (!ref.current) return;
const tw = gsap.fromTo(ref.current, { opacity: 0, y: 8, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "back.out(1.8)" });
return () => { tw.kill(); };
}, [name]);
return (
<div ref={ref} style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 8 }}>
<div style={{ backgroundColor: "#f4f4f5", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 16, padding: "10px 14px", display: "flex", gap: 4 }}>
<span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: BLUE, animation: "blinking-dot 1.4s infinite" }} />
<span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: BLUE, animation: "blinking-dot 1.4s infinite 0.2s" }} />
<span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: BLUE, animation: "blinking-dot 1.4s infinite 0.4s" }} />
</div>
<span style={{ fontSize: 11, fontStyle: "italic", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY }}>{name} sedang mengetik...</span>
</div>
);
};

const UserPresenceStatus = ({ userId, light = true }: { userId?: string; light?: boolean }) => {
const [online, setOnline] = useState<boolean | null>(null);
useEffect(() => {
if (!db || !userId) { setOnline(null); return; }
const unsub = onSnapshot(doc(db, "users", userId), (snap: any) => {
if (snap.exists()) {
setOnline(snap.data().online === true);
} else {
setOnline(false);
}
}, () => setOnline(false));
return () => unsub();
}, [userId]);
if (online === null) return null;
return (
<div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, fontFamily: FONT_FAMILY, color: light ? WHITE : BLUE }}>
<span style={{ width: 8, height: 8, borderRadius: "50%", border: "none", display: "inline-block", backgroundColor: online ? GREEN : "#9ca3af", animation: "blinking-dot 1.4s ease-in-out infinite" }} />
{online ? "Online" : "Offline"}
</div>
);
};

const AdminPresenceStatus = ({ light = true }: { light?: boolean }) => {
const [online, setOnline] = useState<boolean | null>(null);
useEffect(() => {
if (!db) return;
const unsub = onSnapshot(query(collection(db, "users"), where("email", "==", ADMIN_EMAIL), limit(1)), (s: any) => {
setOnline(!s.empty && s.docs[0].data().online === true);
}, () => setOnline(false));
return () => unsub();
}, []);
if (online === null) return null;
return (
<div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, fontFamily: FONT_FAMILY, color: light ? WHITE : BLUE }}>
<span style={{ width: 8, height: 8, borderRadius: "50%", border: "none", display: "inline-block", backgroundColor: online ? WHITE : BLACK, animation: "blinking-dot 1.4s ease-in-out infinite" }} />
{online ? "Admin Online" : "Admin Offline"}
</div>
);
};

const useRealtimeTypingLivechat = (db: any, ticketId: string | undefined, currentUserId: string | undefined) => {
const [typingName, setTypingName] = useState<string | null>(null);
useEffect(() => {
if (!db || !ticketId) { setTypingName(null); return; }
const unsub = onSnapshot(doc(db, "livechat_tickets", ticketId), (snap: any) => {
if (!snap.exists()) { setTypingName(null); return; }
const d = snap.data();
if (d.typing && d.typingUserId && d.typingUserId !== currentUserId) {
setTypingName(d.typingUserName || "Someone");
} else {
setTypingName(null);
}
});
return () => unsub();
}, [db, ticketId, currentUserId]);
return typingName;
};

const useRealtimeTypingAppeal = (db: any, ticketId: string | undefined, currentUserId: string | undefined) => {
const [typingName, setTypingName] = useState<string | null>(null);
useEffect(() => {
if (!db || !ticketId) { setTypingName(null); return; }
const unsub = onSnapshot(doc(db, "appeal_tickets", ticketId), (snap: any) => {
if (!snap.exists()) { setTypingName(null); return; }
const d = snap.data();
if (d.typing && d.typingUserId && d.typingUserId !== currentUserId) {
setTypingName(d.typingUserName || "Someone");
} else {
setTypingName(null);
}
});
return () => unsub();
}, [db, ticketId, currentUserId]);
return typingName;
};

const AppealSystemNote = ({ status }: { status: string }) => {
const isResolved = status === "resolved";
return (
<div style={{ alignSelf: "center", maxWidth: "92%", textAlign: "center", backgroundColor: isResolved ? BLACK : BLUE, color: WHITE, border: `1.5px solid ${isResolved ? BLACK : BLUE}`, borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 700, fontFamily: FONT_FAMILY, lineHeight: 1.5 }}>
{isResolved ? "Banding telah DITERIMA & SELESAI diproses oleh admin." : "Banding telah DITOLAK oleh admin."}
<div style={{ fontSize: 11, fontWeight: 600, opacity: 0.85, marginTop: 4 }}>Pesan dari sistem • Anda dapat mengajukan banding baru.</div>
</div>
);
};

const VerifiedBadgeWhite = ({ size = 16 }: { size?: number }) => (
<VerifiedSeal size={size} variant="white-on-blue" />
);
const VerifiedBadgeBlue = ({ size = 16 }: { size?: number }) => (
<VerifiedSeal size={size} variant="blue-on-white" />
);
const StabiloBadge = ({ label, bg, text, border, size = "sm" }: { label: string; bg: string; text: string; border: string; size?: "sm" | "md" }) => {
const isSmall = size === "sm";
return (
<span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: isSmall ? "3px 9px" : "4px 11px", borderRadius: "4px", border: `1.5px solid ${border}`, backgroundColor: bg, color: text, fontSize: isSmall ? "10px" : "11px", fontWeight: 800, letterSpacing: "0.6px", textTransform: "uppercase", fontFamily: FONT_FAMILY, lineHeight: 1.3, whiteSpace: "nowrap" }}>{label}</span>
);
};
const footerLinks = [
{ title: "Get in Touch", links: ["Contact Us", "Instagram", "Live Chat"] },
{ title: "Product", links: ["Shop", "Note", "Calendar", "Blog", "Donation", "Community", "Live Chat Agent", "Stories"] },
{ title: "Attention", links: ["Privacy Policy", "Terms & Conditions", "About Us", "Terms of Use", "Cookies Policy", "Help Center"] },
];
interface Ticket { id: string; userId: string; userName: string; userEmail: string; userPhoto?: string; agentId?: string; agentName?: string; status: "waiting" | "active" | "resolved" | "closed"; topic: string; createdAt: any; lastMessage?: string; lastMessageTime?: any; lastMessageSender?: string; unreadCount: number; typing: boolean; typingUserId?: string | null; typingUserName?: string | null; isAnnouncement?: boolean; isBroadcast?: boolean; isBanned?: boolean; banReason?: string; banMessage?: string; }
interface ChatMessage { id: string; senderId: string; senderName: string; text: string; timestamp: any; read: boolean; isEncrypted?: boolean; isBotDetected?: boolean; deliveryStatus?: "sending" | "sent" | "delivered" | "read" | "failed"; replyTo?: { messageId: string; senderName: string; text: string } | null; }
interface OnlineUser { uid: string; displayName: string; email: string; photoURL?: string; online: boolean; lastSeen?: any; isAgent?: boolean; isAnonymous?: boolean; }
interface LastMessagePreview { text: string; senderName: string; timestamp: any; isFromAgent: boolean; }
interface TourStep { target: string; title: string; content: string; position?: "top" | "bottom" | "left" | "right"; isLoginStep?: boolean; }
interface AppealMessage { id: string; senderId: string; senderName: string; text: string; timestamp: any; read: boolean; isEncrypted?: boolean; deliveryStatus?: "sending" | "sent" | "delivered" | "read" | "failed"; replyTo?: { messageId: string; senderName: string; text: string } | null; }
interface AppealTicket { id: string; userId: string; userName: string; userEmail: string; userPhoto?: string; agentId?: string; agentName?: string; status: "waiting" | "active" | "resolved" | "closed"; topic: string; banReason: string; banMessage: string; createdAt: any; lastMessage?: string; lastMessageTime?: any; lastMessageSender?: string; unreadCount: number; typing: boolean; typingUserId?: string | null; typingUserName?: string | null; }
interface PasskeyRecord { id: string; credentialId: string; name: string; createdAt: number; transports?: string[]; }
interface AccountStatusInfo { isBanned: boolean; reason: string; message: string; canCreateTicket: boolean; canSendMessage: boolean; }

const generateRandomTicketId = (createdAt: any): string => {
if (!createdAt) return "#TICKET-000000-0000";
const d = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
const yy = String(d.getFullYear()).slice(-2);
const mm = String(d.getMonth() + 1).padStart(2, "0");
const dd = String(d.getDate()).padStart(2, "0");
const hh = String(d.getHours()).padStart(2, "0");
const min = String(d.getMinutes()).padStart(2, "0");
const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
return `#TICKET-${yy}${mm}${dd}-${hh}${min}-${random}`;
};

// ===== MODULAR GEOMETRIC DESIGN ILLUSTRATION =====
const ModularGeometricDesign = () => {
const containerRef = useRef<HTMLDivElement>(null);

useEffect(() => {
if (!containerRef.current || typeof window === "undefined") return;
const ctx = gsap.context(() => {
const modules = containerRef.current?.querySelectorAll(".geo-module");
if (!modules) return;

gsap.set(modules, { opacity: 0, scale: 0.7, y: 40 });

ScrollTrigger.create({
trigger: containerRef.current,
start: "top 85%",
onEnter: () => {
gsap.to(modules, {
opacity: 1,
scale: 1,
y: 0,
duration: 0.8,
stagger: 0.06,
ease: "back.out(1.4)",
});
},
once: true,
});

modules.forEach((mod, i) => {
gsap.to(mod, {
y: i % 2 === 0 ? -8 : 8,
duration: 3 + (i % 3) * 0.5,
yoyo: true,
repeat: -1,
ease: "sine.inOut",
delay: i * 0.15,
});
});
}, containerRef);

return () => ctx.revert();
}, []);

const moduleBase = {
transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
cursor: "pointer",
};

return (
<div 
ref={containerRef}
style={{
width: "100%",
display: "grid",
gridTemplateColumns: "repeat(12, 1fr)",
gridAutoRows: "minmax(60px, auto)",
gap: "16px",
maxWidth: "1400px",
margin: "60px auto 80px auto",
padding: "0 40px",
boxSizing: "border-box",
}}
>
<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 4",
gridRow: "span 3",
backgroundColor: BLUE,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "240px",
boxShadow: "0 12px 40px rgba(13,60,252,0.25)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 20px 50px rgba(13,60,252,0.35)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(13,60,252,0.25)"; }}
>
<div style={{
position: "absolute",
top: "24px",
left: "24px",
right: "24px",
bottom: "24px",
display: "flex",
flexDirection: "column",
justifyContent: "space-between",
}}>
<div style={{
width: "48px",
height: "48px",
borderRadius: "12px",
backgroundColor: WHITE,
display: "flex",
alignItems: "center",
justifyContent: "center",
}}>
<div style={{
width: "20px",
height: "20px",
borderRadius: "50%",
backgroundColor: BLUE,
}} />
</div>
<div>
<div style={{
fontSize: "14px",
fontWeight: 700,
color: WHITE,
opacity: 0.8,
fontFamily: FONT_FAMILY,
letterSpacing: "0.1em",
textTransform: "uppercase",
marginBottom: "8px",
}}>Module 01</div>
<div style={{
fontSize: "28px",
fontWeight: 800,
color: WHITE,
fontFamily: FONT_FAMILY,
letterSpacing: "-0.02em",
lineHeight: 1.1,
}}>Design</div>
</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 4",
gridRow: "span 2",
backgroundColor: LIME,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
boxShadow: "0 12px 40px rgba(227,251,150,0.3)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; }}
>
<div style={{
position: "absolute",
inset: 0,
display: "flex",
alignItems: "center",
justifyContent: "center",
}}>
<div style={{
display: "grid",
gridTemplateColumns: "repeat(3, 1fr)",
gap: "8px",
}}>
{[0,1,2,3,4,5,6,7,8].map((i) => (
<div key={i} style={{
width: "20px",
height: "20px",
borderRadius: "4px",
backgroundColor: i % 2 === 0 ? BLACK : BLUE,
opacity: 0.85,
}} />
))}
</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 4",
gridRow: "span 3",
backgroundColor: BLACK,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "240px",
boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; }}
>
<svg 
viewBox="0 0 200 200" 
style={{ 
position: "absolute", 
inset: 0, 
width: "100%", 
height: "100%",
}}
>
<circle cx="100" cy="100" r="60" fill="none" stroke={WHITE} strokeWidth="2" opacity="0.3" />
<circle cx="100" cy="100" r="40" fill="none" stroke={LIME} strokeWidth="2" opacity="0.6" />
<circle cx="100" cy="100" r="20" fill={BLUE} />
<line x1="40" y1="100" x2="160" y2="100" stroke={WHITE} strokeWidth="1" opacity="0.3" />
<line x1="100" y1="40" x2="100" y2="160" stroke={WHITE} strokeWidth="1" opacity="0.3" />
</svg>
<div style={{
position: "absolute",
bottom: "24px",
left: "24px",
color: WHITE,
fontFamily: FONT_FAMILY,
}}>
<div style={{ fontSize: "12px", fontWeight: 700, opacity: 0.6, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>Module 03</div>
<div style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.02em" }}>System</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 2",
backgroundColor: WHITE,
border: `2px solid ${BLUE}`,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
}}
onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BLUE; const svgs = e.currentTarget.querySelectorAll("svg *"); svgs.forEach((s: any) => { if (s.getAttribute("stroke") === BLUE) s.setAttribute("stroke", WHITE); if (s.getAttribute("fill") === BLUE) s.setAttribute("fill", WHITE); }); }}
onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = WHITE; const svgs = e.currentTarget.querySelectorAll("svg *"); svgs.forEach((s: any) => { if (s.getAttribute("stroke") === WHITE) s.setAttribute("stroke", BLUE); if (s.getAttribute("fill") === WHITE) s.setAttribute("fill", BLUE); }); }}
>
<svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", padding: "24px", boxSizing: "border-box" }}>
<polygon points="50,15 85,75 15,75" fill="none" stroke={BLUE} strokeWidth="3" strokeLinejoin="round" />
<circle cx="50" cy="55" r="8" fill={BLUE} />
</svg>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 3",
backgroundColor: BLUE,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "240px",
boxShadow: "0 12px 40px rgba(13,60,252,0.25)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px) scale(1.02)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; }}
>
<div style={{
position: "absolute",
inset: 0,
display: "grid",
gridTemplateColumns: "repeat(2, 1fr)",
gridTemplateRows: "repeat(2, 1fr)",
gap: "12px",
padding: "24px",
}}>
<div style={{ backgroundColor: WHITE, borderRadius: "16px" }} />
<div style={{ backgroundColor: LIME, borderRadius: "16px" }} />
<div style={{ backgroundColor: LIME, borderRadius: "16px" }} />
<div style={{ backgroundColor: WHITE, borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
<div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: BLUE }} />
</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 2",
backgroundColor: WHITE,
border: `2px solid ${BLACK}`,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
}}
onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BLACK; }}
onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = WHITE; }}
>
<div style={{
position: "absolute",
inset: 0,
display: "flex",
alignItems: "center",
justifyContent: "center",
}}>
<div style={{
display: "flex",
gap: "6px",
}}>
{[0,1,2,3,4].map((i) => (
<div key={i} style={{
width: "8px",
height: `${40 + i * 15}px`,
backgroundColor: i === 2 ? BLUE : BLACK,
borderRadius: "4px",
}} />
))}
</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 1",
backgroundColor: LIME,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "80px",
display: "flex",
alignItems: "center",
padding: "0 24px",
boxShadow: "0 8px 24px rgba(227,251,150,0.3)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateX(4px)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateX(0)"; }}
>
<div style={{
fontSize: "18px",
fontWeight: 800,
color: BLACK,
fontFamily: FONT_FAMILY,
letterSpacing: "-0.02em",
}}>MODULAR</div>
<div style={{
marginLeft: "auto",
width: "32px",
height: "32px",
borderRadius: "50%",
backgroundColor: BLACK,
display: "flex",
alignItems: "center",
justifyContent: "center",
}}>
<ArrowRightIcon size={16} color={LIME} />
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 6",
gridRow: "span 2",
backgroundColor: BLACK,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
>
<svg viewBox="0 0 400 160" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
<defs>
<pattern id="grid-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
<path d="M 20 0 L 0 0 0 20" fill="none" stroke={WHITE} strokeWidth="0.5" opacity="0.15" />
</pattern>
</defs>
<rect width="400" height="160" fill="url(#grid-pattern)" />
<circle cx="80" cy="80" r="40" fill={BLUE} />
<circle cx="80" cy="80" r="25" fill={LIME} />
<rect x="160" y="40" width="80" height="80" fill={WHITE} opacity="0.9" />
<rect x="175" y="55" width="50" height="50" fill={BLUE} />
<polygon points="320,40 360,120 280,120" fill={LIME} />
</svg>
<div style={{
position: "absolute",
bottom: "20px",
left: "24px",
color: WHITE,
fontFamily: FONT_FAMILY,
}}>
<div style={{ fontSize: "11px", fontWeight: 700, opacity: 0.6, letterSpacing: "0.15em", textTransform: "uppercase" }}>Geometric</div>
<div style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "-0.02em" }}>Composition</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 2",
backgroundColor: WHITE,
border: `2px solid ${BLUE}`,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
display: "flex",
alignItems: "center",
justifyContent: "center",
}}
onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = BLUE; const inner = e.currentTarget.querySelector(".inner-circle") as HTMLElement; if (inner) inner.style.backgroundColor = WHITE; const text = e.currentTarget.querySelector(".inner-text") as HTMLElement; if (text) text.style.color = WHITE; }}
onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = WHITE; const inner = e.currentTarget.querySelector(".inner-circle") as HTMLElement; if (inner) inner.style.backgroundColor = BLUE; const text = e.currentTarget.querySelector(".inner-text") as HTMLElement; if (text) text.style.color = BLUE; }}
>
<div style={{ textAlign: "center" }}>
<div 
className="inner-circle"
style={{
width: "80px",
height: "80px",
borderRadius: "50%",
backgroundColor: BLUE,
margin: "0 auto 12px",
display: "flex",
alignItems: "center",
justifyContent: "center",
transition: "background-color 0.3s ease",
}}
>
<div style={{
width: "30px",
height: "30px",
borderRadius: "50%",
backgroundColor: WHITE,
}} />
</div>
<div 
className="inner-text"
style={{
fontSize: "13px",
fontWeight: 800,
color: BLUE,
fontFamily: FONT_FAMILY,
letterSpacing: "0.1em",
textTransform: "uppercase",
transition: "color 0.3s ease",
}}>Circle</div>
</div>
</div>

<div 
className="geo-module"
style={{
...moduleBase,
gridColumn: "span 3",
gridRow: "span 2",
backgroundColor: BLUE,
borderRadius: "24px",
position: "relative",
overflow: "hidden",
minHeight: "160px",
boxShadow: "0 12px 40px rgba(13,60,252,0.25)",
display: "flex",
alignItems: "center",
justifyContent: "center",
}}
onMouseEnter={(e) => { e.currentTarget.style.transform = "rotate(2deg) scale(1.02)"; }}
onMouseLeave={(e) => { e.currentTarget.style.transform = "rotate(0) scale(1)"; }}
>
<svg viewBox="0 0 120 120" style={{ width: "70%", height: "70%" }}>
<rect x="20" y="20" width="40" height="40" fill={WHITE} rx="4" />
<rect x="60" y="60" width="40" height="40" fill={LIME} rx="4" />
<rect x="60" y="20" width="40" height="40" fill={WHITE} opacity="0.5" rx="4" />
<rect x="20" y="60" width="40" height="40" fill={LIME} opacity="0.5" rx="4" />
</svg>
</div>
</div>
);
};

// ===== ACHIEVEMENTS SECTION - NEW =====
const AchievementsSection = () => {
const sectionRef = useRef<HTMLDivElement>(null);
const titleRef = useRef<HTMLDivElement>(null);

useEffect(() => {
if (!sectionRef.current || typeof window === "undefined") return;
const ctx = gsap.context(() => {
gsap.fromTo(sectionRef.current, 
{ opacity: 0, y: 60 },
{ 
opacity: 1, 
y: 0, 
duration: 1, 
ease: "power3.out",
scrollTrigger: {
trigger: sectionRef.current,
start: "top 85%",
toggleActions: "play none none reverse",
}
}
);
}, sectionRef);
return () => ctx.revert();
}, []);

return (
<div 
ref={sectionRef}
style={{ 
width: "100%", 
backgroundColor: WHITE, 
borderRadius: "32px", 
padding: "60px 50px", 
marginTop: "40px",
marginBottom: "20px",
boxSizing: "border-box",
border: `2px solid ${BLUE}`,
position: "relative",
overflow: "hidden",
}}
>
{/* Background decorative elements */}
<div style={{
position: "absolute",
top: "-80px",
right: "-80px",
width: "300px",
height: "300px",
borderRadius: "50%",
backgroundColor: `${BLUE}08`,
pointerEvents: "none",
}} />
<div style={{
position: "absolute",
bottom: "-60px",
left: "-60px",
width: "200px",
height: "200px",
borderRadius: "50%",
backgroundColor: `${LIME}30`,
pointerEvents: "none",
}} />

<div style={{ 
display: "flex", 
alignItems: "center", 
justifyContent: "space-between", 
gap: "40px",
flexWrap: "wrap",
position: "relative",
zIndex: 1,
}}>
{/* LEFT: Title with arrow */}
<div ref={titleRef} style={{ display: "flex", alignItems: "center", gap: "24px", flex: "1 1 auto", minWidth: "300px" }}>
<div style={{
fontSize: "50px",
fontWeight: 700,
color: BLUE,
fontFamily: FONT_FAMILY,
letterSpacing: "-0.03em",
lineHeight: 1.05,
margin: 0,
}}>
Achievements in<br />2024 — 2026
</div>
<div style={{
display: "flex",
alignItems: "center",
justifyContent: "center",
width: "80px",
height: "80px",
borderRadius: "50%",
backgroundColor: BLUE,
flexShrink: 0,
boxShadow: "0 8px 24px rgba(13,60,252,0.3)",
}}>
<svg width="40" height="40" viewBox="0 0 24 24" fill="none">
<path d="M5 12H19M19 12L13 6M19 12L13 18" stroke={WHITE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
</svg>
</div>
</div>

{/* RIGHT: Stats */}
<div style={{ display: "flex", gap: "40px", flexWrap: "wrap" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<div style={{ 
fontSize: "48px", 
fontWeight: 800, 
color: BLUE, 
fontFamily: FONT_FAMILY, 
letterSpacing: "-0.03em",
lineHeight: 1,
}}>10K+</div>
<div style={{ 
fontSize: "12px", 
fontWeight: 700, 
color: BLUE, 
opacity: 0.7,
fontFamily: FONT_FAMILY,
textTransform: "uppercase",
letterSpacing: "0.1em",
}}>Active Users</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<div style={{ 
fontSize: "48px", 
fontWeight: 800, 
color: BLUE, 
fontFamily: FONT_FAMILY, 
letterSpacing: "-0.03em",
lineHeight: 1,
}}>50+</div>
<div style={{ 
fontSize: "12px", 
fontWeight: 700, 
color: BLUE, 
opacity: 0.7,
fontFamily: FONT_FAMILY,
textTransform: "uppercase",
letterSpacing: "0.1em",
}}>Products</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<div style={{ 
fontSize: "48px", 
fontWeight: 800, 
color: BLUE, 
fontFamily: FONT_FAMILY, 
letterSpacing: "-0.03em",
lineHeight: 1,
}}>99%</div>
<div style={{ 
fontSize: "12px", 
fontWeight: 700, 
color: BLUE, 
opacity: 0.7,
fontFamily: FONT_FAMILY,
textTransform: "uppercase",
letterSpacing: "0.1em",
}}>Satisfaction</div>
</div>
</div>
</div>
</div>
);
};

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
gsap.to(fullPageRef.current, { opacity: 0, y: 40, duration: 0.4, ease: "power3.in", onComplete: () => { setIsClosing(false); onClose(); } });
};
if (!open) return null;
return (
<>
{(phase === "loading" || phase === "expand") && <div onClick={handleClose} style={{ position: "fixed", inset: 0, zIndex: 9700, background: "rgba(0,0,0,0.25)", pointerEvents: "auto" }} />}
{(phase === "loading" || phase === "expand") && anchorRect && (
<div ref={panelRef} style={{ position: "fixed", top: anchorRect.top, left: anchorRect.left, width: anchorRect.width, height: anchorRect.height, backgroundColor: BLUE, border: `2px solid ${WHITE}`, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(13,60,252,0.55)", zIndex: 9800, pointerEvents: "auto", overflow: "hidden" }}>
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
<div ref={fullPageRef} style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", backgroundColor: BLUE, zIndex: 9799, display: phase === "fullpage" ? "flex" : "none", flexDirection: "column", fontFamily: FONT_FAMILY, color: WHITE, overflow: "hidden", opacity: 0 }}>
<div style={{ padding: "24px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<VerifiedSeal size={32} variant="white-on-blue" animated={true} />
<span style={{ fontSize: "28px", fontWeight: 800, color: WHITE, letterSpacing: "-0.02em" }}>Verified</span>
</div>
<button onClick={handleClose} onMouseEnter={handleIconEnter} onMouseLeave={handleIconLeave} disabled={isClosing} style={{ background: WHITE, border: "none", color: BLUE, borderRadius: "50%", width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", cursor: isClosing ? "not-allowed" : "pointer" }}>
<div ref={closeIconRef} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><PlusIcon size={26} color={BLUE} /></div>
</button>
</div>
<div style={{ flex: 1, padding: "20px 40px", display: "flex", flexDirection: "column", overflowY: "auto", gap: "24px" }}>
<div style={{ backgroundColor: WHITE, borderRadius: "24px", padding: "32px", display: "flex", flexDirection: "column", gap: "16px", maxWidth: "900px", boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
<h2 style={{ fontSize: "48px", fontWeight: 800, margin: 0, color: BLUE, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Farid Ardiansyah</h2>
<p style={{ fontSize: "16px", fontWeight: 500, margin: 0, color: BLUE, lineHeight: 1.6, maxWidth: "700px", opacity: 0.9 }}>Website ini dibangun dan dikembangkan oleh Farid Ardiansyah. Verified developer & owner of Menuru. Semua fitur, sistem, dan infrastruktur di platform ini dikelola secara langsung.</p>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<a href={FARID_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 22px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", textDecoration: "none", fontSize: "14px", fontWeight: 800, letterSpacing: "0.02em" }}>Kunjungi Portofolio<NorthEastArrow size={16} color={WHITE} /></a>
<a href={`mailto:${OWNER_EMAIL}`} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "12px 22px", backgroundColor: "transparent", border: `2px solid ${BLUE}`, color: BLUE, borderRadius: "10px", textDecoration: "none", fontSize: "14px", fontWeight: 800, letterSpacing: "0.02em" }}>Hubungi Email</a>
</div>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", maxWidth: "900px" }}>
{[{ label: "Nama", value: OWNER_NAME },{ label: "Email", value: OWNER_EMAIL },{ label: "Peran", value: "Founder & Developer" },{ label: "Status", value: "Verified" }].map((item, i) => (
<div key={i} style={{ backgroundColor: WHITE, borderRadius: "16px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "6px", boxShadow: "0 6px 20px rgba(0,0,0,0.12)" }}>
<span style={{ fontSize: "11px", fontWeight: 800, letterSpacing: "0.8px", textTransform: "uppercase", color: BLUE, opacity: 0.6 }}>{item.label}</span>
<span style={{ fontSize: "16px", fontWeight: 700, color: BLUE, wordBreak: "break-word" }}>{item.value}</span>
</div>
))}
</div>
<div style={{ marginTop: "auto", paddingTop: "20px", width: "100%", overflow: "hidden", textAlign: "left", lineHeight: 0.85 }}>
<span style={{ fontFamily: FONT_FAMILY, fontSize: "450px", fontWeight: 400, color: WHITE, letterSpacing: "-0.05em", lineHeight: 0.85, display: "block", userSelect: "none", whiteSpace: "nowrap" }}>Menuru</span>
</div>
<div style={{ width: "100%", overflow: "hidden", textAlign: "left", lineHeight: 0.85, marginBottom: "20px" }}>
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
<div ref={burstRef} style={{ width: 120, height: 120, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 60px rgba(13,60,252,0.35)" }}>
<VerifiedSeal size={72} variant="blue-on-white" animated={true} strokeWidth={2} />
</div>
</div>
)}
<FaridVerifiedPanel open={showPanel} anchorRect={anchorRect} onClose={() => setShowPanel(false)} />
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
<div style={{ flex: "0 0 auto", minWidth: "200px", display: "flex", flexDirection: "column", gap: "16px" }}>
<a href={STORE_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", cursor: "pointer", padding: "14px 22px", backgroundColor: RED, borderRadius: "12px", boxShadow: "0 6px 24px rgba(220,38,38,0.35)", pointerEvents: "auto" }}>
<WindowsIcon size={24} color={WHITE} />
<span style={{ fontFamily: FONT_FAMILY, fontSize: "18px", fontWeight: 700, color: WHITE, letterSpacing: "-0.01em", lineHeight: 1.2, whiteSpace: "nowrap" }}>Download for Windows</span>
</a>
{/* ===== NEW: ACHIEVEMENTS BOX - BG PUTIH TEKS BIRU ===== */}
<div style={{
display: "flex",
alignItems: "center",
gap: "16px",
backgroundColor: WHITE,
borderRadius: "16px",
padding: "20px 24px",
boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
minWidth: "320px",
}}>
<div style={{
fontSize: "50px",
fontWeight: 700,
color: BLUE,
fontFamily: FONT_FAMILY,
letterSpacing: "-0.03em",
lineHeight: 1,
margin: 0,
flex: 1,
}}>
Achievements<br />in 2024 — 2026
</div>
<div style={{
display: "flex",
alignItems: "center",
justifyContent: "center",
width: "60px",
height: "60px",
borderRadius: "50%",
backgroundColor: BLUE,
flexShrink: 0,
boxShadow: "0 6px 18px rgba(13,60,252,0.35)",
}}>
<svg width="30" height="30" viewBox="0 0 24 24" fill="none">
<path d="M5 12H19M19 12L13 6M19 12L13 18" stroke={WHITE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
</svg>
</div>
</div>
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

const PanelItem = ({ icon, title, description, linkHref = "#" }: { icon: React.ReactNode; title: string; description: string; linkHref?: string }) => (
<Link href={linkHref} style={{ textDecoration: "none", display: "block" }}>
<div style={{ 
display: "flex", 
alignItems: "center", 
gap: "14px", 
backgroundColor: WHITE, 
border: `1.5px solid ${BLUE}20`, 
borderRadius: "12px", 
padding: "14px 16px", 
cursor: "pointer",
transition: "all 0.2s ease",
boxShadow: "0 2px 8px rgba(13,60,252,0.08)"
}}
onMouseEnter={(e) => {
e.currentTarget.style.backgroundColor = BLUE;
e.currentTarget.style.borderColor = BLUE;
const texts = e.currentTarget.querySelectorAll("[data-text]");
texts.forEach((t: any) => { t.style.color = WHITE; });
const iconWrap = e.currentTarget.querySelector("[data-icon-wrap]") as HTMLElement;
if (iconWrap) { iconWrap.style.backgroundColor = WHITE; }
const iconSvg = e.currentTarget.querySelector("[data-icon-svg]") as HTMLElement;
if (iconSvg) { iconSvg.style.color = BLUE; }
const arrow = e.currentTarget.querySelector("[data-arrow]") as HTMLElement;
if (arrow) { arrow.style.color = WHITE; }
}}
onMouseLeave={(e) => {
e.currentTarget.style.backgroundColor = WHITE;
e.currentTarget.style.borderColor = `${BLUE}20`;
const texts = e.currentTarget.querySelectorAll("[data-text]");
texts.forEach((t: any) => { t.style.color = BLUE; });
const iconWrap = e.currentTarget.querySelector("[data-icon-wrap]") as HTMLElement;
if (iconWrap) { iconWrap.style.backgroundColor = BLUE; }
const iconSvg = e.currentTarget.querySelector("[data-icon-svg]") as HTMLElement;
if (iconSvg) { iconSvg.style.color = WHITE; }
const arrow = e.currentTarget.querySelector("[data-arrow]") as HTMLElement;
if (arrow) { arrow.style.color = BLUE; }
}}
>
<div data-icon-wrap style={{ 
width: "44px", 
height: "44px", 
borderRadius: "10px", 
backgroundColor: BLUE, 
display: "flex", 
alignItems: "center", 
justifyContent: "center", 
flexShrink: 0,
transition: "background-color 0.2s ease"
}}>
<div data-icon-svg style={{ display: "flex", alignItems: "center", justifyContent: "center", color: WHITE, transition: "color 0.2s ease" }}>
{icon}
</div>
</div>
<div style={{ flex: 1, minWidth: 0 }}>
<div data-text style={{ 
fontSize: "15px", 
fontWeight: 700, 
color: BLUE, 
fontFamily: FONT_FAMILY, 
marginBottom: "2px",
transition: "color 0.2s ease"
}}>{title}</div>
<div data-text style={{ 
fontSize: "12px", 
color: BLUE, 
opacity: 0.75, 
fontFamily: FONT_FAMILY, 
lineHeight: 1.4,
transition: "color 0.2s ease"
}}>{description}</div>
</div>
<div data-arrow style={{ 
display: "flex", 
alignItems: "center", 
justifyContent: "center", 
color: BLUE, 
flexShrink: 0,
transition: "color 0.2s ease"
}}>
<ArrowRightIcon size={30} color="currentColor" />
</div>
</div>
</Link>
);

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
<div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><DocsIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Docs</span></div>
<p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Complete documentation of product guides, API, and Menuru tutorials.</p>
</div>
<PanelItem 
icon={<DocsIcon size={22} color={WHITE} />} 
title="Documentation" 
description="Product guides, API references, and tutorials" 
linkHref="/docs"
/>
<div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "12px", marginBottom: "8px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><BrandIcon size={22} color={titleTextColor} /><span style={{ fontSize: "16px", fontWeight: 700, fontFamily: FONT_FAMILY, color: titleTextColor }}>Brand</span></div>
<p style={{ fontSize: "12px", lineHeight: 1.5, color: descriptionTextColor, margin: 0, fontFamily: FONT_FAMILY, maxWidth: "340px" }}>Visual assets, logos, and Menuru brand identity guidelines.</p>
</div>
<PanelItem 
icon={<BrandIcon size={22} color={WHITE} />} 
title="Brand Assets" 
description="Logos, visual identity, and brand guidelines" 
linkHref="/brand"
/>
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

// ===== GOOGLE AUTH TAB =====
const GoogleAuthenticatorTab = ({ user, db }: { user: any; db: any }) => {
const [step, setStep] = useState<"loading" | "intro" | "install" | "setup" | "verify" | "success" | "active" | "disable">("loading");
const [secret, setSecret] = useState<string>("");
const [otpUri, setOtpUri] = useState<string>("");
const [token, setToken] = useState<string>("");
const [error, setError] = useState<string>("");
const [busy, setBusy] = useState(false);
const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
const [enabled, setEnabled] = useState(false);
const [currentCodePreview, setCurrentCodePreview] = useState<string>("");
const [countdown, setCountdown] = useState(30);
const [showSecret, setShowSecret] = useState(false);
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
let active = true;
(async () => {
if (!user || !db) { setStep("intro"); return; }
try {
const snap = await getDoc(doc(db, "users", user.uid));
if (snap.exists()) {
const d = snap.data();
if (d.twoFactorEnabled === true && d.totpSecret) { setEnabled(true); setSecret(d.totpSecret); setRecoveryCodes(Array.isArray(d.totpRecoveryCodes) ? d.totpRecoveryCodes : []); if (active) setStep("active"); return; }
}
} catch (e) { console.error(e); }
if (active) setStep("intro");
})();
return () => { active = false; };
}, [user, db]);
useEffect(() => { if ((step === "setup" || step === "verify") && !secret) setSecret(generateSecret(20)); }, [step, secret]);
useEffect(() => { if (!secret) return; setOtpUri(buildOtpAuthUri(secret, user?.email || user?.displayName || "user", SECURITY_ISSUER)); }, [secret, user]);
useEffect(() => {
if (step !== "active" && step !== "setup" && step !== "verify") return;
if (!secret) return;
let mounted = true;
const tick = async () => { try { const code = await totp(secret); if (mounted) setCurrentCodePreview(code); } catch {} const remaining = 30 - (Math.floor(Date.now() / 1000) % 30); if (mounted) setCountdown(remaining); };
tick();
const int = setInterval(tick, 1000);
return () => { mounted = false; clearInterval(int); };
}, [step, secret]);
useEffect(() => { if (ref.current) gsap.fromTo(ref.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }); }, [step]);
const handleVerify = async () => {
if (!user || !db || !secret) return;
if (!/^\d{6}$/.test(token.replace(/\s+/g, ""))) { setError("Kode harus 6 digit angka."); return; }
setBusy(true); setError("");
try {
const ok = await verifyTotp(secret, token);
if (!ok) { setError("Kode OTP salah atau kadaluarsa."); setBusy(false); return; }
const codes = generateRecoveryCodes(8);
await updateDoc(doc(db, "users", user.uid), { twoFactorEnabled: true, totpSecret: secret, totpRecoveryCodes: codes, twoFactorEnabledAt: serverTimestamp() });
setRecoveryCodes(codes); setEnabled(true); setStep("success");
} catch (e) { console.error(e); setError("Gagal menyimpan pengaturan 2FA."); }
finally { setBusy(false); }
};
const handleDisableVerify = async () => {
if (!user || !db || !secret) return;
if (!/^\d{6}$/.test(token.replace(/\s+/g, ""))) { setError("Kode harus 6 digit angka."); return; }
setBusy(true); setError("");
try {
const ok = await verifyTotp(secret, token);
if (!ok) { setError("Kode OTP salah atau kadaluarsa."); setBusy(false); return; }
await updateDoc(doc(db, "users", user.uid), { twoFactorEnabled: false, totpSecret: "", totpRecoveryCodes: [], twoFactorDisabledAt: serverTimestamp() });
setEnabled(false); setSecret(""); setRecoveryCodes([]); setToken(""); setStep("intro");
} catch (e) { console.error(e); setError("Gagal menonaktifkan 2FA."); }
finally { setBusy(false); }
};
const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); } catch {} };
const inputStyle: React.CSSProperties = { width: "100%", padding: "14px 16px", borderRadius: "10px", border: `2px solid ${BLUE}40`, fontSize: "16px", fontFamily: FONT_FAMILY, outline: "none", color: BLUE, fontWeight: 600, letterSpacing: "0.15em", textAlign: "center", background: WHITE };
const primaryBtn: React.CSSProperties = { padding: "12px 22px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" };
const ghostBtn: React.CSSProperties = { padding: "12px 22px", backgroundColor: "transparent", color: BLUE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" };
const cardStyle: React.CSSProperties = { backgroundColor: "#F0F4FF", borderRadius: "20px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" };
return (
<div ref={ref} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
{step === "loading" && <div style={{ padding: "40px", textAlign: "center", color: BLUE }}>Memuat...</div>}
{step === "intro" && (
<>
<div style={{ ...cardStyle, background: BLUE }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<ShieldLockIcon size={36} color={WHITE} />
<div>
<div style={{ fontSize: "20px", fontWeight: 800, color: WHITE }}>Google Authenticator</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85 }}>Setup sekali, berlaku selamanya</div>
</div>
</div>
<p style={{ margin: 0, color: WHITE, fontSize: "14px", lineHeight: 1.6, opacity: 0.95 }}>
Google Authenticator menambahkan lapisan keamanan ekstra dengan kode 6 digit yang berubah setiap 30 detik.
</p>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" }}>
{!enabled ? (
<button onClick={() => setStep("install")} style={{ ...primaryBtn, backgroundColor: WHITE, color: BLUE }}>Setup Google Authenticator<NorthEastArrow size={16} color={BLUE} /></button>
) : (
<>
<button onClick={() => setStep("active")} style={{ ...primaryBtn, backgroundColor: WHITE, color: BLUE }}>Lihat Status</button>
<button onClick={() => { setToken(""); setError(""); setStep("disable"); }} style={{ ...ghostBtn, borderColor: WHITE, color: WHITE }}>Nonaktifkan</button>
</>
)}
</div>
</div>
<div style={cardStyle}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><TrustIcon size={22} color={BLUE} /><span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Kenapa Google Authenticator?</span></div>
<ul style={{ margin: 0, paddingLeft: "20px", color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>
<li>Kode OTP 6 digit berganti tiap 30 detik.</li>
<li>Bekerja offline, tidak butuh internet.</li>
<li>Standar TOTP (RFC 6238).</li>
<li>Recovery codes sebagai backup.</li>
<li><strong>Setup hanya 1 kali</strong> — permanen sampai dinonaktifkan manual.</li>
</ul>
</div>
<div style={cardStyle}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><ClockIcon size={20} color={BLUE} /><span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Status</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
<span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", backgroundColor: enabled ? GREEN : "#f59e0b" }} />
<span style={{ color: BLUE, fontWeight: 700, fontSize: "14px" }}>{enabled ? "Aktif & Terkunci" : "Belum Aktif"}</span>
</div>
{enabled && currentCodePreview && <div style={{ color: BLUE, fontSize: "13px", opacity: 0.8 }}>Kode saat ini: <strong>{currentCodePreview}</strong> (sisa {countdown}s)</div>}
</div>
</>
)}
{step === "install" && (
<>
<div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}><h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE }}>1. Install Google Authenticator</h3></div>
<div style={cardStyle}>
<p style={{ margin: 0, color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>Unduh <strong>Google Authenticator</strong> dari toko resmi.</p>
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
<a href="https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
<div style={{ backgroundColor: WHITE, border: `2px solid ${BLUE}`, borderRadius: "14px", padding: "16px", display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "12px", color: BLUE, opacity: 0.7, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Android</span>
<span style={{ fontSize: "16px", color: BLUE, fontWeight: 800 }}>Google Play Store</span>
</div>
</a>
<a href="https://apps.apple.com/us/app/google-authenticator/id388497605" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
<div style={{ backgroundColor: WHITE, border: `2px solid ${BLUE}`, borderRadius: "14px", padding: "16px", display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "12px", color: BLUE, opacity: 0.7, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>iOS</span>
<span style={{ fontSize: "16px", color: BLUE, fontWeight: 800 }}>Apple App Store</span>
</div>
</a>
</div>
</div>
<div style={cardStyle}>
<span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Langkah:</span>
<ol style={{ margin: 0, paddingLeft: "20px", color: BLUE, fontSize: "14px", lineHeight: 1.8 }}>
<li>Buka Play Store / App Store.</li>
<li>Cari "Google Authenticator" (Google LLC).</li>
<li>Tap Install, tunggu selesai.</li>
<li>Buka aplikasi.</li>
<li>Kembali ke sini dan lanjutkan.</li>
</ol>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={() => setStep("setup")} style={primaryBtn}>Sudah Install, Lanjut<NorthEastArrow size={16} color={WHITE} /></button>
<button onClick={() => setStep("intro")} style={ghostBtn}>Kembali</button>
</div>
</div>
</>
)}
{step === "setup" && (
<>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE }}>2. Scan QR Code</h3></div>
<div style={cardStyle}>
<p style={{ margin: 0, color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>Buka Google Authenticator → tap <strong>+</strong> → <strong>Scan QR code</strong>.</p>
<div style={{ display: "flex", justifyContent: "center" }}>
{otpUri ? (
<div style={{ backgroundColor: WHITE, padding: "14px", borderRadius: "16px", border: `2px solid ${BLUE}` }}>
<img src={qrImageUrl(otpUri, 240)} alt="QR" width={240} height={240} style={{ display: "block", borderRadius: "8px" }} />
</div>
) : <div style={{ padding: "30px", color: BLUE }}>Membuat QR...</div>}
</div>
</div>
<div style={cardStyle}>
<span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Input manual:</span>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: WHITE, border: `1.5px solid ${BLUE}30`, borderRadius: "10px", padding: "10px 14px", gap: "10px" }}>
<span style={{ fontSize: "12px", color: BLUE, opacity: 0.7, fontWeight: 700 }}>Key</span>
<span style={{ fontSize: "13px", color: BLUE, fontWeight: 800, letterSpacing: "0.1em", wordBreak: "break-all", textAlign: "right" }}>{showSecret ? secret : "•".repeat(secret.length || 16)}</span>
<button onClick={() => setShowSecret((v) => !v)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "12px", fontWeight: 800 }}>{showSecret ? "Sembunyikan" : "Lihat"}</button>
</div>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={() => copy(secret)} style={ghostBtn}>Copy Key</button>
<button onClick={() => setStep("verify")} style={primaryBtn}>Lanjut Verifikasi<NorthEastArrow size={16} color={WHITE} /></button>
</div>
</div>
</>
)}
{step === "verify" && (
<>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE }}>3. Verifikasi OTP</h3></div>
<div style={cardStyle}>
<p style={{ margin: 0, color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>Masukkan kode 6 digit dari Google Authenticator.</p>
<input type="text" value={token} onChange={(e) => setToken(e.target.value.replace(/[^\d\s]/g, "").slice(0, 6))} placeholder="123456" maxLength={6} inputMode="numeric" style={inputStyle} />
{currentCodePreview && <div style={{ color: BLUE, fontSize: "12px", opacity: 0.7, textAlign: "center" }}>Preview: <strong>{currentCodePreview}</strong> — sisa {countdown}s</div>}
{error && <div style={{ color: RED, fontSize: "13px", fontWeight: 700 }}>{error}</div>}
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={handleVerify} disabled={busy || token.length !== 6} style={{ ...primaryBtn, opacity: busy || token.length !== 6 ? 0.6 : 1, cursor: busy || token.length !== 6 ? "not-allowed" : "pointer" }}>{busy ? "Memverifikasi..." : "Verifikasi & Aktifkan"}<CheckIcon size={14} color={WHITE} /></button>
<button onClick={() => { setError(""); setStep("setup"); }} style={ghostBtn}>Kembali</button>
</div>
</div>
</>
)}
{step === "success" && (
<>
<div style={{ ...cardStyle, background: BLUE }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<TrustIcon size={36} color={WHITE} />
<div>
<div style={{ fontSize: "20px", fontWeight: 800, color: WHITE }}>2FA Berhasil Aktif</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85 }}>Simpan recovery codes di tempat aman.</div>
</div>
</div>
</div>
<div style={cardStyle}>
<span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Recovery Codes</span>
<p style={{ margin: 0, color: BLUE, fontSize: "13px", lineHeight: 1.6 }}>Setiap kode hanya bisa dipakai sekali. Simpan di password manager.</p>
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
{recoveryCodes.map((c, i) => (<div key={i} style={{ backgroundColor: WHITE, border: `1.5px solid ${BLUE}`, borderRadius: "10px", padding: "10px 12px", fontSize: "14px", fontWeight: 800, color: BLUE, letterSpacing: "0.08em", fontFamily: "monospace" }}>{c}</div>))}
</div>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={() => copy(recoveryCodes.join("\n"))} style={ghostBtn}>Copy Semua</button>
<button onClick={() => setStep("active")} style={primaryBtn}>Selesai<CheckIcon size={14} color={WHITE} /></button>
</div>
</div>
</>
)}
{step === "active" && (
<>
<div style={{ ...cardStyle, background: BLUE }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<TrustIcon size={36} color={WHITE} />
<div>
<div style={{ fontSize: "20px", fontWeight: 800, color: WHITE }}>2FA Aktif</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85 }}>Setup permanen — 1x saja sampai dinonaktifkan manual.</div>
</div>
</div>
{currentCodePreview && (
<div style={{ backgroundColor: WHITE, borderRadius: "12px", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
<div>
<div style={{ fontSize: "11px", color: BLUE, opacity: 0.6, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>Kode saat ini</div>
<div style={{ fontSize: "28px", fontWeight: 800, color: BLUE, letterSpacing: "0.15em" }}>{currentCodePreview}</div>
</div>
<div style={{ color: BLUE, fontWeight: 800, fontSize: "14px" }}>{countdown}s</div>
</div>
)}
<button onClick={() => { setToken(""); setError(""); setStep("disable"); }} style={{ ...primaryBtn, backgroundColor: WHITE, color: RED }}>Nonaktifkan 2FA</button>
</div>
<div style={cardStyle}>
<span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Recovery Codes ({recoveryCodes.length})</span>
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
{recoveryCodes.map((c, i) => (<div key={i} style={{ backgroundColor: WHITE, border: `1.5px solid ${BLUE}`, borderRadius: "10px", padding: "10px 12px", fontSize: "14px", fontWeight: 800, color: BLUE, letterSpacing: "0.08em", fontFamily: "monospace" }}>{c}</div>))}
</div>
<button onClick={() => copy(recoveryCodes.join("\n"))} style={ghostBtn}>Copy Semua</button>
</div>
</>
)}
{step === "disable" && (
<>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE }}>Nonaktifkan 2FA</h3></div>
<div style={cardStyle}>
<p style={{ margin: 0, color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>Masukkan kode 6 digit untuk konfirmasi nonaktifkan.</p>
<input type="text" value={token} onChange={(e) => setToken(e.target.value.replace(/[^\d\s]/g, "").slice(0, 6))} placeholder="123456" maxLength={6} inputMode="numeric" style={inputStyle} />
{error && <div style={{ color: RED, fontSize: "13px", fontWeight: 700 }}>{error}</div>}
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={handleDisableVerify} disabled={busy || token.length !== 6} style={{ ...primaryBtn, backgroundColor: RED, opacity: busy || token.length !== 6 ? 0.6 : 1, cursor: busy || token.length !== 6 ? "not-allowed" : "pointer" }}>{busy ? "Memproses..." : "Nonaktifkan"}</button>
<button onClick={() => setStep("active")} style={ghostBtn}>Batal</button>
</div>
</div>
</>
)}
</div>
);
};

// ===== PASSKEY TAB =====
const PasskeyTab = ({ user, db }: { user: any; db: any }) => {
const [step, setStep] = useState<"loading" | "intro" | "register" | "done">("loading");
const [passkeys, setPasskeys] = useState<PasskeyRecord[]>([]);
const [error, setError] = useState<string>("");
const [busy, setBusy] = useState(false);
const [deviceName, setDeviceName] = useState<string>("");
const [platformAvailable, setPlatformAvailable] = useState<boolean | null>(null);
const [webAuthnSupported, setWebAuthnSupported] = useState<boolean>(true);
const [registeredCredential, setRegisteredCredential] = useState<string>("");
useEffect(() => {
(async () => {
const supported = supportsWebAuthn();
setWebAuthnSupported(supported);
if (supported) setPlatformAvailable(await platformAuthenticatorAvailable());
if (!user || !db) { setStep("intro"); return; }
try {
const snap = await getDoc(doc(db, "users", user.uid));
if (snap.exists()) { const d = snap.data(); if (Array.isArray(d.passkeys)) setPasskeys(d.passkeys); }
} catch (e) { console.error(e); }
setStep("intro");
})();
}, [user, db]);
const deviceSuggestion = () => {
if (typeof navigator === "undefined") return "My Device";
const ua = navigator.userAgent || "";
if (/iPhone|iPad|iPod/i.test(ua)) return "iPhone / iPad";
if (/Macintosh/i.test(ua)) return "MacBook / iMac";
if (/Android/i.test(ua)) return "Android Device";
if (/Windows/i.test(ua)) return "Windows Laptop";
return "My Device";
};
useEffect(() => { if (!deviceName) setDeviceName(deviceSuggestion()); }, [deviceName]);
const handleRegister = async () => {
if (!user || !db) { setError("Anda harus login dulu."); return; }
if (!supportsWebAuthn()) { setError("Browser tidak mendukung WebAuthn."); return; }
setBusy(true); setError("");
try {
const challenge = randomChallenge(32);
const userId = new TextEncoder().encode(user.uid);
const publicKey: PublicKeyCredentialCreationOptions = {
challenge,
rp: { name: RP_NAME, id: window.location.hostname },
user: { id: userId, name: user.email || user.uid, displayName: user.displayName || user.email || "User" },
pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
timeout: 60000,
attestation: "none",
authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
};
const credential = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential | null;
if (!credential) { setError("Registrasi dibatalkan."); setBusy(false); return; }
const response = credential.response as AuthenticatorAttestationResponse;
const credentialId = bufToB64Url(credential.rawId);
const clientDataJSON = bufToB64Url(response.clientDataJSON);
const attestationObject = bufToB64Url(response.attestationObject);
const transports = (response as any).getTransports ? (response as any).getTransports() : [];
const newPasskey: PasskeyRecord = { id: `pk_${Date.now()}`, credentialId, name: deviceName.trim() || "My Device", createdAt: Date.now(), transports };
const updatedList = [...passkeys, newPasskey];
await updateDoc(doc(db, "users", user.uid), { passkeys: updatedList, passkeyRegisteredAt: serverTimestamp(), lastPasskeyAttestation: { clientDataJSON, attestationObject } });
setPasskeys(updatedList); setRegisteredCredential(credentialId); setStep("done");
} catch (e: any) {
console.error(e);
const msg = e?.message || "";
if (msg.includes("not allowed") || e?.name === "NotAllowedError") setError("Registrasi dibatalkan atau ditolak browser.");
else if (msg.includes("security") || e?.name === "SecurityError") setError("Domain tidak valid untuk WebAuthn. Pastikan akses via https:// atau localhost.");
else setError("Gagal mendaftarkan passkey: " + (msg || "Unknown error"));
} finally { setBusy(false); }
};
const handleRemovePasskey = async (pkId: string) => {
if (!user || !db) return;
if (!confirm("Hapus passkey ini?")) return;
const updated = passkeys.filter((p) => p.id !== pkId);
await updateDoc(doc(db, "users", user.uid), { passkeys: updated });
setPasskeys(updated);
};
const inputStyle: React.CSSProperties = { width: "100%", padding: "12px 14px", borderRadius: "10px", border: `2px solid ${BLUE}40`, fontSize: "14px", fontFamily: FONT_FAMILY, outline: "none", color: BLUE, fontWeight: 600, background: WHITE };
const primaryBtn: React.CSSProperties = { padding: "12px 22px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" };
const ghostBtn: React.CSSProperties = { padding: "12px 22px", backgroundColor: "transparent", color: BLUE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" };
const cardStyle: React.CSSProperties = { backgroundColor: "#F0F4FF", borderRadius: "20px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" };
return (
<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
{step === "loading" && <div style={{ padding: "40px", textAlign: "center", color: BLUE }}>Memuat...</div>}
{step === "intro" && (
<>
<div style={{ ...cardStyle, background: BLUE }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<KeyIcon size={36} color={WHITE} />
<div>
<div style={{ fontSize: "20px", fontWeight: 800, color: WHITE }}>Passkey (WebAuthn)</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85 }}>Login tanpa password dengan biometrik / PIN</div>
</div>
</div>
<p style={{ margin: 0, color: WHITE, fontSize: "14px", lineHeight: 1.6, opacity: 0.95 }}>
Passkey menggunakan standar WebAuthn: fingerprint, Face ID, Windows Hello, PIN perangkat, atau security key USB.
</p>
<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
{!webAuthnSupported && <span style={{ padding: "6px 12px", backgroundColor: "#fef3c7", color: "#92400e", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>Browser tidak mendukung WebAuthn</span>}
{webAuthnSupported && platformAvailable === false && <span style={{ padding: "6px 12px", backgroundColor: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>Platform authenticator tidak tersedia</span>}
{webAuthnSupported && platformAvailable === true && <span style={{ padding: "6px 12px", backgroundColor: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>Biometrik tersedia</span>}
</div>
{passkeys.length > 0 ? (
<button onClick={() => setStep("register")} style={{ ...primaryBtn, backgroundColor: WHITE, color: BLUE }}>Tambah Passkey Baru<NorthEastArrow size={16} color={BLUE} /></button>
) : (
<button onClick={() => setStep("register")} style={{ ...primaryBtn, backgroundColor: WHITE, color: BLUE }} disabled={!webAuthnSupported}>Daftarkan Passkey Pertama<NorthEastArrow size={16} color={BLUE} /></button>
)}
</div>
<div style={cardStyle}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}><TrustIcon size={22} color={BLUE} /><span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Cara Kerja</span></div>
<ol style={{ margin: 0, paddingLeft: "20px", color: BLUE, fontSize: "14px", lineHeight: 1.8 }}>
<li>Daftar passkey sekali — perangkat membuat sepasang kunci (public + private).</li>
<li>Public key disimpan di server (Firestore), private key tetap di perangkat.</li>
<li>Saat login, server kirim challenge → perangkat verifikasi dengan biometrik → tanda tangan digital dikirim balik.</li>
<li>Server verifikasi tanda tangan → login berhasil.</li>
</ol>
</div>
<div style={cardStyle}>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
<span style={{ fontWeight: 800, color: BLUE, fontSize: "16px" }}>Passkey Terdaftar ({passkeys.length})</span>
</div>
{passkeys.length === 0 ? (
<div style={{ color: BLUE, fontSize: "13px", opacity: 0.7, padding: "10px 0" }}>Belum ada passkey terdaftar.</div>
) : (
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{passkeys.map((pk) => (
<div key={pk.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: WHITE, border: `1.5px solid ${BLUE}30`, borderRadius: "12px", padding: "12px 16px", gap: "10px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: 0 }}>
<KeyIcon size={20} color={BLUE} />
<div style={{ minWidth: 0, flex: 1 }}>
<div style={{ color: BLUE, fontWeight: 800, fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pk.name}</div>
<div style={{ color: BLUE, opacity: 0.6, fontSize: "11px", fontFamily: "monospace" }}>{pk.credentialId.slice(0, 24)}...</div>
<div style={{ color: BLUE, opacity: 0.6, fontSize: "11px" }}>Didaftarkan: {new Date(pk.createdAt).toLocaleDateString("id-ID")}</div>
</div>
</div>
<button onClick={() => handleRemovePasskey(pk.id)} style={{ padding: "8px 14px", backgroundColor: "transparent", border: `1.5px solid ${RED}`, color: RED, borderRadius: "8px", fontSize: "12px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY }}>Hapus</button>
</div>
))}
</div>
)}
</div>
</>
)}
{step === "register" && (
<>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE }}>Daftarkan Passkey</h3></div>
<div style={cardStyle}>
<p style={{ margin: 0, color: BLUE, fontSize: "14px", lineHeight: 1.7 }}>Beri nama perangkat ini, lalu ikuti prompt biometrik dari browser Anda.</p>
<div>
<label style={{ color: BLUE, fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: "6px" }}>Nama Perangkat</label>
<input type="text" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} placeholder="Contoh: MacBook Pro, iPhone Farid" style={inputStyle} />
</div>
{error && <div style={{ color: RED, fontSize: "13px", fontWeight: 700, padding: "10px 14px", backgroundColor: "rgba(220,38,38,0.08)", borderRadius: "8px" }}>{error}</div>}
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button onClick={handleRegister} disabled={busy || !webAuthnSupported || !deviceName.trim()} style={{ ...primaryBtn, opacity: busy || !webAuthnSupported || !deviceName.trim() ? 0.6 : 1, cursor: busy || !webAuthnSupported || !deviceName.trim() ? "not-allowed" : "pointer" }}>
{busy ? "Membuka prompt perangkat..." : "Daftarkan Sekarang"}<KeyIcon size={14} color={WHITE} />
</button>
<button onClick={() => { setError(""); setStep("intro"); }} style={ghostBtn}>Batal</button>
</div>
</div>
</>
)}
{step === "done" && (
<>
<div style={{ ...cardStyle, background: BLUE }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
<CheckIcon size={36} color={WHITE} />
<div>
<div style={{ fontSize: "20px", fontWeight: 800, color: WHITE }}>Passkey Terdaftar!</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85 }}>Sekarang Anda bisa login dengan biometrik.</div>
</div>
</div>
<div style={{ backgroundColor: WHITE, borderRadius: "12px", padding: "12px 14px", fontSize: "12px", color: BLUE, fontFamily: "monospace", wordBreak: "break-all" }}>
Credential ID: {registeredCredential.slice(0, 40)}...
</div>
<button onClick={() => setStep("intro")} style={{ ...primaryBtn, backgroundColor: WHITE, color: BLUE }}>Selesai<CheckIcon size={14} color={BLUE} /></button>
</div>
</>
)}
</div>
);
};

// ===== SECURITY CENTER =====
const SecurityCenterPanel = ({ user, db, onBack }: { user: any; db: any; onBack: () => void }) => {
const [tab, setTab] = useState<"totp" | "passkey">("totp");
return (
<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
<button onClick={onBack} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}><ChevronLeftIcon size={24} color={BLUE} /></button>
<h2 style={{ fontSize: "26px", fontWeight: 800, margin: 0, color: BLUE }}>Menuru Security Center</h2>
</div>
<div style={{ display: "flex", gap: "8px", padding: "6px", backgroundColor: "#F0F4FF", borderRadius: "12px" }}>
<button onClick={() => setTab("totp")} style={{ flex: 1, padding: "10px 14px", backgroundColor: tab === "totp" ? BLUE : "transparent", color: tab === "totp" ? WHITE : BLUE, border: "none", borderRadius: "8px", fontFamily: FONT_FAMILY, fontSize: "13px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
<ShieldLockIcon size={16} color={tab === "totp" ? WHITE : BLUE} />
Google Authenticator
</button>
<button onClick={() => setTab("passkey")} style={{ flex: 1, padding: "10px 14px", backgroundColor: tab === "passkey" ? BLUE : "transparent", color: tab === "passkey" ? WHITE : BLUE, border: "none", borderRadius: "8px", fontFamily: FONT_FAMILY, fontSize: "13px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
<KeyIcon size={16} color={tab === "passkey" ? WHITE : BLUE} />
Passkey
</button>
</div>
{tab === "totp" ? <GoogleAuthenticatorTab user={user} db={db} /> : <PasskeyTab user={user} db={db} />}
</div>
);
};

// ===== INLINE APPEAL CHAT =====
const InlineAppealChat = ({ user, db, appealTicket, onClose }: { user: any; db: any; appealTicket: AppealTicket; onClose?: () => void; }) => {
const [messages, setMessages] = useState<AppealMessage[]>([]);
const [messageText, setMessageText] = useState("");
const [encryptionReady, setEncryptionReady] = useState(false);
const [status, setStatus] = useState<string>(appealTicket.status);
const chatRef = useRef<HTMLDivElement>(null);
const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
const typingName = useRealtimeTypingAppeal(db, appealTicket?.id, user?.uid);
useEffect(() => { getCryptoKey().then(() => setEncryptionReady(true)).catch(() => setEncryptionReady(true)); }, []);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(query(collection(db, "appeal_tickets", appealTicket.id, "messages"), orderBy("timestamp", "asc")), async (snap: any) => {
const list: AppealMessage[] = [];
for (const d of snap.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } list.push({ id: d.id, ...data, text } as AppealMessage); }
setMessages(list);
requestAnimationFrame(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; });
});
return () => unsub();
}, [db, appealTicket]);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(doc(db, "appeal_tickets", appealTicket.id), (snap: any) => {
if (!snap.exists()) return;
const d = snap.data();
setStatus(d.status || "waiting");
});
return () => unsub();
}, [db, appealTicket]);
const finished = status === "resolved" || status === "closed";
const handleTyping = async (e: React.ChangeEvent<HTMLInputElement>) => {
const v = e.target.value; setMessageText(v);
if (!db || !appealTicket || !user || finished) return;
const ref = doc(db, "appeal_tickets", appealTicket.id);
await updateDoc(ref, v.length ? { typing: true, typingUserId: user.uid, typingUserName: user.displayName || user.email || "User" } : { typing: false, typingUserId: null, typingUserName: null });
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
typingTimeoutRef.current = setTimeout(async () => { await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null }); }, 2000);
};
const sendMessage = async () => {
if (!db || !appealTicket || !messageText.trim() || !user || !encryptionReady || finished) return;
try {
const ref = doc(db, "appeal_tickets", appealTicket.id);
await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null });
const senderName = user.displayName || user.email || "User";
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { senderId: user.uid, senderName, text: await encryptMessage(messageText.trim()), timestamp: serverTimestamp(), read: false, isEncrypted: true, deliveryStatus: "sent" });
await updateDoc(ref, { lastMessage: messageText.trim(), lastMessageTime: serverTimestamp(), lastMessageSender: senderName, ...(status === "waiting" ? { status: "active" } : {}) });
setMessageText("");
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
} catch (e) { console.error(e); alert("Gagal mengirim pesan."); }
};
const fmt = (t: any) => { if (!t) return ""; const d = t.toDate ? t.toDate() : new Date(t); return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }); };
const meta = appealStatusMeta(status);
return (
<div style={{ display: "flex", flexDirection: "column", backgroundColor: WHITE, borderRadius: "14px", overflow: "hidden", border: `2px solid ${BLUE}` }}>
<div style={{ padding: "10px 14px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
<div style={{ display: "flex", alignItems: "center", gap: 6, color: WHITE, fontSize: 12, fontWeight: 800, fontFamily: FONT_FAMILY }}>
{AGENT_NAME}<VerifiedSeal size={13} variant="white-on-blue" />
</div>
<AdminPresenceStatus />
</div>
<div style={{ padding: "8px 14px", backgroundColor: "#FAFBFF", borderBottom: `1px solid ${BLUE}20`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
<span style={{ fontSize: 11, fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY }}>Ticket Chat Banding</span>
<StabiloBadge label={meta.label} bg={WHITE} text={BLUE} border={WHITE} size="sm" />
</div>
<div ref={chatRef} className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "180px", maxHeight: "260px", backgroundColor: "#FAFBFF" }}>
{messages.length === 0 ? <div style={{ textAlign: "center", color: "#999", fontSize: "13px", padding: "20px 0", fontFamily: FONT_FAMILY }}>Belum ada pesan. Tulis pesan banding Anda di bawah.</div> : messages.map((msg, idx) => {
if (msg.senderId === "system") return (<div key={msg.id || idx} style={{ alignSelf: "center", maxWidth: "92%", textAlign: "center", backgroundColor: "#f4f4f5", border: `1px solid ${BLUE}30`, borderRadius: 10, padding: "8px 14px", fontSize: 12, fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY }}>{msg.text}</div>);
const isMine = msg.senderId === user?.uid;
return (
<div key={msg.id || idx} style={{ alignSelf: isMine ? "flex-end" : "flex-start", maxWidth: "80%" }}>
<div style={{ padding: "8px 12px", borderRadius: "10px", backgroundColor: isMine ? BLUE : "#ffffff", color: isMine ? WHITE : BLACK, fontSize: "13px", fontFamily: FONT_FAMILY, wordBreak: "break-word", border: isMine ? "none" : "1px solid rgba(0,0,0,0.06)" }}>
{!isMine && <div style={{ fontSize: "10px", fontWeight: 800, color: BLUE, marginBottom: "3px", display: "flex", alignItems: "center" }}>{msg.senderName}{msg.senderName === AGENT_NAME && <VerifiedSeal size={11} variant="blue-on-white" />}</div>}
<div>{msg.text}</div>
<div style={{ display: "flex", justifyContent: "flex-end", marginTop: "3px" }}><span style={{ fontSize: "9px", opacity: 0.75 }}>{fmt(msg.timestamp)}</span></div>
</div>
</div>
);
})}
{typingName && <TypingBubble name={typingName} />}
{finished && <AppealSystemNote status={status} />}
</div>
{!finished ? (
<div style={{ padding: "10px", display: "flex", gap: "8px", borderTop: "1px solid rgba(0,0,0,0.06)", backgroundColor: WHITE }}>
<input type="text" value={messageText} onChange={handleTyping} onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey && messageText.trim()) { e.preventDefault(); sendMessage(); } }} placeholder="Ketik pesan untuk admin..." style={{ flex: 1, padding: "10px 12px", border: `1px solid ${BLUE}30`, borderRadius: "8px", fontSize: "13px", outline: "none", fontFamily: FONT_FAMILY, color: BLUE, backgroundColor: WHITE }} />
<button onClick={sendMessage} disabled={!messageText.trim()} style={{ padding: "10px 16px", backgroundColor: messageText.trim() ? BLUE : "#ccc", color: WHITE, border: "none", borderRadius: "8px", cursor: messageText.trim() ? "pointer" : "not-allowed", fontFamily: FONT_FAMILY, fontSize: "12px", fontWeight: 800, textTransform: "uppercase", display: "flex", alignItems: "center", gap: "6px" }}>
<SendIcon size={13} color={WHITE} />Kirim
</button>
</div>
) : (
<div style={{ padding: "12px 14px", backgroundColor: status === "resolved" ? "rgba(0,0,0,0.04)" : "rgba(13,60,252,0.05)", textAlign: "center", fontSize: 12, fontWeight: 800, color: status === "resolved" ? BLACK : BLUE, fontFamily: FONT_FAMILY }}>
Ticket chat ini telah {status === "resolved" ? "DITERIMA & SELESAI" : "DITOLAK"}. Anda dapat mengajukan banding baru.
</div>
)}
</div>
);
};

// ===== RIWAYAT PESAN BANDING =====
const AppealTicketHistory = ({ user, db }: { user: any; db: any }) => {
const [tickets, setTickets] = useState<AppealTicket[]>([]);
const [openId, setOpenId] = useState<string | null>(null);
const [thread, setThread] = useState<AppealMessage[]>([]);
useEffect(() => {
if (!user || !db) return;
const unsub = onSnapshot(query(collection(db, "appeal_tickets"), where("userId", "==", user.uid), orderBy("createdAt", "desc")), (s: any) => {
const list: AppealTicket[] = []; s.forEach((d: any) => list.push({ id: d.id, ...d.data() } as AppealTicket)); setTickets(list);
}, (e) => console.error(e));
return () => unsub();
}, [user, db]);
useEffect(() => {
if (!db || !openId) { setThread([]); return; }
const unsub = onSnapshot(query(collection(db, "appeal_tickets", openId, "messages"), orderBy("timestamp", "asc")), async (s: any) => {
const list: AppealMessage[] = [];
for (const d of s.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } list.push({ id: d.id, ...data, text } as AppealMessage); }
setThread(list);
});
return () => unsub();
}, [db, openId]);
const fmtDate = (t: any) => { if (!t) return "-"; const d = t.toDate ? t.toDate() : new Date(t); return d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
return (
<div style={{ width: "100%", backgroundColor: BLUE, borderRadius: "24px", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 14, boxSizing: "border-box", boxShadow: "0 12px 32px rgba(13,60,252,0.3)" }}>
<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
<div style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><DocsIcon size={22} color={BLUE} /></div>
<div>
<div style={{ fontSize: 17, fontWeight: 800, color: WHITE }}>Riwayat Pesan Banding</div>
<div style={{ fontSize: 12, color: WHITE, opacity: 0.85, fontWeight: 600 }}>{tickets.length} ticket banding tersimpan di akun Anda</div>
</div>
</div>
{tickets.length === 0 ? (
<div style={{ backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 12, padding: "14px", fontSize: 13, color: WHITE, fontWeight: 600 }}>Belum ada riwayat banding.</div>
) : tickets.map((t) => {
const meta = appealStatusMeta(t.status);
const isOpen = openId === t.id;
return (
<div key={t.id} style={{ backgroundColor: WHITE, borderRadius: 14, overflow: "hidden" }}>
<div onClick={() => setOpenId(isOpen ? null : t.id)} style={{ padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, cursor: "pointer" }}>
<div style={{ minWidth: 0 }}>
<div style={{ fontSize: 13, fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY }}>Ticket Banding • {fmtDate(t.createdAt)}</div>
<div style={{ fontSize: 11, color: BLUE, opacity: 0.7, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.banReason || "Suspicious Activity"}</div>
</div>
<StabiloBadge label={meta.label} bg={meta.bg} text={meta.text} border={meta.border} size="sm" />
</div>
{isOpen && (
<div style={{ borderTop: `1px solid ${BLUE}20`, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 8, backgroundColor: "#FAFBFF", maxHeight: 260, overflowY: "auto" }} className="chat-messages-container">
{thread.length === 0 ? <div style={{ fontSize: 12, color: "#999", fontFamily: FONT_FAMILY, textAlign: "center", padding: "10px 0" }}>Tidak ada pesan pada ticket ini.</div> : thread.map((m, i) => {
if (m.senderId === "system") return <div key={m.id || i} style={{ alignSelf: "center", fontSize: 11, fontWeight: 800, color: BLUE, backgroundColor: WHITE, border: `1px solid ${BLUE}30`, borderRadius: 8, padding: "6px 12px", fontFamily: FONT_FAMILY, textAlign: "center" }}>{m.text}</div>;
const mine = m.senderId === user?.uid;
return (
<div key={m.id || i} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "85%", backgroundColor: mine ? BLUE : WHITE, color: mine ? WHITE : BLACK, border: mine ? "none" : "1px solid rgba(0,0,0,0.06)", borderRadius: 10, padding: "8px 12px", fontSize: 12, fontFamily: FONT_FAMILY, wordBreak: "break-word" }}>
<div style={{ fontSize: 10, fontWeight: 800, marginBottom: 2, color: mine ? WHITE : BLUE, display: "flex", alignItems: "center" }}>{m.senderName}{m.senderName === AGENT_NAME && <VerifiedSeal size={10} variant="blue-on-white" />}</div>
{m.text}
</div>
);
})}
{(t.status === "resolved" || t.status === "closed") && <AppealSystemNote status={t.status} />}
</div>
)}
</div>
);
})}
</div>
);
};

// ===== ACCOUNT STATUS PAGE =====
const AccountStatusPage = ({ user, db, onBack, onOpenAppealChat }: { user: any; db: any; onBack: () => void; onOpenAppealChat: (reason: string, message: string) => void; }) => {
const [banStatus, setBanStatus] = useState<AccountStatusInfo>({ isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true });
const [loading, setLoading] = useState(true);
const [appealTicket, setAppealTicket] = useState<AppealTicket | null>(null);
const [appealMessage, setAppealMessage] = useState("");
const [appealBusy, setAppealBusy] = useState(false);
const [appealError, setAppealError] = useState("");
const [appealSuccess, setAppealSuccess] = useState(false);
const [clickError, setClickError] = useState("");
const heroRef = useRef<HTMLDivElement>(null);
const cardRef = useRef<HTMLDivElement>(null);
useEffect(() => {
if (!user || !db) { setLoading(false); return; }
let active = true;
setLoading(true);
const unsubBot = onSnapshot(doc(db, "bot_blocks", user.uid), (snap) => {
if (!active) return;
if (snap.exists()) {
const d = snap.data();
if (d.isBlocked === true) {
setBanStatus({ isBanned: true, reason: d.blockedReason || "Suspicious Activity", message: d.blockedMessage || "", canCreateTicket: d.canCreateTicket !== false, canSendMessage: d.canSendMessage !== false });
setLoading(false);
return;
}
}
setBanStatus((prev) => ({ ...prev, isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true }));
setLoading(false);
}, (err) => { console.error(err); setLoading(false); });
const unsubUser = onSnapshot(doc(db, "users", user.uid), (snap) => {
if (!active) return;
if (snap.exists()) {
const u = snap.data();
if (u.botBlocked === true) setBanStatus({ isBanned: true, reason: u.botBlockedReason || "Blocked by system", message: u.botBlockedMessage || "", canCreateTicket: u.canCreateTicket !== false, canSendMessage: u.canSendMessage !== false });
}
}, (err) => console.error(err));
return () => { active = false; unsubBot(); unsubUser(); };
}, [user, db]);
useEffect(() => {
if (!user || !db) return;
const q = query(collection(db, "appeal_tickets"), where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(1));
const unsub = onSnapshot(q, (s: any) => {
if (s.empty) { setAppealTicket(null); return; }
const d = s.docs[0];
setAppealTicket({ id: d.id, ...d.data() } as AppealTicket);
}, (err) => console.error(err));
return () => unsub();
}, [user, db]);
useEffect(() => { if (heroRef.current) gsap.fromTo(heroRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }); }, []);
useEffect(() => { if (cardRef.current) gsap.fromTo(cardRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.2 }); }, []);
const handleSendAppeal = async () => {
if (!user || !db) { setAppealError("Sesi tidak ditemukan."); return; }
if (!appealMessage.trim()) { setAppealError("Pesan tidak boleh kosong."); return; }
if (appealTicket && appealTicket.status !== "closed" && appealTicket.status !== "resolved") {
setAppealError("Anda masih memiliki ticket banding yang aktif.");
return;
}
setAppealBusy(true); setAppealError(""); setAppealSuccess(false);
try {
await addDoc(collection(db, "appeal_tickets"), { userId: user.uid, userName: user.displayName || user.email || "User", userEmail: user.email, userPhoto: user.photoURL || "", status: "waiting", topic: "Banding Banned", banReason: banStatus.reason, banMessage: banStatus.message, createdAt: serverTimestamp(), unreadCount: 0, typing: false, typingUserId: null, typingUserName: null });
setAppealSuccess(true); setAppealMessage("");
} catch (e: any) {
console.error(e);
setAppealError("Gagal membuat ticket banding: " + (e?.message || "Unknown"));
} finally { setAppealBusy(false); }
};
const handleOpenAppealChat = () => {
setClickError("");
try {
if (!user) { setClickError("Sesi tidak ditemukan."); return; }
onOpenAppealChat(banStatus.reason, banStatus.message);
} catch (e: any) {
console.error(e);
setClickError("Gagal membuka chat: " + (e?.message || "Unknown"));
}
};
const isBanned = banStatus.isBanned;
const normalFeatures = [
"Akses penuh ke Live Chat Agent",
"Membuat tiket dukungan baru",
"Mengirim & menerima pesan",
"Bergabung di komunitas Notes",
"Mengelola Passkey & Google Authenticator",
"Mengubah pengaturan privasi & anonim",
];
const bannedFeatures = [
"Membuat tiket dukungan baru",
"Mengirim pesan di Live Chat",
"Bergabung di komunitas Notes",
"Mengakses fitur interaktif",
"Hanya dapat melihat status akun",
"Mengirim pesan banding ke admin (tersedia)",
];
return (
<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<button onClick={onBack} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}><ChevronLeftIcon size={24} color={BLUE} /></button>
<h2 style={{ fontSize: "26px", fontWeight: 800, margin: 0, color: BLUE }}>Detail Status Akun</h2>
</div>
{loading ? (
<div style={{ padding: "40px", textAlign: "center", color: BLUE, fontWeight: 600 }}>Memeriksa status akun...</div>
) : (
<>
<div ref={heroRef} style={{ width: "100%", backgroundColor: BLUE, borderRadius: "24px", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "18px", boxShadow: "0 12px 32px rgba(13,60,252,0.3)", position: "relative", overflow: "hidden", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "20px", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
<div style={{ display: "flex", alignItems: "center", gap: "16px", minWidth: 0 }}>
<div style={{ width: "64px", height: "64px", borderRadius: "18px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
{isBanned ? <ShieldBanIcon size={32} color={RED} /> : <ShieldCheckIcon size={32} color={GREEN} />}
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontSize: "24px", fontWeight: 800, color: WHITE, letterSpacing: "-0.02em", lineHeight: 1.15 }}>Status Akun</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.85, fontWeight: 600 }}>Menuru Account Status</div>
</div>
</div>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 14px", backgroundColor: WHITE, borderRadius: "12px", flexShrink: 0 }}>
<span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: isBanned ? RED : GREEN, animation: "statusPulse 1.4s ease-in-out infinite" }} />
<span style={{ fontSize: "11px", fontWeight: 800, color: BLUE, letterSpacing: "0.06em", textTransform: "uppercase" }}>{isBanned ? "BANNED" : "AKTIF / NORMAL"}</span>
</div>
</div>
<p style={{ fontSize: "14px", color: WHITE, opacity: 0.95, lineHeight: 1.6, margin: 0, position: "relative", zIndex: 1 }}>
{isBanned
? `Akun Anda saat ini dalam status BANNED. Alasan: ${banStatus.reason || "Suspicious Activity"}. Anda tidak dapat menggunakan fitur interaktif sampai banding disetujui admin.`
: "Akun Anda dalam status aktif dan normal. Semua fitur Menuru tersedia untuk Anda gunakan tanpa batasan."}
</p>
{isBanned && banStatus.message && (
<div style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.35)", borderRadius: "12px", padding: "12px 14px", position: "relative", zIndex: 1 }}>
<div style={{ fontSize: "11px", fontWeight: 800, color: WHITE, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>Pesan dari sistem</div>
<div style={{ fontSize: "13px", color: WHITE, opacity: 0.95, lineHeight: 1.5, wordBreak: "break-word" }}>{banStatus.message}</div>
</div>
)}
<div style={{ position: "absolute", bottom: "-30px", right: "-30px", width: "180px", height: "180px", borderRadius: "50%", backgroundColor: WHITE, opacity: 0.05, pointerEvents: "none" }} />
</div>
<div ref={cardRef} style={{ width: "100%", backgroundColor: BLUE, borderRadius: "24px", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "16px", boxShadow: "0 12px 32px rgba(13,60,252,0.3)", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<div style={{ width: "42px", height: "42px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
{isBanned ? <XCircleIcon size={22} color={RED} /> : <CheckCircleIcon size={22} color={GREEN} />}
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontSize: "17px", fontWeight: 800, color: WHITE }}>{isBanned ? "Fitur yang Tidak Tersedia" : "Fitur yang Tersedia"}</div>
<div style={{ fontSize: "12px", color: WHITE, opacity: 0.85, fontWeight: 600 }}>{isBanned ? "Akun dalam status banned" : "Akun dalam status normal"}</div>
</div>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{(isBanned ? bannedFeatures : normalFeatures).map((f, i) => (
<div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px", backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "12px", padding: "12px 14px", boxSizing: "border-box" }}>
<div style={{ width: "24px", height: "24px", borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px" }}>
{isBanned ? <XCircleIcon size={16} color={RED} /> : <CheckCircleIcon size={16} color={GREEN} />}
</div>
<span style={{ fontSize: "13px", color: WHITE, lineHeight: 1.5, fontWeight: 600 }}>{f}</span>
</div>
))}
</div>
</div>
{isBanned && (
<div style={{ width: "100%", backgroundColor: BLUE, borderRadius: "24px", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "16px", boxShadow: "0 12px 32px rgba(13,60,252,0.3)", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<div style={{ width: "42px", height: "42px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
<ChatIcon size={22} color={BLUE} />
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontSize: "17px", fontWeight: 800, color: WHITE }}>Chat Ajukan Banding</div>
<div style={{ fontSize: "12px", color: WHITE, opacity: 0.85, fontWeight: 600 }}>Kirim pesan langsung ke admin</div>
</div>
</div>
{appealTicket ? (
<>
<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
<span style={{ fontSize: "13px", color: WHITE, fontWeight: 700 }}>
{appealTicket.status === "resolved" ? "Banding telah diterima & selesai" : appealTicket.status === "closed" ? "Banding telah ditolak" : "Banding sedang diproses"}
</span>
{(() => { const m = appealStatusMeta(appealTicket.status); return <StabiloBadge label={m.label} bg={WHITE} text={BLUE} border={WHITE} size="sm" />; })()}
</div>
<InlineAppealChat user={user} db={db} appealTicket={appealTicket} />
{(appealTicket.status === "resolved" || appealTicket.status === "closed") ? (
<>
<div style={{ marginTop: "12px", padding: "12px 14px", backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "12px" }}>
<div style={{ fontSize: "12px", color: WHITE, fontWeight: 700, marginBottom: "8px" }}>Ajukan Banding Baru</div>
<textarea
value={appealMessage}
onChange={(e) => setAppealMessage(e.target.value)}
placeholder="Tulis alasan banding baru Anda di sini..."
rows={3}
style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "none", fontSize: "13px", fontFamily: FONT_FAMILY, outline: "none", color: BLUE, fontWeight: 600, resize: "vertical", boxSizing: "border-box", backgroundColor: WHITE }}
/>
</div>
{appealError && (
<div style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "10px", padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: WHITE }}>{appealError}</div>
)}
{appealSuccess && (
<div style={{ backgroundColor: WHITE, borderRadius: "10px", padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: "8px" }}>
<CheckCircleIcon size={16} color={GREEN} />
Banding baru berhasil dikirim ke admin.
</div>
)}
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button
onClick={handleSendAppeal}
disabled={appealBusy || !appealMessage.trim()}
style={{ padding: "10px 18px", backgroundColor: appealBusy || !appealMessage.trim() ? "rgba(255,255,255,0.4)" : WHITE, color: BLUE, border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: appealBusy || !appealMessage.trim() ? "not-allowed" : "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" }}
>
{appealBusy ? "Mengirim..." : "Ajukan Banding Baru"}
{!appealBusy && appealMessage.trim() && <SendIcon size={14} color={BLUE} />}
</button>
<button
onClick={handleOpenAppealChat}
style={{ padding: "10px 18px", backgroundColor: "transparent", color: WHITE, border: `2px solid ${WHITE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" }}
>
Lihat Riwayat Chat
<ArrowRightIcon size={14} color={WHITE} />
</button>
</div>
</>
) : (
<button onClick={handleOpenAppealChat} style={{ alignSelf: "flex-start", padding: "10px 18px", backgroundColor: WHITE, color: BLUE, border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" }}>
Buka Ticket Chat
<ArrowRightIcon size={14} color={BLUE} />
</button>
)}
</>
) : (
<>
<p style={{ fontSize: "13px", color: WHITE, opacity: 0.95, margin: 0, lineHeight: 1.6 }}>
Jelaskan alasan Anda mengapa akun ini tidak seharusnya diblokir. Admin akan meninjau pesan Anda secara manual.
</p>
<textarea
value={appealMessage}
onChange={(e) => setAppealMessage(e.target.value)}
placeholder="Tulis alasan banding Anda di sini..."
rows={4}
style={{ width: "100%", padding: "12px 14px", borderRadius: "12px", border: "none", fontSize: "14px", fontFamily: FONT_FAMILY, outline: "none", color: BLUE, fontWeight: 600, resize: "vertical", boxSizing: "border-box", backgroundColor: WHITE }}
/>
{appealError && (
<div style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "10px", padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: WHITE }}>{appealError}</div>
)}
{clickError && (
<div style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "10px", padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: WHITE }}>{clickError}</div>
)}
{appealSuccess && (
<div style={{ backgroundColor: WHITE, borderRadius: "10px", padding: "10px 14px", fontSize: "12px", fontWeight: 700, color: GREEN, display: "flex", alignItems: "center", gap: "8px" }}>
<CheckCircleIcon size={16} color={GREEN} />
Banding berhasil dikirim ke admin.
</div>
)}
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button
onClick={handleSendAppeal}
disabled={appealBusy || !appealMessage.trim()}
style={{ padding: "12px 22px", backgroundColor: appealBusy || !appealMessage.trim() ? "rgba(255,255,255,0.4)" : WHITE, color: BLUE, border: "none", borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: appealBusy || !appealMessage.trim() ? "not-allowed" : "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" }}
>
{appealBusy ? "Mengirim..." : "Kirim Banding"}
{!appealBusy && appealMessage.trim() && <SendIcon size={16} color={BLUE} />}
</button>
<button
onClick={handleOpenAppealChat}
style={{ padding: "12px 22px", backgroundColor: "transparent", color: WHITE, border: `2px solid ${WHITE}`, borderRadius: "10px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px" }}
>
Buka Chat Banding
<ArrowRightIcon size={16} color={WHITE} />
</button>
</div>
</>
)}
<AppealTicketHistory user={user} db={db} />
</div>
)}
<style jsx>{`
@keyframes statusPulse {
0%, 100% { opacity: 1; transform: scale(1); }
50% { opacity: 0.4; transform: scale(1.35); }
}
`}</style>
</>
)}
</div>
);
};

// ===== DASHBOARD APPEAL CHAT =====
const DashboardAppealChat = ({ user, db, appealTicket, onClose, isAdmin, onAccept, onReject, onResolve }: { user: any; db: any; appealTicket: AppealTicket; onClose?: () => void; isAdmin?: boolean; onAccept?: () => void; onReject?: () => void; onResolve?: () => void; }) => {
const [messages, setMessages] = useState<AppealMessage[]>([]);
const [messageText, setMessageText] = useState("");
const [replyTo, setReplyTo] = useState<AppealMessage | null>(null);
const [encryptionReady, setEncryptionReady] = useState(false);
const [typingName, setTypingName] = useState<string | null>(null);
const [status, setStatus] = useState<string>(appealTicket.status);
const messagesEndRef = useRef<HTMLDivElement>(null);
const chatRef = useRef<HTMLDivElement>(null);
const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
useEffect(() => { getCryptoKey().then(() => setEncryptionReady(true)).catch(() => setEncryptionReady(true)); }, []);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(query(collection(db, "appeal_tickets", appealTicket.id, "messages"), orderBy("timestamp", "asc")), async (snap: any) => {
const list: AppealMessage[] = [];
for (const d of snap.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } list.push({ id: d.id, ...data, text } as AppealMessage); }
setMessages(list);
requestAnimationFrame(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; });
});
return () => unsub();
}, [db, appealTicket]);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(doc(db, "appeal_tickets", appealTicket.id), (snap: any) => {
if (!snap.exists()) return;
const d = snap.data();
setStatus(d.status || "waiting");
setTypingName(d.typing && d.typingUserId !== user?.uid ? (d.typingUserName || null) : null);
});
return () => unsub();
}, [db, appealTicket, user]);
useEffect(() => {
if (!db || !appealTicket || !user) return;
messages.filter((m) => m.senderId !== user.uid && m.senderId !== "system" && !m.read).forEach(async (msg) => { await updateDoc(doc(db, "appeal_tickets", appealTicket.id, "messages", msg.id), { read: true, deliveryStatus: "read" }); });
}, [messages, appealTicket, db, user]);
const finished = status === "resolved" || status === "closed";
const meta = appealStatusMeta(status);
const handleTyping = async (e: React.ChangeEvent<HTMLInputElement>) => {
const value = e.target.value; setMessageText(value);
if (!appealTicket || !user || !db || finished) return;
const ref = doc(db, "appeal_tickets", appealTicket.id);
const nm = isAdmin ? AGENT_NAME : (user.displayName || user.email || "User");
await updateDoc(ref, value.length ? { typing: true, typingUserId: user.uid, typingUserName: nm } : { typing: false, typingUserId: null, typingUserName: null });
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
typingTimeoutRef.current = setTimeout(async () => { await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null }); }, 2000);
};
const sendMessage = async () => {
if (!db || !appealTicket || !messageText.trim() || !user || !encryptionReady || finished) return;
try {
const ticketRef = doc(db, "appeal_tickets", appealTicket.id);
await updateDoc(ticketRef, { typing: false, typingUserId: null, typingUserName: null });
const senderName = isAdmin ? AGENT_NAME : user.displayName || user.email || "User";
const enc = await encryptMessage(messageText.trim());
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { senderId: user.uid, senderName, text: enc, timestamp: serverTimestamp(), read: false, isEncrypted: true, deliveryStatus: "sent", replyTo: replyTo ? { messageId: replyTo.id, senderName: replyTo.senderName, text: replyTo.text.length > 50 ? replyTo.text.substring(0, 50) + "..." : replyTo.text } : null });
await updateDoc(ticketRef, { lastMessage: messageText.trim(), lastMessageTime: serverTimestamp(), lastMessageSender: senderName, ...(status === "waiting" ? { status: "active" } : {}), ...(isAdmin ? { agentId: user.uid, agentName: AGENT_NAME } : {}) });
setMessageText(""); setReplyTo(null);
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
} catch (e) { console.error(e); alert("An error occurred."); }
};
const renderDeliveryStatus = (msg: AppealMessage, isMine: boolean) => {
if (!isMine) return null;
let label = "Sent"; let icon = <CheckIcon size={11} color="#ffffff" />;
if (msg.read) { label = "Read"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "delivered") { label = "Delivered"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "sending") { label = "Sending"; icon = <ClockIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "failed") { label = "Failed"; icon = <ErrorIcon size={11} color="#ffffff" />; }
return (<span style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "10px", color: "#ffffff", fontFamily: FONT_FAMILY, fontWeight: 500 }}>{label}{icon}</span>);
};
const formatTime = (t: any) => { if (!t) return ""; const d = t.toDate ? t.toDate() : new Date(t); return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }); };
return (
<div style={{ display: "flex", flexDirection: "column", height: "100%", backgroundColor: WHITE, borderRadius: "12px", overflow: "hidden", border: `2px solid ${BLUE}` }}>
<div style={{ padding: "16px 20px", backgroundColor: BLUE, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, gap: 12 }}>
<div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
<div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
{isAdmin ? (appealTicket.userPhoto ? <img src={appealTicket.userPhoto} alt={appealTicket.userName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 16, fontWeight: 800, color: BLUE }}>{appealTicket.userName?.charAt(0).toUpperCase()}</span>) : <AgentIcon size={24} color={BLUE} />}
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontWeight: 700, fontSize: 16, color: WHITE, fontFamily: FONT_FAMILY, display: "flex", alignItems: "center" }}>
{isAdmin ? appealTicket.userName : AGENT_NAME}
{!isAdmin && <VerifiedSeal size={14} variant="white-on-blue" />}
</div>
{isAdmin ? <AdminPresenceStatus /> : <UserPresenceStatus userId={user?.uid} />}
</div>
</div>
{onClose && <button onClick={onClose} style={{ background: "transparent", border: `1.5px solid ${WHITE}`, color: WHITE, borderRadius: "8px", padding: "6px 14px", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: FONT_FAMILY, flexShrink: 0 }}>Tutup</button>}
</div>
<div style={{ padding: "12px 20px", backgroundColor: "rgba(13,60,252,0.08)", borderBottom: `1px solid ${BLUE}30`, flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
<div style={{ fontSize: "12px", color: BLUE, fontFamily: FONT_FAMILY, fontWeight: 600 }}><strong>Alasan banned:</strong> {appealTicket.banReason || "Suspicious Activity"}</div>
<StabiloBadge label={meta.label} bg={WHITE} text={BLUE} border={WHITE} size="sm" />
</div>
<div ref={chatRef} className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", minHeight: 0 }}>
{messages.length === 0 ? <div style={{ textAlign: "center", color: "#999", fontSize: "14px", padding: "30px 0", fontFamily: FONT_FAMILY }}>Belum ada pesan pada ticket ini.</div> : messages.map((msg, idx) => {
if (msg.senderId === "system") return (<div key={msg.id || idx} style={{ alignSelf: "center", maxWidth: "92%", textAlign: "center", backgroundColor: "#f4f4f5", border: `1px solid ${BLUE}30`, borderRadius: 10, padding: "8px 16px", fontSize: 12, fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY }}>{msg.text}</div>);
const isMine = msg.senderId === user?.uid;
return (
<div key={msg.id || idx} style={{ alignSelf: isMine ? "flex-end" : "flex-start", maxWidth: "75%" }}>
<div style={{ padding: "12px 16px", borderRadius: "12px", backgroundColor: isMine ? BLUE : "#f4f4f5", color: isMine ? WHITE : BLACK, fontSize: "14px", fontFamily: FONT_FAMILY, wordBreak: "break-word", border: isMine ? "none" : "1px solid rgba(0,0,0,0.05)" }}>
{!isMine && <div style={{ fontSize: "12px", fontWeight: 700, color: BLUE, marginBottom: "4px", display: "flex", alignItems: "center" }}>{msg.senderName}{msg.senderName === AGENT_NAME && <VerifiedSeal size={12} variant="blue-on-white" />}</div>}
{msg.replyTo && <div style={{ padding: "6px 10px", backgroundColor: isMine ? "rgba(255,255,255,0.2)" : "rgba(13,60,252,0.1)", borderLeft: `3px solid ${isMine ? WHITE : BLUE}`, borderRadius: "4px", marginBottom: "6px", fontSize: "11px", color: isMine ? WHITE : BLUE, fontStyle: "italic", fontFamily: FONT_FAMILY }}><strong>{msg.replyTo.senderName}:</strong> {msg.replyTo.text}</div>}
<div>{msg.text}</div>
<div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "6px", marginTop: "5px" }}>{renderDeliveryStatus(msg, isMine)}<span style={{ fontSize: "10px", color: isMine ? WHITE : "#999" }}>{formatTime(msg.timestamp)}</span></div>
</div>
{!finished && <button onClick={() => setReplyTo(msg)} style={{ background: "transparent", border: "none", color: BLUE, fontSize: "10px", cursor: "pointer", fontFamily: FONT_FAMILY, fontWeight: 700, marginTop: "2px", display: "flex", alignItems: "center", gap: "4px" }}><ReplyIcon size={10} color={BLUE} />Reply</button>}
</div>
);
})}
{typingName && <TypingBubble name={typingName} />}
{finished && <AppealSystemNote status={status} />}
<div ref={messagesEndRef} />
</div>
{replyTo && !finished && <div style={{ padding: "8px 20px", backgroundColor: "rgba(13,60,252,0.06)", borderTop: `1px solid ${BLUE}20`, display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}><ReplyIcon size={14} color={BLUE} /><div style={{ flex: 1, fontSize: "12px", color: BLUE, fontFamily: FONT_FAMILY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong>{replyTo.senderName}:</strong> {replyTo.text}</div><button onClick={() => setReplyTo(null)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "16px", fontFamily: FONT_FAMILY, padding: 0, lineHeight: 1 }}>×</button></div>}
{isAdmin && !finished && (
<div style={{ padding: "10px 20px", borderTop: `1px solid ${BLUE}20`, display: "flex", gap: 10, backgroundColor: WHITE, flexShrink: 0, justifyContent: "center", flexWrap: "wrap" }}>
<button onClick={onAccept} style={{ padding: "8px 16px", backgroundColor: LIME, color: BLACK, border: `1.5px solid ${LIME}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><CheckCircleIcon size={12} color={BLACK} />Terima</button>
<button onClick={onReject} style={{ padding: "8px 16px", backgroundColor: BLUE, color: WHITE, border: `1.5px solid ${BLUE}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><XCircleIcon size={12} color={WHITE} />Tolak</button>
<button onClick={onResolve} style={{ padding: "8px 16px", backgroundColor: BLACK, color: WHITE, border: `1.5px solid ${BLACK}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><CheckIcon size={12} color={WHITE} />Selesai</button>
</div>
)}
{!finished ? (
<div style={{ padding: "14px 20px", borderTop: `1px solid ${BLUE}20`, display: "flex", gap: "10px", backgroundColor: WHITE, flexShrink: 0 }}>
<input type="text" value={messageText} onChange={handleTyping} onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey && messageText.trim()) { e.preventDefault(); sendMessage(); } }} placeholder="Tulis pesan banding..." style={{ flex: 1, padding: "12px 16px", border: `1px solid ${BLUE}40`, borderRadius: "10px", fontSize: "14px", outline: "none", fontFamily: FONT_FAMILY, backgroundColor: WHITE, color: BLUE }} />
<button onClick={sendMessage} disabled={!messageText.trim()} style={{ padding: "12px 24px", backgroundColor: messageText.trim() ? BLUE : "#ccc", color: WHITE, border: "none", borderRadius: "10px", cursor: messageText.trim() ? "pointer" : "not-allowed", fontFamily: FONT_FAMILY, fontSize: "13px", fontWeight: 800, letterSpacing: "0.5px", textTransform: "uppercase" }}>Kirim</button>
</div>
) : (
<div style={{ padding: "14px 20px", borderTop: `1px solid ${BLUE}20`, backgroundColor: status === "resolved" ? "rgba(0,0,0,0.04)" : "rgba(13,60,252,0.05)", textAlign: "center", fontFamily: FONT_FAMILY, fontSize: 13, color: status === "resolved" ? BLACK : BLUE, fontWeight: 800, flexShrink: 0 }}>
Ticket chat ini telah {status === "resolved" ? "DITERIMA & SELESAI" : "DITOLAK"}.
</div>
)}
</div>
);
};

// ===== DASHBOARD OVERLAY =====
const DashboardOverlay = ({ user, db, onClose, onOpenAppealChat }: { user: any; db: any; onClose: () => void; onOpenAppealChat: (reason: string, message: string) => void; }) => {
const overlayRef = useRef<HTMLDivElement>(null);
const closeIconRef = useRef<HTMLDivElement>(null);
const [isClosing, setIsClosing] = useState(false);
const [activeTab, setActiveTab] = useState<"main" | "settings" | "security" | "status" | "manage-banding">("main");
const [isAnonymous, setIsAnonymous] = useState(false);
const [saving, setSaving] = useState(false);
const [loading, setLoading] = useState(true);
const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
const [passkeyCount, setPasskeyCount] = useState(0);
const [quickBanStatus, setQuickBanStatus] = useState<AccountStatusInfo>({ isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true });
const [appealTickets, setAppealTickets] = useState<AppealTicket[]>([]);
const [selectedAppealTicket, setSelectedAppealTicket] = useState<AppealTicket | null>(null);

useEffect(() => {
if (!user || !db) return;
let active = true;
const unsubBot = onSnapshot(doc(db, "bot_blocks", user.uid), (snap) => {
if (!active) return;
if (snap.exists() && snap.data().isBlocked === true) {
const d = snap.data();
setQuickBanStatus({ isBanned: true, reason: d.blockedReason || "Suspicious Activity", message: d.blockedMessage || "", canCreateTicket: d.canCreateTicket !== false, canSendMessage: d.canSendMessage !== false });
} else {
setQuickBanStatus({ isBanned: false, reason: "", message: "", canCreateTicket: true, canSendMessage: true });
}
});
const unsubUser = onSnapshot(doc(db, "users", user.uid), (snap) => {
if (!active) return;
if (snap.exists() && snap.data().botBlocked === true) {
const u = snap.data();
setQuickBanStatus({ isBanned: true, reason: u.botBlockedReason || "Blocked by system", message: u.botBlockedMessage || "", canCreateTicket: u.canCreateTicket !== false, canSendMessage: u.canSendMessage !== false });
}
});
return () => { active = false; unsubBot(); unsubUser(); };
}, [user, db]);

useEffect(() => {
if (!user || !db) { setLoading(false); return; }
getDoc(doc(db, "users", user.uid)).then((snap) => {
if (snap.exists()) {
const d = snap.data();
setIsAnonymous(d.isAnonymous === true);
setTwoFactorEnabled(d.twoFactorEnabled === true);
setPasskeyCount(Array.isArray(d.passkeys) ? d.passkeys.length : 0);
}
setLoading(false);
}).catch((err) => { console.error(err); setLoading(false); });
}, [user, db, activeTab]);

useEffect(() => {
if (!user || !db || user.email !== ADMIN_EMAIL) return;
const q = query(collection(db, "appeal_tickets"), orderBy("createdAt", "desc"));
const unsub = onSnapshot(q, (s: any) => {
const list: AppealTicket[] = [];
s.forEach((d: any) => list.push({ id: d.id, ...d.data() } as AppealTicket));
setAppealTickets(list);
});
return () => unsub();
}, [user, db]);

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
const handleToggleAnonymous = async () => {
if (!user || !db || saving) return;
setSaving(true);
const nv = !isAnonymous;
try { await updateDoc(doc(db, "users", user.uid), { isAnonymous: nv }); setIsAnonymous(nv); }
catch { alert("Gagal menyimpan pengaturan."); }
finally { setSaving(false); }
};

const handleAcceptAppeal = async (ticket: AppealTicket) => {
if (!db) return;
if (!confirm(`Terima banding dari ${ticket.userName}? User akan di-unban otomatis.`)) return;
try {
await unbanUser(ticket.userId);
const ticketRef = doc(db, "appeal_tickets", ticket.id);
await addDoc(collection(db, "appeal_tickets", ticket.id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah DITERIMA oleh ${AGENT_NAME}. Akun Anda telah diaktifkan kembali.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { 
status: "resolved", 
decision: "DITERIMA", 
decidedAt: serverTimestamp(), 
decidedBy: AGENT_NAME, 
typing: false, 
typingUserId: null, 
typingUserName: null, 
lastMessage: "Banding DITERIMA", 
lastMessageTime: serverTimestamp(), 
lastMessageSender: "Sistem" 
});
setSelectedAppealTicket(null);
alert(`Banding ${ticket.userName} telah diterima. User telah di-unban.`);
} catch (e) {
console.error(e);
alert("Gagal memproses penerimaan banding.");
}
};

const handleResolveAppeal = async (id: string) => {
if (!db) return;
if (!confirm("Tandai ticket sebagai SELESAI?")) return;
const ticketRef = doc(db, "appeal_tickets", id);
await addDoc(collection(db, "appeal_tickets", id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah SELESAI diproses oleh ${AGENT_NAME}.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { status: "resolved", decision: "SELESAI", decidedAt: serverTimestamp(), decidedBy: AGENT_NAME });
};
const handleRejectAppeal = async (id: string) => {
if (!db) return;
if (!confirm("TOLAK banding ini?")) return;
const ticketRef = doc(db, "appeal_tickets", id);
await addDoc(collection(db, "appeal_tickets", id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah DITOLAK oleh ${AGENT_NAME}.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { status: "closed", decision: "DITOLAK", decidedAt: serverTimestamp(), decidedBy: AGENT_NAME });
};

const displayName = isAnonymous ? "Anonim" : user?.displayName || user?.email?.split("@")[0] || "User";
const gmailEmail = user?.email || "Email tidak tersedia";
const headerTitle = activeTab === "main" ? "Dashboard" : activeTab === "settings" ? "Pengaturan Privasi" : activeTab === "security" ? "Security Center" : activeTab === "manage-banding" ? "Manage Banding" : "Detail Status Akun";
return (
<div ref={overlayRef} style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "100%", maxWidth: "600px", backgroundColor: WHITE, zIndex: 9998, display: "flex", flexDirection: "column", fontFamily: FONT_FAMILY, color: BLUE, boxShadow: "-10px 0 40px rgba(0,0,0,0.2)", overflow: "hidden" }}>
<div style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
{(activeTab === "settings" || activeTab === "security" || activeTab === "status" || activeTab === "manage-banding") && (
<button onClick={() => setActiveTab("main")} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", display: "flex", alignItems: "center", padding: 0 }}><ChevronLeftIcon size={24} color={BLUE} /></button>
)}
<h2 style={{ fontSize: "28px", fontWeight: 800, margin: 0, color: BLUE }}>{headerTitle}</h2>
</div>
<button onClick={handleClose} onMouseEnter={handleIconEnter} onMouseLeave={handleIconLeave} disabled={isClosing} style={{ background: BLUE, border: "none", color: WHITE, borderRadius: "50%", width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", cursor: isClosing ? "not-allowed" : "pointer" }}>
<div ref={closeIconRef} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><PlusIcon size={24} color={WHITE} /></div>
</button>
</div>
<div style={{ padding: "0 24px 24px 24px", flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
{activeTab === "security" ? (
<SecurityCenterPanel user={user} db={db} onBack={() => setActiveTab("main")} />
) : activeTab === "status" ? (
<AccountStatusPage user={user} db={db} onBack={() => setActiveTab("main")} onOpenAppealChat={onOpenAppealChat} />
) : activeTab === "manage-banding" ? (
<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
<h3 style={{ fontSize: "18px", fontWeight: 700, color: BLUE }}>Daftar Permintaan Banding</h3>
{appealTickets.length === 0 ? (
<div style={{ textAlign: "center", color: "#999", padding: "20px" }}>Tidak ada permintaan banding.</div>
) : (
<>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{appealTickets.map((t) => {
const isSelected = selectedAppealTicket?.id === t.id;
const meta = appealStatusMeta(t.status);
return (
<div key={t.id} 
onClick={() => setSelectedAppealTicket(t)}
style={{ backgroundColor: isSelected ? BLUE : "#F0F4FF", borderRadius: "12px", padding: "16px", border: `1.5px solid ${isSelected ? BLUE : "rgba(13,60,252,0.1)"}`, display: "flex", flexDirection: "column", gap: "10px", cursor: "pointer", transition: "all 0.2s" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
<div style={{ width: "36px", height: "36px", borderRadius: "50%", backgroundColor: isSelected ? WHITE : BLUE, color: isSelected ? BLUE : WHITE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, overflow: "hidden", flexShrink: 0 }}>
{t.userPhoto ? <img src={t.userPhoto} alt={t.userName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : t.userName.charAt(0).toUpperCase()}
</div>
<div>
<div style={{ fontWeight: 700, fontSize: "14px", color: isSelected ? WHITE : BLUE }}>{t.userName}</div>
<div style={{ fontSize: "11px", color: isSelected ? "rgba(255,255,255,0.8)" : "#666" }}>{t.userEmail}</div>
</div>
</div>
<StabiloBadge label={meta.label} bg={isSelected ? WHITE : meta.bg} text={isSelected ? BLUE : meta.text} border={isSelected ? WHITE : meta.border} size="sm" />
</div>
<div style={{ fontSize: "12px", color: isSelected ? "rgba(255,255,255,0.9)" : "#555", fontStyle: "italic" }}>Alasan: {t.banReason}</div>
</div>
);
})}
</div>
{selectedAppealTicket && (
<div style={{ marginTop: "16px" }}>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
<h4 style={{ fontSize: "16px", fontWeight: 700, color: BLUE, margin: 0 }}>Chat dengan {selectedAppealTicket.userName}</h4>
<button onClick={() => setSelectedAppealTicket(null)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "18px" }}>×</button>
</div>
<DashboardAppealChat 
user={user} 
db={db} 
appealTicket={selectedAppealTicket} 
isAdmin={true}
onAccept={() => handleAcceptAppeal(selectedAppealTicket)}
onResolve={() => handleResolveAppeal(selectedAppealTicket.id)}
onReject={() => handleRejectAppeal(selectedAppealTicket.id)}
/>
</div>
)}
</>
)}
</div>
) : activeTab === "main" ? (
<>
<div style={{ backgroundColor: BLUE, borderRadius: "24px", padding: "24px", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "16px", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
<div style={{ width: "64px", height: "64px", borderRadius: "8px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
{user?.photoURL && !isAnonymous ? <img src={user.photoURL} alt="User" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "28px", fontWeight: 800, color: BLUE }}>{displayName.charAt(0).toUpperCase()}</span>}
</div>
<div style={{ flex: 1, minWidth: 0 }}>
<h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: WHITE, wordBreak: "break-word" }}>{displayName}</h3>
<p style={{ fontSize: "14px", margin: 0, color: "rgba(255,255,255,0.8)", wordBreak: "break-word" }}>{gmailEmail}</p>
</div>
</div>
<p style={{ fontSize: "14px", lineHeight: 1.6, color: "rgba(255,255,255,0.9)", margin: 0 }}>Selamat datang di Dashboard Anda. Kelola pengaturan akun dan aktivitas Anda di sini.</p>
</div>
<button
onClick={() => setActiveTab("status")}
style={{ display: "flex", width: "100%", textAlign: "left", backgroundColor: BLUE, borderRadius: "20px", padding: "20px", marginBottom: "20px", border: "none", cursor: "pointer", fontFamily: FONT_FAMILY, color: WHITE, flexDirection: "column", gap: "12px", boxShadow: "0 12px 32px rgba(13,60,252,0.3)", boxSizing: "border-box" }}
>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", width: "100%" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
<div style={{ width: "44px", height: "44px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
{quickBanStatus.isBanned ? <ShieldBanIcon size={24} color={RED} /> : <ShieldCheckIcon size={24} color={GREEN} />}
</div>
<div style={{ textAlign: "left", minWidth: 0 }}>
<div style={{ fontSize: "16px", fontWeight: 800, color: WHITE }}>Status Akun</div>
<div style={{ fontSize: "12px", color: WHITE, opacity: 0.85, fontWeight: 600 }}>Lihat detail status akun Anda</div>
</div>
</div>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 12px", backgroundColor: WHITE, borderRadius: "10px", flexShrink: 0 }}>
<span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: quickBanStatus.isBanned ? RED : GREEN, animation: "statusPulse 1.4s ease-in-out infinite" }} />
<span style={{ fontSize: "11px", fontWeight: 800, color: BLUE, letterSpacing: "0.06em", textTransform: "uppercase" }}>{quickBanStatus.isBanned ? "BANNED" : "NORMAL"}</span>
</div>
</div>
<div style={{ display: "flex", alignItems: "center", gap: "6px", color: WHITE, fontSize: "12px", fontWeight: 700, opacity: 0.9 }}>
<span>Klik untuk detail</span>
<ArrowRightIcon size={14} color={WHITE} />
</div>
</button>
{user?.email === ADMIN_EMAIL && (
<button
onClick={() => setActiveTab("manage-banding")}
style={{ display: "flex", width: "100%", textAlign: "left", backgroundColor: BLUE, borderRadius: "20px", padding: "20px", marginBottom: "20px", border: "none", cursor: "pointer", fontFamily: FONT_FAMILY, color: WHITE, flexDirection: "column", gap: "12px", boxShadow: "0 12px 32px rgba(13,60,252,0.3)", boxSizing: "border-box" }}
>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", width: "100%" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
<div style={{ width: "44px", height: "44px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
<ChatIcon size={24} color={BLUE} />
</div>
<div style={{ textAlign: "left", minWidth: 0 }}>
<div style={{ fontSize: "16px", fontWeight: 800, color: WHITE }}>Manage Banding</div>
<div style={{ fontSize: "12px", color: WHITE, opacity: 0.85, fontWeight: 600 }}>Kelola permintaan banding user</div>
</div>
</div>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "6px 12px", backgroundColor: WHITE, borderRadius: "10px", flexShrink: 0 }}>
<span style={{ fontSize: "11px", fontWeight: 800, color: BLUE, letterSpacing: "0.06em", textTransform: "uppercase" }}>{appealTickets.length} New</span>
</div>
</div>
<div style={{ display: "flex", alignItems: "center", gap: "6px", color: WHITE, fontSize: "12px", fontWeight: 700, opacity: 0.9 }}>
<span>Klik untuk kelola</span>
<ArrowRightIcon size={14} color={WHITE} />
</div>
</button>
)}
<div style={{ backgroundColor: BLUE, borderRadius: "24px", padding: "24px", marginBottom: "20px", display: "flex", flexDirection: "column", gap: "12px", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<div style={{ width: "40px", height: "40px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center" }}><TrustIcon size={24} color={BLUE} /></div>
<h3 style={{ fontSize: "20px", fontWeight: 700, margin: 0, color: WHITE }}>Pengaturan Privasi</h3>
</div>
<p style={{ fontSize: "14px", lineHeight: 1.6, color: "rgba(255,255,255,0.9)", margin: 0 }}>Atur privasi akun Anda, termasuk menyembunyikan nama asli dan menampilkan diri sebagai anonim.</p>
<button onClick={() => setActiveTab("settings")} style={{ alignSelf: "flex-start", padding: "10px 20px", backgroundColor: WHITE, color: BLUE, border: "none", borderRadius: "10px", fontSize: "14px", fontWeight: 700, cursor: "pointer", marginTop: "8px" }}>Buka Pengaturan</button>
</div>
<div style={{ backgroundColor: BLUE, borderRadius: "24px", padding: "24px", marginBottom: "24px", display: "flex", flexDirection: "column", gap: "12px", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<div style={{ width: "40px", height: "40px", borderRadius: "12px", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center" }}><ShieldLockIcon size={24} color={BLUE} /></div>
<h3 style={{ fontSize: "20px", fontWeight: 700, margin: 0, color: WHITE }}>Menuru Security Center</h3>
</div>
<p style={{ fontSize: "14px", lineHeight: 1.6, color: "rgba(255,255,255,0.9)", margin: 0 }}>Aktifkan Google Authenticator (setup 1x permanen) dan Passkey (WebAuthn) untuk perlindungan berlapis.</p>
<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "8px", color: WHITE, fontSize: "12px", fontWeight: 700 }}>
<span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: twoFactorEnabled ? GREEN : "#f59e0b" }} />
Google Auth: {twoFactorEnabled ? "Aktif" : "Belum"}
</span>
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "8px", color: WHITE, fontSize: "12px", fontWeight: 700 }}>
<span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: passkeyCount > 0 ? GREEN : "#f59e0b" }} />
Passkey: {passkeyCount} terdaftar
</span>
</div>
<button onClick={() => setActiveTab("security")} style={{ alignSelf: "flex-start", padding: "10px 20px", backgroundColor: WHITE, color: BLUE, border: "none", borderRadius: "10px", fontSize: "14px", fontWeight: 700, cursor: "pointer", marginTop: "8px" }}>Buka Security Center</button>
</div>
<div style={{ marginTop: "auto", paddingTop: "40px", textAlign: "center", overflow: "hidden" }}>
<span style={{ fontFamily: FONT_FAMILY, fontSize: "250px", fontWeight: 400, color: BLUE, letterSpacing: "-0.05em", lineHeight: 0.8, display: "block", userSelect: "none" }}>Menuru</span>
</div>
</>
) : (
<div style={{ display: "flex", flexDirection: "column", gap: "24px", flex: 1 }}>
<div style={{ backgroundColor: "#F0F4FF", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
<div style={{ width: "64px", height: "64px", borderRadius: "8px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
{user?.photoURL && !isAnonymous ? <img src={user.photoURL} alt="User" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "28px", fontWeight: 800, color: WHITE }}>{displayName.charAt(0).toUpperCase()}</span>}
</div>
<div style={{ flex: 1, minWidth: 0 }}>
<h3 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: BLUE, wordBreak: "break-word" }}>{displayName}</h3>
<p style={{ fontSize: "14px", margin: 0, color: BLUE, opacity: 0.8, wordBreak: "break-word" }}>{gmailEmail}</p>
</div>
</div>
</div>
<div style={{ backgroundColor: "#F0F4FF", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", boxSizing: "border-box" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
<div style={{ width: "40px", height: "40px", borderRadius: "12px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}><TrustIcon size={24} color={WHITE} /></div>
<h3 style={{ fontSize: "20px", fontWeight: 700, margin: 0, color: BLUE }}>Sembunyikan Nama (Anonim)</h3>
</div>
<p style={{ fontSize: "14px", lineHeight: 1.6, color: BLUE, margin: 0 }}>Jika diaktifkan, nama Anda diganti menjadi <strong>"Anonim"</strong> di seluruh platform.</p>
<button onClick={handleToggleAnonymous} disabled={saving || loading} style={{ alignSelf: "flex-start", padding: "12px 24px", backgroundColor: isAnonymous ? BLUE : "transparent", color: isAnonymous ? WHITE : BLUE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "14px", fontWeight: 700, cursor: saving || loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "8px" }}>
{saving ? "Menyimpan..." : isAnonymous ? "Anonim Aktif" : "Aktifkan Anonim"}
</button>
</div>
<div style={{ marginTop: "auto", paddingTop: "40px", textAlign: "left", overflow: "hidden" }}>
<span style={{ fontFamily: FONT_FAMILY, fontSize: "250px", fontWeight: 400, color: BLUE, letterSpacing: "-0.05em", lineHeight: 0.9, display: "block", userSelect: "none", textTransform: "lowercase" }}>ru 2026</span>
</div>
</div>
)}
</div>
<style jsx>{`
@keyframes statusPulse {
0%, 100% { opacity: 1; transform: scale(1); }
50% { opacity: 0.4; transform: scale(1.35); }
}
`}</style>
</div>
);
};

// ===== RIGHT NAVBAR =====
const RightNavbar = ({ user, auth, db, onOpenDashboard }: { user: any; auth: any; db: any; onOpenDashboard: () => void; }) => {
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
<span style={{ color: WHITE, fontSize: "14px", fontWeight: 700, letterSpacing: "0.02em", fontFamily: FONT_FAMILY, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: "6px" }}>{displayNameAnon}{userIsAdmin && <VerifiedBadgeWhite size={18} />}</span>
</div>
<button onClick={onOpenDashboard} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, boxShadow: "0 8px 24px rgba(13,60,252,0.35)", fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>Dashboard<NorthEastArrow size={16} color={WHITE} /></button>
<button onClick={handleLogout} style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 16px", backgroundColor: BLUE, color: WHITE, borderRadius: "10px", border: `1px solid ${BLUE}`, boxShadow: "0 8px 24px rgba(13,60,252,0.35)", fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 700, cursor: "pointer" }}>Logout<LogoutIcon size={16} color={WHITE} /></button>
</div>
</div>
);
};

// ===== ONBOARDING TOUR =====
const OnboardingTour = ({ steps, onComplete, isActive, currentStep, setCurrentStep }: any) => {
const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
const step = steps[currentStep];
useEffect(() => {
if (!isActive || !step) return;
const updateRect = () => {
const el = document.querySelector(`[data-tour="${step.target}"]`);
if (el) {
const rect = el.getBoundingClientRect();
setTargetRect(rect);
const tw = 340, th = 200, gap = 14;
let top = 0, left = 0;
let pos = step.position || "bottom";
const sb = window.innerHeight - rect.bottom, sa = rect.top, sr = window.innerWidth - rect.right, sl = rect.left;
if (pos === "bottom" && sb < th + gap) pos = sa > sb ? "top" : "bottom";
if (pos === "top" && sa < th + gap) pos = sb > sa ? "bottom" : "top";
if (pos === "right" && sr < tw + gap) pos = sl > sr ? "left" : "right";
if (pos === "left" && sl < tw + gap) pos = sr > sl ? "right" : "left";
if (pos === "bottom") { top = rect.bottom + gap; left = rect.left + rect.width / 2 - tw / 2; }
else if (pos === "top") { top = rect.top - th - gap; left = rect.left + rect.width / 2 - tw / 2; }
else if (pos === "left") { top = rect.top + rect.height / 2 - th / 2; left = rect.left - tw - gap; }
else if (pos === "right") { top = rect.top + rect.height / 2 - th / 2; left = rect.right + gap; }
const pad = 12;
if (left < pad) left = pad;
if (left + tw > window.innerWidth - pad) left = window.innerWidth - tw - pad;
if (top < pad) top = pad;
if (top + th > window.innerHeight - pad) top = window.innerHeight - th - pad;
setTooltipPos({ top, left });
} else setTargetRect(null);
};
updateRect();
const el = document.querySelector(`[data-tour="${step.target}"]`);
if (el) (el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
const t = setTimeout(updateRect, 400);
window.addEventListener("resize", updateRect);
window.addEventListener("scroll", updateRect, true);
return () => { window.removeEventListener("resize", updateRect); window.removeEventListener("scroll", updateRect, true); clearTimeout(t); };
}, [isActive, currentStep, step]);
if (!isActive || !step) return null;
const next = () => currentStep < steps.length - 1 ? setCurrentStep(currentStep + 1) : onComplete();
const prev = () => currentStep > 0 && setCurrentStep(currentStep - 1);
const skip = () => onComplete();
return (
<>
<div onClick={skip} style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", zIndex: 9998, pointerEvents: "auto" }} />
{targetRect && <div style={{ position: "fixed", top: targetRect.top - 6, left: targetRect.left - 6, width: targetRect.width + 12, height: targetRect.height + 12, borderRadius: "12px", boxShadow: `0 0 0 9999px rgba(0,0,0,0.6), 0 0 0 3px ${BLUE}`, zIndex: 9999, pointerEvents: "none", transition: "all 0.3s ease" }} />}
<div style={{ position: "fixed", top: tooltipPos.top, left: tooltipPos.left, width: "340px", backgroundColor: BLUE, borderRadius: "14px", padding: "22px 24px", zIndex: 10000, fontFamily: FONT_FAMILY, transition: "all 0.3s ease" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
<span style={{ fontSize: "11px", fontWeight: 700, color: WHITE, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.9 }}>Step {currentStep + 1} of {steps.length}</span>
<button onClick={skip} style={{ background: "transparent", border: "none", color: WHITE, cursor: "pointer", fontSize: "18px", fontFamily: FONT_FAMILY, padding: 0, lineHeight: 1, opacity: 0.9 }}>×</button>
</div>
<h4 style={{ fontSize: "18px", fontWeight: 700, color: WHITE, margin: 0, marginBottom: "8px" }}>{step.title}</h4>
<p style={{ fontSize: "13px", fontWeight: 400, color: WHITE, margin: 0, marginBottom: "18px", lineHeight: 1.5, opacity: 0.95 }}>{step.content}</p>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
<button onClick={prev} disabled={currentStep === 0} style={{ padding: "7px 14px", backgroundColor: "transparent", color: currentStep === 0 ? "rgba(255,255,255,0.4)" : WHITE, border: currentStep === 0 ? "1px solid rgba(255,255,255,0.2)" : `1px solid ${WHITE}`, borderRadius: "8px", fontSize: "12px", fontWeight: 600, cursor: currentStep === 0 ? "not-allowed" : "pointer", fontFamily: FONT_FAMILY }}>Back</button>
<button onClick={skip} style={{ padding: "7px 14px", backgroundColor: "transparent", color: WHITE, border: "none", borderRadius: "8px", fontSize: "12px", fontWeight: 500, cursor: "pointer", fontFamily: FONT_FAMILY, opacity: 0.8 }}>Skip Tour</button>
<button onClick={next} style={{ padding: "7px 18px", backgroundColor: WHITE, color: BLUE, border: "none", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", gap: "6px" }}>{currentStep === steps.length - 1 ? "Finish" : "Next"}<NorthEastArrow size={14} color={BLUE} /></button>
</div>
<div style={{ display: "flex", justifyContent: "center", gap: "5px", marginTop: "14px" }}>
{steps.map((_: any, i: number) => (<div key={i} style={{ width: i === currentStep ? "18px" : "6px", height: "6px", borderRadius: "3px", backgroundColor: i === currentStep ? WHITE : "rgba(255,255,255,0.35)", transition: "all 0.3s ease" }} />))}
</div>
</div>
</>
);
};

// ===== ROLLING NEW MESSAGE =====
const RollingNewMessage = ({ senderName, message }: { senderName: string; message: string; isFromAgent: boolean }) => {
const containerRef = useRef<HTMLDivElement>(null);
const textRef = useRef<HTMLDivElement>(null);
const prevMessageRef = useRef<string>("");
useEffect(() => {
if (!containerRef.current || !textRef.current) return;
if (message === prevMessageRef.current) return;
prevMessageRef.current = message;
gsap.killTweensOf([containerRef.current, textRef.current]);
gsap.set(containerRef.current, { height: 0, opacity: 0 });
gsap.set(textRef.current, { yPercent: 120, opacity: 0, rotateX: -90, transformOrigin: "50% 100%" });
const tl = gsap.timeline();
tl.to(containerRef.current, { height: 24, opacity: 1, duration: 0.4, ease: "power2.out" }).to(textRef.current, { yPercent: 0, opacity: 1, rotateX: 0, duration: 0.6, ease: "back.out(1.7)" }, "-=0.2");
return () => tl.kill();
}, [message]);
const safeMessage = typeof message === "string" ? message : "";
return (
<div ref={containerRef} style={{ overflow: "hidden", height: 0, opacity: 0, display: "flex", alignItems: "center", gap: "6px", fontFamily: FONT_FAMILY, fontSize: "13px", whiteSpace: "nowrap", paddingLeft: "4px" }}>
<div ref={textRef} style={{ display: "flex", alignItems: "center", gap: "6px", overflow: "hidden", width: "100%" }}>
<span style={{ fontWeight: 700, color: BLUE, flexShrink: 0 }}>{senderName}</span>
<span style={{ color: "#666", flexShrink: 0 }}>from</span>
<span style={{ color: BLUE, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontStyle: "italic", fontWeight: 500 }}>{safeMessage.length > 60 ? safeMessage.substring(0, 60) + "..." : safeMessage}</span>
</div>
</div>
);
};

// ===== CLOSE ROOM BUTTON =====
const CloseRoomButton = ({ onConfirm, disabled }: { onConfirm: () => void; disabled?: boolean }) => {
const btnRef = useRef<HTMLButtonElement>(null);
const iconRef = useRef<HTMLDivElement>(null);
useEffect(() => { if (iconRef.current) gsap.fromTo(iconRef.current, { rotate: 0, scale: 0.7, opacity: 0 }, { rotate: 360, scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.6)" }); }, []);
const handleEnter = () => { if (disabled) return; if (btnRef.current) gsap.to(btnRef.current, { scale: 1.08, duration: 0.25, ease: "power2.out" }); if (iconRef.current) gsap.to(iconRef.current, { rotate: "+=90", duration: 0.35, ease: "power2.out" }); };
const handleLeave = () => { if (disabled) return; if (btnRef.current) gsap.to(btnRef.current, { scale: 1, duration: 0.25, ease: "power2.out" }); };
const handleClick = () => { if (disabled) return; if (btnRef.current) gsap.timeline().to(btnRef.current, { scale: 0.92, duration: 0.12, ease: "power2.in" }).to(btnRef.current, { scale: 1, duration: 0.2, ease: "back.out(2)" }); onConfirm(); };
return (
<button ref={btnRef} onClick={handleClick} onMouseEnter={handleEnter} onMouseLeave={handleLeave} disabled={disabled} style={{ width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: WHITE, border: `1.5px solid ${WHITE}`, borderRadius: "8px", cursor: disabled ? "not-allowed" : "pointer", padding: 0, opacity: disabled ? 0.4 : 1 }}>
<div ref={iconRef} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}><CloseIcon size={16} color={BLUE} /></div>
</button>
);
};

// ===== BANNED BANNER =====
const BannedInfoBanner = ({ banReason, banMessage, onAppeal, hasAppeal, appealStatus }: { banReason: string; banMessage: string; onAppeal: () => void; hasAppeal: boolean; appealStatus?: string }) => {
const ref = useRef<HTMLDivElement>(null);
useEffect(() => { if (ref.current) gsap.fromTo(ref.current, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }); }, []);
const finished = appealStatus === "resolved" || appealStatus === "closed";
const meta = appealStatusMeta(appealStatus);
const getButtonText = () => {
if (!hasAppeal) return "Ajukan Banding";
if (finished) return "Ticket Chat";
return "Banding Sedang Diproses — Buka Ticket";
};
return (
<div ref={ref} style={{ backgroundColor: BLUE, padding: "20px 24px", display: "flex", flexDirection: "column", gap: "12px", borderBottom: `2px solid ${WHITE}`, flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><ShieldBanIcon size={28} color={WHITE} /><span style={{ fontSize: "18px", fontWeight: 800, color: WHITE, fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase" }}>Account Permanently Banned</span></div>
<div style={{ fontSize: "14px", color: WHITE, fontFamily: FONT_FAMILY, lineHeight: 1.5, opacity: 0.95 }}><strong>Reason:</strong> {banReason || "Suspicious Activity"}</div>
{banMessage && <div style={{ fontSize: "13px", color: WHITE, fontFamily: FONT_FAMILY, lineHeight: 1.5, opacity: 0.9, padding: "10px 14px", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.3)" }}>{banMessage}</div>}
{hasAppeal && (
<div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
<span style={{ fontSize: 13, color: WHITE, fontWeight: 700, fontFamily: FONT_FAMILY }}>
{appealStatus === "resolved" ? "Banding telah diterima & selesai" : appealStatus === "closed" ? "Banding telah ditolak" : "Banding sedang diproses"}
</span>
<StabiloBadge label={meta.label} bg={WHITE} text={BLUE} border={WHITE} size="sm" />
</div>
)}
<button onClick={onAppeal} style={{ alignSelf: "flex-start", padding: "10px 18px", backgroundColor: WHITE, color: BLUE, border: `1.5px solid ${WHITE}`, borderRadius: "8px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: "8px" }}>
{getButtonText()}
<ArrowRightIcon size={14} color={BLUE} />
</button>
</div>
);
};

// ===== APPEAL CHAT ROOM (BODY UTAMA) =====
const AppealChatRoom = ({ user, isAdmin, db, appealTicket, onClose }: any) => {
const [messages, setMessages] = useState<AppealMessage[]>([]);
const [messageText, setMessageText] = useState("");
const [replyTo, setReplyTo] = useState<AppealMessage | null>(null);
const [encryptionReady, setEncryptionReady] = useState(false);
const [status, setStatus] = useState<string>(appealTicket?.status || "waiting");
const messagesEndRef = useRef<HTMLDivElement>(null);
const chatRef = useRef<HTMLDivElement>(null);
const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
const typingName = useRealtimeTypingAppeal(db, appealTicket?.id, user?.uid);
useEffect(() => { getCryptoKey().then(() => setEncryptionReady(true)).catch(() => setEncryptionReady(true)); }, []);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(query(collection(db, "appeal_tickets", appealTicket.id, "messages"), orderBy("timestamp", "asc")), async (snap: any) => {
const list: AppealMessage[] = [];
for (const d of snap.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } list.push({ id: d.id, ...data, text } as AppealMessage); }
setMessages(list);
requestAnimationFrame(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; });
});
return () => unsub();
}, [db, appealTicket]);
useEffect(() => {
if (!db || !appealTicket) return;
const unsub = onSnapshot(doc(db, "appeal_tickets", appealTicket.id), (snap: any) => {
if (!snap.exists()) return;
const d = snap.data();
setStatus(d.status || "waiting");
});
return () => unsub();
}, [db, appealTicket]);
useEffect(() => {
if (!db || !appealTicket || !user) return;
messages.filter((m) => m.senderId !== user.uid && m.senderId !== "system" && !m.read).forEach(async (msg) => { await updateDoc(doc(db, "appeal_tickets", appealTicket.id, "messages", msg.id), { read: true, deliveryStatus: "read" }); });
}, [messages, appealTicket, db, user]);
const finished = status === "resolved" || status === "closed";
const meta = appealStatusMeta(status);
const handleTyping = async (e: React.ChangeEvent<HTMLInputElement>) => {
const value = e.target.value; setMessageText(value);
if (!appealTicket || !user || !db || finished) return;
const ref = doc(db, "appeal_tickets", appealTicket.id);
const nm = isAdmin ? AGENT_NAME : (user.displayName || user.email || "User");
await updateDoc(ref, value.length ? { typing: true, typingUserId: user.uid, typingUserName: nm } : { typing: false, typingUserId: null, typingUserName: null });
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
typingTimeoutRef.current = setTimeout(async () => { await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null }); }, 2000);
};
const sendMessage = async () => {
if (!db || !appealTicket || !messageText.trim() || !user || !encryptionReady || finished) return;
try {
const ticketRef = doc(db, "appeal_tickets", appealTicket.id);
await updateDoc(ticketRef, { typing: false, typingUserId: null, typingUserName: null });
const senderName = isAdmin ? AGENT_NAME : user.displayName || user.email || "User";
const enc = await encryptMessage(messageText.trim());
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { senderId: user.uid, senderName, text: enc, timestamp: serverTimestamp(), read: false, isEncrypted: true, deliveryStatus: "sent", replyTo: replyTo ? { messageId: replyTo.id, senderName: replyTo.senderName, text: replyTo.text.length > 50 ? replyTo.text.substring(0, 50) + "..." : replyTo.text } : null });
await updateDoc(ticketRef, { lastMessage: messageText.trim(), lastMessageTime: serverTimestamp(), lastMessageSender: senderName, ...(status === "waiting" ? { status: "active" } : {}), ...(isAdmin ? { agentId: user.uid, agentName: AGENT_NAME } : {}) });
setMessageText(""); setReplyTo(null);
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
} catch (e) { console.error(e); alert("An error occurred."); }
};

const handleAccept = async () => {
if (!db || !appealTicket || !isAdmin) return;
if (!confirm(`TERIMA banding dari ${appealTicket.userName}? User akan di-unban otomatis.`)) return;
try {
await unbanUser(appealTicket.userId);
const ticketRef = doc(db, "appeal_tickets", appealTicket.id);
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah DITERIMA oleh ${AGENT_NAME}. Akun Anda telah diaktifkan kembali.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { 
status: "resolved", 
decision: "DITERIMA", 
decidedAt: serverTimestamp(), 
decidedBy: AGENT_NAME, 
typing: false, 
typingUserId: null, 
typingUserName: null, 
lastMessage: "Banding DITERIMA", 
lastMessageTime: serverTimestamp(), 
lastMessageSender: "Sistem" 
});
} catch (e) { console.error(e); alert("Gagal memproses."); }
};

const handleReject = async () => {
if (!db || !appealTicket || !isAdmin) return;
if (!confirm("TOLAK banding ini?")) return;
try {
const ticketRef = doc(db, "appeal_tickets", appealTicket.id);
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah DITOLAK oleh ${AGENT_NAME}.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { 
status: "closed", 
decision: "DITOLAK", 
decidedAt: serverTimestamp(), 
decidedBy: AGENT_NAME, 
typing: false, 
typingUserId: null, 
typingUserName: null, 
lastMessage: "Banding DITOLAK", 
lastMessageTime: serverTimestamp(), 
lastMessageSender: "Sistem" 
});
} catch (e) { console.error(e); alert("Gagal memproses."); }
};

const handleResolve = async () => {
if (!db || !appealTicket || !isAdmin) return;
if (!confirm("Tandai ticket sebagai SELESAI?")) return;
try {
const ticketRef = doc(db, "appeal_tickets", appealTicket.id);
await addDoc(collection(db, "appeal_tickets", appealTicket.id, "messages"), { 
senderId: "system", 
senderName: "Sistem", 
text: `Banding telah SELESAI diproses oleh ${AGENT_NAME}.`, 
timestamp: serverTimestamp(), 
read: false, 
isEncrypted: false, 
deliveryStatus: "sent" 
});
await updateDoc(ticketRef, { 
status: "resolved", 
decision: "SELESAI", 
decidedAt: serverTimestamp(), 
decidedBy: AGENT_NAME, 
typing: false, 
typingUserId: null, 
typingUserName: null, 
lastMessage: "Banding SELESAI", 
lastMessageTime: serverTimestamp(), 
lastMessageSender: "Sistem" 
});
} catch (e) { console.error(e); alert("Gagal memproses."); }
};

const renderDeliveryStatus = (msg: AppealMessage, isMine: boolean) => {
if (!isMine) return null;
let label = "Sent"; let icon = <CheckIcon size={11} color="#ffffff" />;
if (msg.read) { label = "Read"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "delivered") { label = "Delivered"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "sending") { label = "Sending"; icon = <ClockIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "failed") { label = "Failed"; icon = <ErrorIcon size={11} color="#ffffff" />; }
return (<span style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "10px", color: "#ffffff", fontFamily: FONT_FAMILY, fontWeight: 500 }}>{label}{icon}</span>);
};
const formatTime = (t: any) => { if (!t) return ""; const d = t.toDate ? t.toDate() : new Date(t); return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }); };
return (
<div style={{ display: "flex", flexDirection: "column", height: "100%", backgroundColor: WHITE, borderRadius: "12px", overflow: "hidden", border: `2px solid ${BLUE}` }}>
<div style={{ padding: "16px 20px", backgroundColor: BLUE, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, gap: 12 }}>
<div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
<div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
{isAdmin ? (appealTicket.userPhoto ? <img src={appealTicket.userPhoto} alt={appealTicket.userName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 16, fontWeight: 800, color: BLUE }}>{appealTicket.userName?.charAt(0).toUpperCase()}</span>) : <AgentIcon size={24} color={BLUE} />}
</div>
<div style={{ minWidth: 0 }}>
<div style={{ fontWeight: 700, fontSize: 16, color: WHITE, fontFamily: FONT_FAMILY, display: "flex", alignItems: "center" }}>
{isAdmin ? appealTicket.userName : AGENT_NAME}
{!isAdmin && <VerifiedSeal size={14} variant="white-on-blue" />}
</div>
<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
{isAdmin ? <AdminPresenceStatus /> : <UserPresenceStatus userId={appealTicket?.userId} />}
{typingName && <span style={{ fontSize: 10, color: WHITE, fontStyle: "italic", fontWeight: 700, fontFamily: FONT_FAMILY }}>{typingName} sedang mengetik...</span>}
</div>
</div>
</div>
<button onClick={onClose} style={{ background: "transparent", border: `1.5px solid ${WHITE}`, color: WHITE, borderRadius: "8px", padding: "6px 14px", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: FONT_FAMILY, flexShrink: 0 }}>Tutup</button>
</div>
<div style={{ padding: "12px 20px", backgroundColor: "rgba(13,60,252,0.08)", borderBottom: `1px solid ${BLUE}30`, flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
<div style={{ fontSize: "12px", color: BLUE, fontFamily: FONT_FAMILY, fontWeight: 600 }}><strong>Alasan banned:</strong> {appealTicket.banReason || "Suspicious Activity"}</div>
<StabiloBadge label={meta.label} bg={WHITE} text={BLUE} border={WHITE} size="sm" />
</div>
<div ref={chatRef} className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", minHeight: 0 }}>
{messages.length === 0 ? <div style={{ textAlign: "center", color: "#999", fontSize: "14px", padding: "30px 0", fontFamily: FONT_FAMILY }}>Belum ada pesan pada ticket ini.</div> : messages.map((msg, idx) => {
if (msg.senderId === "system") return (<div key={msg.id || idx} style={{ alignSelf: "center", maxWidth: "92%", textAlign: "center", backgroundColor: "#f4f4f5", border: `1px solid ${BLUE}30`, borderRadius: 10, padding: "8px 16px", fontSize: 12, fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY }}>{msg.text}</div>);
const isMine = msg.senderId === user?.uid;
return (
<div key={msg.id || idx} style={{ alignSelf: isMine ? "flex-end" : "flex-start", maxWidth: "75%" }}>
<div style={{ padding: "12px 16px", borderRadius: "12px", backgroundColor: isMine ? BLUE : "#f4f4f5", color: isMine ? WHITE : BLACK, fontSize: "14px", fontFamily: FONT_FAMILY, wordBreak: "break-word", border: isMine ? "none" : "1px solid rgba(0,0,0,0.05)" }}>
{!isMine && <div style={{ fontSize: "12px", fontWeight: 700, color: BLUE, marginBottom: "4px", display: "flex", alignItems: "center" }}>{msg.senderName}{msg.senderName === AGENT_NAME && <VerifiedSeal size={12} variant="blue-on-white" />}</div>}
{msg.replyTo && <div style={{ padding: "6px 10px", backgroundColor: isMine ? "rgba(255,255,255,0.2)" : "rgba(13,60,252,0.1)", borderLeft: `3px solid ${isMine ? WHITE : BLUE}`, borderRadius: "4px", marginBottom: "6px", fontSize: "11px", color: isMine ? WHITE : BLUE, fontStyle: "italic", fontFamily: FONT_FAMILY }}><strong>{msg.replyTo.senderName}:</strong> {msg.replyTo.text}</div>}
<div>{msg.text}</div>
<div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "6px", marginTop: "5px" }}>{renderDeliveryStatus(msg, isMine)}<span style={{ fontSize: "10px", color: isMine ? WHITE : "#999" }}>{formatTime(msg.timestamp)}</span></div>
</div>
{!finished && <button onClick={() => setReplyTo(msg)} style={{ background: "transparent", border: "none", color: BLUE, fontSize: "10px", cursor: "pointer", fontFamily: FONT_FAMILY, fontWeight: 700, marginTop: "2px", display: "flex", alignItems: "center", gap: "4px" }}><ReplyIcon size={10} color={BLUE} />Reply</button>}
</div>
);
})}
{typingName && <TypingBubble name={typingName} />}
{finished && <AppealSystemNote status={status} />}
<div ref={messagesEndRef} />
</div>
{replyTo && !finished && <div style={{ padding: "8px 20px", backgroundColor: "rgba(13,60,252,0.06)", borderTop: `1px solid ${BLUE}20`, display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}><ReplyIcon size={14} color={BLUE} /><div style={{ flex: 1, fontSize: "12px", color: BLUE, fontFamily: FONT_FAMILY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong>{replyTo.senderName}:</strong> {replyTo.text}</div><button onClick={() => setReplyTo(null)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "16px", fontFamily: FONT_FAMILY, padding: 0, lineHeight: 1 }}>×</button></div>}
{isAdmin && !finished && (
<div style={{ padding: "10px 20px", borderTop: `1px solid ${BLUE}20`, display: "flex", gap: 10, backgroundColor: WHITE, flexShrink: 0, justifyContent: "center", flexWrap: "wrap" }}>
<button onClick={handleAccept} style={{ padding: "8px 16px", backgroundColor: LIME, color: BLACK, border: `1.5px solid ${LIME}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><CheckCircleIcon size={12} color={BLACK} />Terima</button>
<button onClick={handleReject} style={{ padding: "8px 16px", backgroundColor: BLUE, color: WHITE, border: `1.5px solid ${BLUE}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><XCircleIcon size={12} color={WHITE} />Tolak</button>
<button onClick={handleResolve} style={{ padding: "8px 16px", backgroundColor: BLACK, color: WHITE, border: `1.5px solid ${BLACK}`, borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase", letterSpacing: "0.5px", display: "inline-flex", alignItems: "center", gap: 6 }}><CheckIcon size={12} color={WHITE} />Selesai</button>
</div>
)}
{!finished ? (
<div style={{ padding: "14px 20px", borderTop: `1px solid ${BLUE}20`, display: "flex", gap: "10px", backgroundColor: WHITE, flexShrink: 0 }}>
<input type="text" value={messageText} onChange={handleTyping} onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey && messageText.trim()) { e.preventDefault(); sendMessage(); } }} placeholder="Tulis pesan banding..." style={{ flex: 1, padding: "12px 16px", border: `1px solid ${BLUE}40`, borderRadius: "10px", fontSize: "14px", outline: "none", fontFamily: FONT_FAMILY, backgroundColor: WHITE, color: BLUE }} />
<button onClick={sendMessage} disabled={!messageText.trim()} style={{ padding: "12px 24px", backgroundColor: messageText.trim() ? BLUE : "#ccc", color: WHITE, border: "none", borderRadius: "10px", cursor: messageText.trim() ? "pointer" : "not-allowed", fontFamily: FONT_FAMILY, fontSize: "13px", fontWeight: 800, letterSpacing: "0.5px", textTransform: "uppercase" }}>Kirim</button>
</div>
) : (
<div style={{ padding: "14px 20px", borderTop: `1px solid ${BLUE}20`, backgroundColor: status === "resolved" ? "rgba(0,0,0,0.04)" : "rgba(13,60,252,0.05)", textAlign: "center", fontFamily: FONT_FAMILY, fontSize: 13, color: status === "resolved" ? BLACK : BLUE, fontWeight: 800, flexShrink: 0 }}>
Ticket chat ini telah {status === "resolved" ? "DITERIMA & SELESAI" : "DITOLAK"}.
</div>
)}
</div>
);
};

// ===== LIVE CHAT AGENT =====
const LiveChatAgent = ({ user, isAdmin, db, auth, onOpenAppealChat, onOpenBannedAppealChat }: any) => {
const [tickets, setTickets] = useState<Ticket[]>([]);
const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
const [messages, setMessages] = useState<ChatMessage[]>([]);
const [messageText, setMessageText] = useState("");
const [showStartChat, setShowStartChat] = useState(false);
const [selectedTopic, setSelectedTopic] = useState("");
const [isMounted, setIsMounted] = useState(false);
const [banMessage, setBanMessage] = useState<string | null>(null);
const [isBanned, setIsBanned] = useState(false);
const [banReason, setBanReason] = useState("");
const [encryptionReady, setEncryptionReady] = useState(false);
const [checkingBan, setCheckingBan] = useState(true);
const [canCreateTicket, setCanCreateTicket] = useState(true);
const [canSendMessage, setCanSendMessage] = useState(true);
const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
const [appealTickets, setAppealTickets] = useState<AppealTicket[]>([]);
const [hasAppeal, setHasAppeal] = useState(false);
const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
const [ticketPreviews, setTicketPreviews] = useState<{ [k: string]: LastMessagePreview[] }>({});
const [ticketMsgCounts, setTicketMsgCounts] = useState<{ [k: string]: number }>({});
const [searchQuery, setSearchQuery] = useState("");
const [latestRollingMessage, setLatestRollingMessage] = useState<LastMessagePreview | null>(null);
const [rollingKey, setRollingKey] = useState(0);
const [showTour, setShowTour] = useState(false);
const [tourStep, setTourStep] = useState(0);
const [showCloseConfirm, setShowCloseConfirm] = useState(false);
const [chatbotMode, setChatbotMode] = useState(false);
const [guestUser, setGuestUser] = useState<any>(null);
const messagesEndRef = useRef<HTMLDivElement>(null);
const chatRef = useRef<HTMLDivElement>(null);
const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
const liveChatTitleRef = useRef<HTMLHeadingElement>(null);
const prevLenRef = useRef<number>(0);
const cacheRef = useRef<{ [k: string]: ChatMessage[] }>({});

const getEffectiveUser = useCallback(() => {
if (user) return user;
if (guestUser) return guestUser;
return null;
}, [user, guestUser]);

const livechatTypingName = useRealtimeTypingLivechat(db, selectedTicket?.id, getEffectiveUser()?.uid);

useEffect(() => {
if (typeof window === "undefined" || !tickets.length) return;
const params = new URLSearchParams(window.location.search);
const tid = params.get("ticket");
if (!tid) return;
const t = tickets.find((x) => x.id === tid);
if (t) { setSelectedTicket(t); window.history.replaceState({}, "", "/live-chat-agent"); }
}, [tickets]);

const topics = ["Product Inquiry", "Technical Support", "Account Issues", "Donation", "Partnership", "Billing & Payment", "Feature Request", "Bug Report", "General Question", "Feedback & Suggestion", "Other"];

const tourSteps: TourStep[] = [
{ target: "login-button", title: "Login First", content: "Login untuk mulai chat dengan agent.", position: "bottom", isLoginStep: true },
{ target: "livechat-title", title: "Live Chat Agent", content: "Bagian live chat dengan tim support.", position: "bottom" },
{ target: "online-panel", title: "Online Users", content: "Lihat siapa yang online sekarang.", position: "right" },
{ target: "chat-list", title: "Chat History", content: "Semua percakapan Anda muncul di sini.", position: "right" },
{ target: "search-bar", title: "Search Chats", content: "Cari chat berdasarkan nama atau isi pesan.", position: "bottom" },
{ target: "start-chat-button", title: "Start New Chat", content: "Klik untuk memulai chat baru.", position: "top" },
];

useEffect(() => { setIsMounted(true); getCryptoKey().then(() => setEncryptionReady(true)).catch(() => setEncryptionReady(true)); }, []);
useEffect(() => {
if (!isMounted || isAdmin) return;
try { if (!localStorage.getItem(TOUR_STORAGE_KEY)) { const t = setTimeout(() => { setTourStep(0); setShowTour(true); }, 1500); return () => clearTimeout(t); } } catch {}
}, [isMounted, isAdmin]);
const completeTour = useCallback(() => { try { localStorage.setItem(TOUR_STORAGE_KEY, "true"); } catch {} setShowTour(false); setTourStep(0); }, []);
useEffect(() => {
if (!isMounted || !liveChatTitleRef.current) return;
const split = new SplitText(liveChatTitleRef.current, { type: "chars", charsClass: "split-char-livechat" });
gsap.fromTo(split.chars, { opacity: 0, y: 30, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.05, ease: "back.out(1.2)", scrollTrigger: { trigger: liveChatTitleRef.current, start: "top 85%", end: "bottom 70%", toggleActions: "play none none reverse" } });
return () => { ScrollTrigger.getAll().forEach((t) => t.kill()); };
}, [isMounted]);

useEffect(() => {
const effUser = getEffectiveUser();
if (!effUser || !isMounted) { setCheckingBan(false); return; }
(async () => {
setCheckingBan(true);
try {
const s = await checkBanStatus(effUser.uid);
if (s.isBanned) { setIsBanned(true); setBanReason(s.reason); setCanCreateTicket(s.canCreateTicket); setCanSendMessage(s.canSendMessage); setBanMessage(`YOUR ACCOUNT HAS BEEN PERMANENTLY BANNED
Reason: ${s.reason}`); }
else { setIsBanned(false); setBanReason(""); setCanCreateTicket(true); setCanSendMessage(true); setBanMessage(null); }
} catch (e) { console.error(e); } finally { setCheckingBan(false); }
})();
}, [getEffectiveUser, isMounted]);

useEffect(() => {
const effUser = getEffectiveUser();
if (!db || !effUser || !isMounted) return;
const unsub = onSnapshot(query(collection(db, "appeal_tickets"), where("userId", "==", effUser.uid), orderBy("createdAt", "desc"), limit(1)), (s: any) => setHasAppeal(!s.empty));
return () => unsub();
}, [db, getEffectiveUser, isMounted]);

useEffect(() => {
const effUser = getEffectiveUser();
if (!db || !effUser || !isMounted) return;
const q = isAdmin ? query(collection(db, "appeal_tickets"), orderBy("createdAt", "desc")) : query(collection(db, "appeal_tickets"), where("userId", "==", effUser.uid), orderBy("createdAt", "desc"));
const unsub = onSnapshot(q, (s: any) => { const list: AppealTicket[] = []; s.forEach((d: any) => list.push({ id: d.id, ...d.data() } as AppealTicket)); setAppealTickets(list); });
return () => unsub();
}, [db, getEffectiveUser, isAdmin, isMounted]);

useEffect(() => {
if (!db || !isMounted) return;
const unsub = onSnapshot(query(collection(db, "users"), where("online", "==", true)), (s: any) => {
const users: OnlineUser[] = [];
s.forEach((d: any) => { const data = d.data(); const item: OnlineUser = { uid: d.id, displayName: data.displayName || data.name || data.email || "User", email: data.email || "", photoURL: data.photoURL || "", online: data.online || false, lastSeen: data.lastSeen, isAgent: data.email === ADMIN_EMAIL, isAnonymous: data.isAnonymous === true }; if (!item.isAgent) users.push(item); });
setOnlineUsers(users);
});
return () => unsub();
}, [db, isMounted]);

useEffect(() => {
const effUser = getEffectiveUser();
if (!db || !effUser || !isMounted) return;
const q = isAdmin ? query(collection(db, "livechat_tickets"), orderBy("createdAt", "desc")) : query(collection(db, "livechat_tickets"), where("userId", "==", effUser.uid), orderBy("createdAt", "desc"));
const unsub = onSnapshot(q, (s: any) => { const list: Ticket[] = []; s.forEach((d: any) => list.push({ id: d.id, ...d.data() } as Ticket)); setTickets(list); setSelectedTicket((p) => p ? list.find((t) => t.id === p.id) || p : p); });
return () => unsub();
}, [db, getEffectiveUser, isAdmin, isMounted]);

useEffect(() => {
if (!db || !tickets.length || !isMounted) return;
const unsubs: (() => void)[] = [];
tickets.forEach((t) => {
const q = query(collection(db, "livechat_tickets", t.id, "messages"), orderBy("timestamp", "desc"), limit(3));
const u = onSnapshot(q, async (s: any) => {
setTicketMsgCounts((p) => ({ ...p, [t.id]: s.size }));
const prevs: LastMessagePreview[] = [];
for (const d of s.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } prevs.push({ text, senderName: data.senderName || "User", timestamp: data.timestamp, isFromAgent: data.senderName === AGENT_NAME }); }
setTicketPreviews((p) => ({ ...p, [t.id]: prevs }));
});
unsubs.push(u);
});
return () => unsubs.forEach((u) => u());
}, [db, tickets, isMounted]);

useEffect(() => {
if (!db || !selectedTicket || !isMounted) return;
const tid = selectedTicket.id;
if (cacheRef.current[tid]) { setMessages(cacheRef.current[tid]); prevLenRef.current = cacheRef.current[tid].length; }
const q = query(collection(db, "livechat_tickets", tid, "messages"), orderBy("timestamp", "asc"));
const unsub = onSnapshot(q, async (s: any) => {
const list: ChatMessage[] = [];
for (const d of s.docs) { const data = d.data(); let text = data.text || ""; if (data.isEncrypted) { try { text = await decryptMessage(text); } catch { text = "[Encrypted]"; } } list.push({ id: d.id, ...data, text } as ChatMessage); }
if (prevLenRef.current > 0 && list.length > prevLenRef.current) { const newest = list[list.length - 1]; if (newest) { setLatestRollingMessage({ text: newest.text, senderName: newest.senderName || "User", timestamp: newest.timestamp, isFromAgent: newest.senderName === AGENT_NAME }); setRollingKey((k) => k + 1); } }
prevLenRef.current = list.length;
cacheRef.current[tid] = list;
setMessages(list);
requestAnimationFrame(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; });
});
return () => unsub();
}, [db, selectedTicket, isMounted]);

useEffect(() => { setLatestRollingMessage(null); prevLenRef.current = cacheRef.current[selectedTicket?.id || ""]?.length || 0; setShowCloseConfirm(false); setReplyTo(null); }, [selectedTicket?.id]);

useEffect(() => {
const effUser = getEffectiveUser();
if (!db || !selectedTicket || !effUser || !isAdmin || !isMounted) return;
messages.filter((m) => m.senderId !== effUser.uid && !m.read).forEach(async (msg) => { await updateDoc(doc(db, "livechat_tickets", selectedTicket.id, "messages", msg.id), { read: true, deliveryStatus: "read" }); });
}, [messages, selectedTicket, db, getEffectiveUser, isAdmin, isMounted]);

const hasAuto = useRef(false);
useEffect(() => {
const effUser = getEffectiveUser();
if (!effUser || isAdmin || !isMounted || hasAuto.current || selectedTicket) { if (selectedTicket) hasAuto.current = true; return; }
const ut = tickets.filter((t) => t.userId === effUser.uid);
if (!ut.length) return;
const act = ut.find((t) => t.status === "waiting" || t.status === "active") || ut[0];
setSelectedTicket(act); hasAuto.current = true;
}, [tickets, getEffectiveUser, isAdmin, selectedTicket, isMounted]);

const formatTime = useCallback((t: any) => { if (!t) return ""; const d = t.toDate ? t.toDate() : new Date(t); return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }); }, []);
const getTyping = (t: Ticket | null) => t?.typing ? `${t.typingUserName || "Someone"} is typing...` : null;
const filter = useCallback((list: Ticket[]) => {
const q = searchQuery.trim().toLowerCase(); if (!q) return list;
return list.filter((t) => t.userName?.toLowerCase().includes(q) || t.userEmail?.toLowerCase().includes(q) || t.topic?.toLowerCase().includes(q) || generateRandomTicketId(t.createdAt).toLowerCase().includes(q) || (ticketPreviews[t.id] || []).some((p) => p.text?.toLowerCase().includes(q)));
}, [searchQuery, ticketPreviews]);

const handleTyping = async (e: React.ChangeEvent<HTMLInputElement>) => {
const v = e.target.value; setMessageText(v);
const effUser = getEffectiveUser();
if (!selectedTicket || !effUser || !db || isBanned) return;
const ref = doc(db, "livechat_tickets", selectedTicket.id);
if (v.length > 0) await updateDoc(ref, { typing: true, typingUserId: effUser.uid, typingUserName: isAdmin ? AGENT_NAME : (effUser.displayName || effUser.email || "User") });
else await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null });
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
typingTimeoutRef.current = setTimeout(async () => { await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null }); }, 2000);
};

const checkBanBefore = async (): Promise<boolean> => {
const effUser = getEffectiveUser();
if (!effUser) return true;
try { const s = await checkBanStatus(effUser.uid); if (s.isBanned) { setIsBanned(true); setBanReason(s.reason); setCanCreateTicket(s.canCreateTicket); setCanSendMessage(s.canSendMessage); setBanMessage(`YOUR ACCOUNT HAS BEEN PERMANENTLY BANNED
Reason: ${s.reason}`); return true; } return false; } catch { return false; }
};

const startChatAsGuest = async () => {
if (!db) return;
try {
const guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const guestData = {
uid: guestId,
displayName: "Guest",
email: `${guestId}@guest.menuru`,
photoURL: "",
isGuest: true,
online: true,
createdAt: serverTimestamp(),
};
await setDoc(doc(db, "users", guestId), guestData);
setGuestUser(guestData);
setShowStartChat(true);
} catch (e) {
console.error(e);
alert("Gagal memulai chat sebagai guest.");
}
};

const startChat = async () => {
const effUser = getEffectiveUser();
if (!db || !effUser || !selectedTopic) { setShowStartChat(false); return; }
if (!isAdmin) {
if (await checkBanBefore()) { setShowStartChat(false); return; }
if (!canCreateTicket) { setBanMessage("YOU DO NOT HAVE PERMISSION TO CREATE A NEW TICKET"); return; }
}
if (!encryptionReady) { alert("Encryption is being initialized."); return; }
if (tickets.some((t) => t.userId === effUser.uid && (t.status === "waiting" || t.status === "active") && !t.isAnnouncement && !t.isBroadcast)) { alert("You still have an active chat."); return; }
try {
const ref = await addDoc(collection(db, "livechat_tickets"), { userId: effUser.uid, userName: effUser.displayName || effUser.email || "User", userEmail: effUser.email, userPhoto: effUser.photoURL || "", status: "waiting", topic: selectedTopic, createdAt: serverTimestamp(), unreadCount: 0, typing: false, typingUserId: null, typingUserName: null, isAnnouncement: false, isBroadcast: false });
const initial = `Hello, I would like to ask about: ${selectedTopic}`;
await addDoc(collection(db, "livechat_tickets", ref.id, "messages"), { senderId: effUser.uid, senderName: effUser.displayName || effUser.email || "User", text: await encryptMessage(initial), timestamp: serverTimestamp(), read: false, isEncrypted: true, isBotDetected: false, deliveryStatus: "sent" });
await updateDoc(ref, { lastMessage: initial, lastMessageTime: serverTimestamp(), lastMessageSender: effUser.displayName || effUser.email || "User" });
setSelectedTopic(""); 
setShowStartChat(false); 
setBanMessage(null); 
hasAuto.current = false;
if (chatbotMode) {
const newTicket = { id: ref.id, userId: effUser.uid, userName: effUser.displayName || effUser.email || "User", userEmail: effUser.email, userPhoto: effUser.photoURL || "", status: "waiting", topic: selectedTopic, createdAt: new Date(), unreadCount: 0, typing: false } as Ticket;
setSelectedTicket(newTicket);
}
} catch (e) { console.error(e); alert("An error occurred."); }
};

const sendMessage = async () => {
const effUser = getEffectiveUser();
if (!db || !selectedTicket || !messageText.trim() || !effUser) return;
if (!isAdmin) {
if (await checkBanBefore()) { setMessageText(""); return; }
if (!canSendMessage) { setBanMessage("NO PERMISSION"); setMessageText(""); return; }
const r = containsBannedContent(messageText);
if (r.isBanned) { await banUserPermanent(effUser.uid, effUser.email || "", effUser.displayName || "User", r.reason, messageText); setIsBanned(true); setBanReason(r.reason); setCanCreateTicket(false); setCanSendMessage(false); setBanMessage(`BANNED
Reason: ${r.reason}`); setMessageText(""); return; }
}
if (!encryptionReady) { alert("Encryption init..."); return; }
if (selectedTicket.status === "resolved" || selectedTicket.status === "closed") { alert("This chat is finished."); return; }
try {
const ref = doc(db, "livechat_tickets", selectedTicket.id);
await updateDoc(ref, { typing: false, typingUserId: null, typingUserName: null });
const senderName = isAdmin ? AGENT_NAME : effUser.displayName || effUser.email || "User";
await addDoc(collection(db, "livechat_tickets", selectedTicket.id, "messages"), { senderId: effUser.uid, senderName, text: await encryptMessage(messageText.trim()), timestamp: serverTimestamp(), read: false, isEncrypted: true, isBotDetected: false, deliveryStatus: "sent", replyTo: replyTo ? { messageId: replyTo.id, senderName: replyTo.senderName, text: replyTo.text.length > 50 ? replyTo.text.substring(0, 50) + "..." : replyTo.text } : null });
await updateDoc(ref, { lastMessage: messageText.trim(), lastMessageTime: serverTimestamp(), lastMessageSender: senderName, ...(selectedTicket.status === "waiting" && { status: "active" }), ...(isAdmin && { agentId: effUser.uid, agentName: AGENT_NAME, status: selectedTicket.status === "waiting" ? "active" : selectedTicket.status }) });
setMessageText(""); setBanMessage(null); setReplyTo(null);
if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
} catch (e) { console.error(e); alert("An error occurred."); }
};

const takeTicket = async (id: string) => { 
const effUser = getEffectiveUser();
if (!db || !isAdmin || !effUser) return; 
try { await updateDoc(doc(db, "livechat_tickets", id), { agentId: effUser.uid, agentName: AGENT_NAME, status: "active" }); } catch {} 
};
const resolveTicket = async (id: string) => { if (!db || !isAdmin) return; try { await updateDoc(doc(db, "livechat_tickets", id), { status: "resolved" }); } catch {} };
const handleCloseRoom = async () => { if (!db || !selectedTicket) return; try { await updateDoc(doc(db, "livechat_tickets", selectedTicket.id), { status: "closed" }); setShowCloseConfirm(true); setTimeout(() => setShowCloseConfirm(false), 2200); } catch {} };

const createAppealTicket = async () => {
const effUser = getEffectiveUser();
if (!db || !effUser || !isBanned) return;
try {
const exist = appealTickets.find((t) => t.userId === effUser.uid && t.status !== "closed" && t.status !== "resolved");
if (exist) { onOpenBannedAppealChat(exist); return; }
const ref = await addDoc(collection(db, "appeal_tickets"), { userId: effUser.uid, userName: effUser.displayName || effUser.email || "User", userEmail: effUser.email, userPhoto: effUser.photoURL || "", status: "waiting", topic: "Banding Banned", banReason, banMessage: banMessage || "", createdAt: serverTimestamp(), unreadCount: 0, typing: false, typingUserId: null, typingUserName: null });
const init = `Saya mengajukan banding.
Alasan: ${banReason}`;
await addDoc(collection(db, "appeal_tickets", ref.id, "messages"), { senderId: effUser.uid, senderName: effUser.displayName || effUser.email || "User", text: await encryptMessage(init), timestamp: serverTimestamp(), read: false, isEncrypted: true, deliveryStatus: "sent" });
await updateDoc(ref, { lastMessage: init, lastMessageTime: serverTimestamp(), lastMessageSender: effUser.displayName || effUser.email || "User" });
onOpenBannedAppealChat({ id: ref.id, userId: effUser.uid, userName: effUser.displayName || effUser.email || "User", userEmail: effUser.email, status: "waiting", topic: "Banding Banned", banReason, banMessage: banMessage || "", createdAt: new Date(), unreadCount: 0, typing: false });
setHasAppeal(true);
} catch (e) { console.error(e); alert("Gagal membuat tiket banding."); }
};

const renderDeliveryStatus = (msg: ChatMessage, isMine: boolean) => {
if (!isMine) return null;
let label = "Sent"; let icon = <CheckIcon size={11} color="#ffffff" />;
if (msg.read) { label = "Read"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "delivered") { label = "Delivered"; icon = <DoubleCheckIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "sending") { label = "Sending"; icon = <ClockIcon size={11} color="#ffffff" />; }
else if (msg.deliveryStatus === "failed") { label = "Failed"; icon = <ErrorIcon size={11} color="#ffffff" />; }
return (<span style={{ display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "10px", color: "#ffffff", fontFamily: FONT_FAMILY, fontWeight: 500 }}>{label}{icon}</span>);
};

const renderOnlinePanel = () => {
if (!isAdmin) return null;
return (
<div data-tour="online-panel" className="online-panel-container" style={{ width: "260px", backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid rgba(0,0,0,0.08)", flexShrink: 0, height: "700px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
<div style={{ padding: "14px 16px", backgroundColor: BLUE, color: WHITE, fontWeight: 700, fontSize: "14px", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}><span>Online Users</span><span style={{ fontSize: "11px", color: BLUE, padding: "2px 8px", borderRadius: "4px", backgroundColor: WHITE, border: `1.5px solid ${WHITE}`, fontWeight: 700 }}>{onlineUsers.length}</span></div>
<div style={{ overflowY: "auto", flex: 1, minHeight: 0 }}>
{onlineUsers.length === 0 ? <div style={{ padding: "30px 16px", textAlign: "center", color: "#999", fontSize: "13px", fontFamily: FONT_FAMILY }}>No users online</div> : onlineUsers.map((u) => {
const dn = u.isAnonymous ? "Anonim" : u.displayName;
return (
<div key={u.uid} style={{ padding: "12px 16px", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", gap: "10px", fontFamily: FONT_FAMILY }}>
<div style={{ width: "36px", height: "36px", borderRadius: "8px", backgroundColor: BLUE, color: WHITE, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "14px", overflow: "hidden", flexShrink: 0 }}>{u.photoURL && !u.isAnonymous ? <img src={u.photoURL} alt={u.displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <AgentIcon size={20} color={WHITE} />}</div>
<div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: "13px", fontWeight: 700, color: "#000", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "3px" }}>{dn}</div><span style={{ display: "inline-block", fontSize: "10px", fontWeight: 800, color: BLUE, letterSpacing: "0.5px", textTransform: "uppercase" }}>Online</span></div>
</div>
);
})}
</div>
</div>
);
};

const renderTicketPreview = (ticketId: string) => {
const prevs = ticketPreviews[ticketId] || [];
if (!prevs.length) return null;
return (<div style={{ marginTop: "6px", display: "flex", flexDirection: "column", gap: "3px" }}>{[...prevs].reverse().map((p, i) => (<div key={i} style={{ fontSize: "11px", color: "#ffffff", fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", gap: "4px" }}><span style={{ fontWeight: 700, color: "#ffffff", flexShrink: 0 }}>{p.senderName}:</span><span style={{ overflow: "hidden", textOverflow: "ellipsis", color: "#ffffff" }}>{typeof p.text === "string" && p.text.length > 30 ? p.text.substring(0, 30) + "..." : p.text}</span></div>))}</div>);
};

const renderSearchBar = () => (
<div data-tour="search-bar" style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,0.15)", flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", backgroundColor: "#ffffff", border: "1px solid #ffffff", borderRadius: "8px" }}>
<SearchIcon size={14} color={BLUE} />
<input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search chats..." style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: BLUE, fontSize: "12px", fontFamily: FONT_FAMILY, padding: 0, caretColor: BLUE, fontWeight: 600 }} />
{searchQuery && <button onClick={() => setSearchQuery("")} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "14px", padding: 0, lineHeight: 1, fontFamily: FONT_FAMILY, fontWeight: 700 }}>×</button>}
</div>
</div>
);

const renderChatbotMode = () => {
const effUser = getEffectiveUser();
  
if (!effUser) {
return (
<div style={{ display: "flex", flexDirection: "column", height: "700px", width: "420px", backgroundColor: WHITE, borderRadius: "20px", border: `2px solid ${BLUE}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(13,60,252,0.2)" }}>
<div style={{ padding: "20px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
<div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center" }}>
<AgentIcon size={24} color={BLUE} />
</div>
<div>
<div style={{ display: "flex", alignItems: "center", gap: 4 }}>
<span style={{ fontWeight: 800, fontSize: 16, color: WHITE, fontFamily: FONT_FAMILY }}>{AGENT_NAME}</span>
<VerifiedSeal size={16} variant="white-on-blue" />
</div>
<div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", fontFamily: FONT_FAMILY }}>Customer Support</div>
</div>
</div>
<button onClick={() => setChatbotMode(false)} title="Kembali ke Live Chat Agent" style={{ background: "rgba(255,255,255,0.15)", border: `1px solid rgba(255,255,255,0.3)`, color: WHITE, borderRadius: "8px", padding: "6px 8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
<ToggleLayoutIcon size={16} color={WHITE} />
</button>
</div>
<div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 30px", backgroundColor: "#FAFBFF", textAlign: "center", overflowY: "auto" }}>
<div style={{ width: 80, height: 80, borderRadius: "50%", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, boxShadow: "0 8px 24px rgba(13,60,252,0.3)" }}>
<ChatIcon size={40} color={WHITE} />
</div>
<h2 style={{ fontSize: 24, fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY, margin: 0, marginBottom: 16, letterSpacing: "-0.02em" }}>Selamat Datang di Live Chat</h2>
<div style={{ 
backgroundColor: BLUE, 
color: WHITE, 
padding: "20px 24px", 
borderRadius: "16px", 
fontSize: 14, 
fontFamily: FONT_FAMILY, 
lineHeight: 1.6, 
margin: "0 0 24px 0", 
maxWidth: 340,
boxShadow: "0 6px 20px rgba(13,60,252,0.2)",
textAlign: "left"
}}>
<div style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>Hubungi Tim Support Kami</div>
<div style={{ opacity: 0.95 }}>
Anda dapat langsung memulai percakapan dengan agen support kami tanpa perlu login. Pilih topik pertanyaan Anda dan kami akan membantu menyelesaikan masalah Anda.
</div>
</div>
<button 
onClick={startChatAsGuest}
style={{ padding: "14px 32px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "12px", fontSize: "15px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "10px", boxShadow: "0 8px 24px rgba(13,60,252,0.3)", marginBottom: 12 }}
>
<ChatIcon size={18} color={WHITE} />
Mulai Chat Sekarang
</button>
<Link href="/signin" style={{ textDecoration: "none", marginTop: 8 }}>
<span style={{ fontSize: 12, color: BLUE, fontFamily: FONT_FAMILY, fontWeight: 600, borderBottom: "1px dashed " + BLUE, paddingBottom: 2 }}>
Atau login untuk fitur lengkap →
</span>
</Link>
</div>
</div>
);
}

if (!selectedTicket) {
const currentUserTickets = effUser ? tickets.filter((t: Ticket) => t.userId === effUser.uid) : [];
const displayTickets = isAdmin ? tickets : currentUserTickets;

return (
<div style={{ display: "flex", flexDirection: "column", height: "700px", width: "420px", backgroundColor: WHITE, borderRadius: "20px", border: `2px solid ${BLUE}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(13,60,252,0.2)" }}>
<div style={{ padding: "16px 20px", backgroundColor: BLUE, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
<div style={{ width: 38, height: 38, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center" }}>
<AgentIcon size={22} color={BLUE} />
</div>
<div>
<div style={{ display: "flex", alignItems: "center", gap: 4 }}>
<span style={{ fontWeight: 800, fontSize: 15, color: WHITE, fontFamily: FONT_FAMILY }}>{AGENT_NAME}</span>
<VerifiedSeal size={14} variant="white-on-blue" />
</div>
<AdminPresenceStatus />
</div>
</div>
<button onClick={() => setChatbotMode(false)} title="Kembali ke Live Chat Agent" style={{ background: "rgba(255,255,255,0.15)", border: `1px solid rgba(255,255,255,0.3)`, color: WHITE, borderRadius: "8px", padding: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
<ToggleLayoutIcon size={14} color={WHITE} />
</button>
</div>
<div style={{ flex: 1, overflowY: "auto", backgroundColor: "#FAFBFF", padding: "16px" }}>
{!isAdmin && !showStartChat && (
<button 
data-tour="start-chat-button" 
onClick={() => setShowStartChat(true)} 
style={{ width: "100%", padding: "14px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "12px", fontSize: "14px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "16px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }}
>
<PlusIcon size={16} color={WHITE} />
New Chat
</button>
)}
{showStartChat && !isAdmin && (
<div style={{ backgroundColor: WHITE, borderRadius: "12px", padding: "16px", marginBottom: "16px", border: `1.5px solid ${BLUE}30` }}>
<div style={{ fontSize: "13px", marginBottom: "10px", fontFamily: FONT_FAMILY, fontWeight: 700, color: BLUE }}>Pilih topik:</div>
<select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)} style={{ width: "100%", padding: "10px 12px", border: `2px solid ${BLUE}`, borderRadius: "8px", fontSize: "13px", fontFamily: FONT_FAMILY, outline: "none", backgroundColor: WHITE, marginBottom: "12px", color: BLUE, fontWeight: 600 }}>
<option value="">-- Select topic --</option>
{topics.map((t) => <option key={t} value={t}>{t}</option>)}
</select>
<div style={{ display: "flex", gap: "8px" }}>
<button onClick={startChat} disabled={!selectedTopic} style={{ flex: 1, padding: "10px", backgroundColor: selectedTopic ? BLUE : "#ccc", color: WHITE, border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 700, cursor: selectedTopic ? "pointer" : "not-allowed", fontFamily: FONT_FAMILY }}>Mulai Chat</button>
<button onClick={() => setShowStartChat(false)} style={{ padding: "10px 14px", backgroundColor: "transparent", color: "#666", border: `1px solid #ccc`, borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: FONT_FAMILY }}>Batal</button>
</div>
</div>
)}
<div style={{ backgroundColor: WHITE, borderRadius: "12px", border: "1px solid rgba(0,0,0,0.08)", overflow: "hidden" }}>
<div style={{ padding: "12px 14px", backgroundColor: BLUE, color: WHITE, fontWeight: 700, fontSize: "13px", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
<span>Chat History</span>
<span style={{ fontSize: "10px", color: BLUE, padding: "2px 8px", borderRadius: "4px", backgroundColor: WHITE, fontWeight: 800 }}>{displayTickets.length}</span>
</div>
<div style={{ padding: "8px" }}>
{renderSearchBar()}
</div>
<div style={{ maxHeight: "380px", overflowY: "auto" }}>
{isAdmin ? (
<>
{filter(tickets).map((t: Ticket) => {
const ss = STATUS_STYLES[t.status] || STATUS_STYLES.active;
return (
<div key={t.id} onClick={() => { setSelectedTicket(t); if (isAdmin) takeTicket(t.id); }} style={{ padding: "12px 14px", borderBottom: "1px solid rgba(0,0,0,0.05)", cursor: "pointer", backgroundColor: selectedTicket?.id === t.id ? "rgba(13,60,252,0.08)" : "transparent" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px", gap: "6px" }}>
<div style={{ fontWeight: 700, fontSize: "13px", color: BLUE, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{t.userName}</div>
<StabiloBadge label={ss.label} bg={ss.bg} text={ss.text} border={ss.border} size="sm" />
</div>
<div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px", flexWrap: "wrap" }}>
<StabiloBadge label={t.topic} bg={WHITE} text={BLUE} border={BLUE} size="sm" />
<span style={{ fontSize: "9px", color: "rgba(0,0,0,0.5)", fontWeight: 700 }}>{generateRandomTicketId(t.createdAt)}</span>
</div>
{renderTicketPreview(t.id)}
</div>
);
})}
{filter(tickets).length === 0 && <div style={{ padding: "20px 14px", textAlign: "center", color: "#999", fontSize: "12px" }}>{searchQuery ? "No results" : "No incoming chats"}</div>}
</>
) : (
<>
{filter(currentUserTickets).map((t: Ticket) => {
const ss = STATUS_STYLES[t.status] || STATUS_STYLES.active;
return (
<div key={t.id} onClick={() => setSelectedTicket(t)} style={{ padding: "12px 14px", borderBottom: "1px solid rgba(0,0,0,0.05)", cursor: "pointer", backgroundColor: selectedTicket?.id === t.id ? "rgba(13,60,252,0.08)" : "transparent" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px", gap: "6px" }}>
<div style={{ fontWeight: 700, fontSize: "13px", color: BLUE, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{t.topic}</div>
<StabiloBadge label={ss.label} bg={ss.bg} text={ss.text} border={ss.border} size="sm" />
</div>
<div style={{ fontSize: "10px", color: "rgba(0,0,0,0.5)", fontWeight: 700, marginBottom: "4px" }}>{generateRandomTicketId(t.createdAt)}</div>
{renderTicketPreview(t.id)}
</div>
);
})}
{filter(currentUserTickets).length === 0 && <div style={{ padding: "20px 14px", textAlign: "center", color: "#999", fontSize: "12px" }}>{searchQuery ? "No results" : "No chats yet"}</div>}
</>
)}
</div>
</div>
</div>
</div>
);
}

const displayUserName = isAdmin ? selectedTicket.userName : AGENT_NAME;
const showVerified = !isAdmin;

return (
<div style={{ display: "flex", flexDirection: "column", height: "700px", width: "420px", backgroundColor: WHITE, borderRadius: "20px", border: `2px solid ${BLUE}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(13,60,252,0.2)" }}>
<div style={{ padding: "14px 16px", backgroundColor: BLUE, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, gap: 10 }}>
<div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
<div style={{ width: 38, height: 38, borderRadius: "50%", backgroundColor: WHITE, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
{isAdmin ? (
selectedTicket.userPhoto ? <img src={selectedTicket.userPhoto} alt={selectedTicket.userName} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 15, fontWeight: 800, color: BLUE }}>{selectedTicket.userName?.charAt(0).toUpperCase()}</span>
) : (
<AgentIcon size={22} color={BLUE} />
)}
</div>
<div style={{ minWidth: 0, flex: 1 }}>
<div style={{ display: "flex", alignItems: "center", gap: 4 }}>
<span style={{ fontWeight: 700, fontSize: 14, color: WHITE, fontFamily: FONT_FAMILY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayUserName}</span>
{showVerified && <VerifiedSeal size={12} variant="white-on-blue" />}
</div>
<div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
{isAdmin ? <UserPresenceStatus userId={selectedTicket.userId} /> : <AdminPresenceStatus />}
{livechatTypingName && <span style={{ fontSize: 9, color: "rgba(255,255,255,0.9)", fontStyle: "italic", fontWeight: 700, fontFamily: FONT_FAMILY }}>• {livechatTypingName} mengetik...</span>}
</div>
</div>
</div>
<div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
{isAdmin && selectedTicket.status !== "resolved" && selectedTicket.status !== "closed" && (
<button onClick={() => resolveTicket(selectedTicket.id)} title="Resolve" style={{ padding: "6px", backgroundColor: "rgba(255,255,255,0.15)", color: WHITE, border: `1px solid rgba(255,255,255,0.3)`, borderRadius: "6px", fontSize: "10px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY }}>
<CheckIcon size={12} color={WHITE} />
</button>
)}
<button onClick={() => setSelectedTicket(null)} title="Kembali ke list" style={{ padding: "6px", backgroundColor: "rgba(255,255,255,0.15)", border: `1px solid rgba(255,255,255,0.3)`, borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
<ChevronLeftIcon size={14} color={WHITE} />
</button>
<button onClick={() => setChatbotMode(false)} title="Kembali ke Live Chat Agent" style={{ padding: "6px", backgroundColor: "rgba(255,255,255,0.15)", border: `1px solid rgba(255,255,255,0.3)`, borderRadius: "6px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
<ToggleLayoutIcon size={14} color={WHITE} />
</button>
{selectedTicket.status !== "closed" && <CloseRoomButton onConfirm={handleCloseRoom} />}
</div>
</div>

{showCloseConfirm && <div style={{ padding: "8px 16px", backgroundColor: WHITE, borderBottom: `1.5px solid ${BLUE}`, display: "flex", alignItems: "center", gap: "8px", fontFamily: FONT_FAMILY, flexShrink: 0 }}><span style={{ display: "inline-block", padding: "2px 8px", border: `1.5px solid ${BLUE}`, backgroundColor: WHITE, color: BLUE, fontSize: "9px", fontWeight: 800, borderRadius: "4px", textTransform: "uppercase" }}>Peringatan</span><span style={{ fontSize: "11px", color: BLUE, fontWeight: 600 }}>Room ditutup.</span></div>}

{!isAdmin && isBanned && <BannedInfoBanner banReason={banReason} banMessage={banMessage || ""} onAppeal={createAppealTicket} hasAppeal={hasAppeal} appealStatus={appealTickets.find((t) => t.userId === effUser?.uid)?.status} />}

<div ref={chatRef} className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", minHeight: 0, backgroundColor: "#FAFBFF" }}>
{messages.length === 0 ? <div style={{ textAlign: "center", color: "#999", fontSize: "13px", padding: "30px 0", fontFamily: FONT_FAMILY }}>No messages yet</div> : messages.map((msg, idx) => {
const isMine = msg.senderId === effUser.uid;
return (
<div key={msg.id || idx} style={{ alignSelf: isMine ? "flex-end" : "flex-start", maxWidth: "85%" }}>
<div style={{ padding: "10px 14px", borderRadius: "12px", backgroundColor: isMine ? BLUE : "#ffffff", color: isMine ? WHITE : BLACK, fontSize: "13px", fontFamily: FONT_FAMILY, wordBreak: "break-word", border: isMine ? "none" : "1px solid rgba(0,0,0,0.08)", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
{!isMine && <div style={{ fontSize: "11px", fontWeight: 700, color: BLUE, marginBottom: "4px", display: "flex", alignItems: "center", gap: 4 }}>{msg.senderName}<VerifiedSeal size={10} variant="blue-on-white" /></div>}
{msg.replyTo && <div style={{ padding: "5px 8px", backgroundColor: isMine ? "rgba(255,255,255,0.2)" : "rgba(13,60,252,0.1)", borderLeft: `3px solid ${isMine ? WHITE : BLUE}`, borderRadius: "4px", marginBottom: "5px", fontSize: "10px", color: isMine ? WHITE : BLUE, fontStyle: "italic", fontFamily: FONT_FAMILY }}><strong>{msg.replyTo.senderName}:</strong> {msg.replyTo.text}</div>}
<div>{msg.text}</div>
<div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "5px", marginTop: "4px" }}>{renderDeliveryStatus(msg, isMine)}<span style={{ fontSize: "9px", color: isMine ? WHITE : "#999" }}>{formatTime(msg.timestamp)}</span></div>
</div>
<button onClick={() => setReplyTo(msg)} style={{ background: "transparent", border: "none", color: BLUE, fontSize: "9px", cursor: "pointer", fontFamily: FONT_FAMILY, fontWeight: 700, marginTop: "2px", display: "flex", alignItems: "center", gap: "3px", alignSelf: isMine ? "flex-end" : "flex-start" }}><ReplyIcon size={9} color={BLUE} />Reply</button>
</div>
);
})}
{livechatTypingName && <TypingBubble name={livechatTypingName} />}
{latestRollingMessage && <div style={{ alignSelf: "flex-start", maxWidth: "100%", width: "100%", borderTop: `1px dashed ${BLUE}40`, paddingTop: "8px", marginTop: "4px" }}><RollingNewMessage key={rollingKey} senderName={latestRollingMessage.senderName} message={latestRollingMessage.text} isFromAgent={latestRollingMessage.isFromAgent} /></div>}
<div ref={messagesEndRef} />
</div>

{selectedTicket.status !== "resolved" && selectedTicket.status !== "closed" ? (
<>
{replyTo && <div style={{ padding: "6px 16px", backgroundColor: "rgba(13,60,252,0.06)", borderTop: `1px solid ${BLUE}20`, display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}><ReplyIcon size={12} color={BLUE} /><div style={{ flex: 1, fontSize: "11px", color: BLUE, fontFamily: FONT_FAMILY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong>{replyTo.senderName}:</strong> {replyTo.text}</div><button onClick={() => setReplyTo(null)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "14px", fontFamily: FONT_FAMILY, padding: 0, lineHeight: 1 }}>×</button></div>}
<div style={{ padding: "12px 14px", borderTop: "1px solid rgba(0,0,0,0.08)", display: "flex", gap: "8px", backgroundColor: WHITE, flexShrink: 0 }}>
<input type="text" value={messageText} onChange={handleTyping} onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey && messageText.trim()) { e.preventDefault(); sendMessage(); } }} placeholder={selectedTicket.status === "waiting" && !isAdmin ? "Waiting for agent..." : "Type a message..."} disabled={selectedTicket.status === "waiting" && !isAdmin} style={{ flex: 1, padding: "10px 12px", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "20px", fontSize: "13px", outline: "none", fontFamily: FONT_FAMILY, backgroundColor: selectedTicket.status === "waiting" && !isAdmin ? "#f5f5f5" : WHITE, color: BLUE }} />
<button onClick={sendMessage} disabled={(selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim()} style={{ padding: "10px 14px", backgroundColor: (selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim() ? "#ccc" : BLUE, color: WHITE, border: "none", borderRadius: "50%", cursor: (selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim() ? "not-allowed" : "pointer", fontFamily: FONT_FAMILY, display: "flex", alignItems: "center", justifyContent: "center" }}>
<SendIcon size={14} color={WHITE} />
</button>
</div>
</>
) : <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(0,0,0,0.06)", backgroundColor: "#fafafa", textAlign: "center", fontFamily: FONT_FAMILY, fontSize: "12px", color: BLUE, flexShrink: 0, fontWeight: 700 }}>Room ini telah {selectedTicket.status === "closed" ? "ditutup" : "diselesaikan"}.</div>}
</div>
);
};

if (checkingBan) return (<div style={{ marginTop: "80px", paddingTop: "30px" }}><h3 style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3><div style={{ padding: "20px", textAlign: "center", color: "#666", fontFamily: FONT_FAMILY }}>Checking account status...</div></div>);
if (!isMounted) return <div style={{ minHeight: "100px" }} />;

if (chatbotMode) {
return (
<>
<OnboardingTour steps={tourSteps} onComplete={completeTour} isActive={showTour} currentStep={tourStep} setCurrentStep={setTourStep} />
<div style={{ marginTop: "80px", paddingTop: "30px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
<h3 ref={liveChatTitleRef} data-tour="livechat-title" style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
<span style={{ fontSize: "12px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, padding: "6px 12px", backgroundColor: LIME, borderRadius: "6px", border: `1.5px solid ${LIME}` }}>CHATBOT MODE</span>
<button 
onClick={() => setChatbotMode(false)} 
style={{ padding: "8px 16px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "6px" }}
title="Kembali ke Live Chat Agent"
>
<ToggleLayoutIcon size={14} color={WHITE} />
Live Chat
</button>
</div>
</div>
<div style={{ display: "flex", justifyContent: "flex-end" }}>
{renderChatbotMode()}
</div>
</div>
</>
);
}

const effUser = getEffectiveUser();
const userTickets = effUser ? tickets.filter((t) => t.userId === effUser.uid) : [];

if (!effUser) return (<><OnboardingTour steps={tourSteps} onComplete={completeTour} isActive={showTour} currentStep={tourStep} setCurrentStep={setTourStep} /><div style={{ marginTop: "80px", paddingTop: "30px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}><h3 ref={liveChatTitleRef} data-tour="livechat-title" style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3><button onClick={() => setChatbotMode(true)} style={{ padding: "10px 18px", backgroundColor: BLUE, color: WHITE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }} title="Ubah ke tampilan Chatbot"><ToggleChatbotIcon size={16} color={WHITE} />Chatbot Mode</button></div><p style={{ fontSize: "15px", color: "#666", fontFamily: FONT_FAMILY, marginBottom: "10px" }}>Please login to use Live Chat Agent</p><div style={{ display: "flex", gap: "10px" }}><Link href="/" style={{ textDecoration: "none" }}><button data-tour="login-button" style={{ padding: "8px 20px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: FONT_FAMILY }}>Login</button></Link></div></div></>);

if (!isAdmin && isBanned) return (<div style={{ marginTop: "80px", paddingTop: "30px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}><h3 style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3><button onClick={() => setChatbotMode(true)} style={{ padding: "10px 18px", backgroundColor: BLUE, color: WHITE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }} title="Ubah ke tampilan Chatbot"><ToggleChatbotIcon size={16} color={WHITE} />Chatbot Mode</button></div><BannedInfoBanner banReason={banReason} banMessage={banMessage || ""} onAppeal={createAppealTicket} hasAppeal={hasAppeal} appealStatus={appealTickets.find((t) => t.userId === effUser.uid)?.status} /></div>);

if (!isAdmin && userTickets.length === 0 && !showStartChat) return (<><OnboardingTour steps={tourSteps} onComplete={completeTour} isActive={showTour} currentStep={tourStep} setCurrentStep={setTourStep} /><div style={{ marginTop: "80px", paddingTop: "30px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}><h3 ref={liveChatTitleRef} data-tour="livechat-title" style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3><button onClick={() => setChatbotMode(true)} style={{ padding: "10px 18px", backgroundColor: BLUE, color: WHITE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }} title="Ubah ke tampilan Chatbot"><ToggleChatbotIcon size={16} color={WHITE} />Chatbot Mode</button></div><p style={{ fontSize: "15px", color: "#666", fontFamily: FONT_FAMILY, marginBottom: "16px" }}>Need help? Chat directly with our agent.</p><div style={{ display: "flex", gap: "10px" }}><button data-tour="start-chat-button" onClick={() => setShowStartChat(true)} style={{ padding: "10px 24px", backgroundColor: BLUE, color: WHITE, border: "none", borderRadius: "8px", fontSize: "15px", fontWeight: 600, cursor: "pointer", fontFamily: FONT_FAMILY }}>Start Live Chat</button></div></div></>);

if (!isAdmin && showStartChat) return (<div style={{ marginTop: "80px", paddingTop: "30px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}><h3 style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3><button onClick={() => setChatbotMode(true)} style={{ padding: "10px 18px", backgroundColor: BLUE, color: WHITE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }} title="Ubah ke tampilan Chatbot"><ToggleChatbotIcon size={16} color={WHITE} />Chatbot Mode</button></div><div style={{ maxWidth: "400px" }}><div style={{ fontSize: "15px", marginBottom: "10px", fontFamily: FONT_FAMILY, fontWeight: 700, color: BLUE }}>Select your issue topic:</div><select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)} style={{ width: "100%", padding: "10px 14px", border: `2px solid ${BLUE}`, borderRadius: "8px", fontSize: "15px", fontFamily: FONT_FAMILY, outline: "none", backgroundColor: WHITE, marginBottom: "14px", color: BLUE, fontWeight: 600 }}><option value="">-- Select topic --</option>{topics.map((t) => <option key={t} value={t}>{t}</option>)}</select><div style={{ display: "flex", gap: "10px" }}><button onClick={startChat} disabled={!selectedTopic} style={{ padding: "8px 20px", backgroundColor: selectedTopic ? BLUE : "#ccc", color: WHITE, border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: selectedTopic ? "pointer" : "not-allowed", fontFamily: FONT_FAMILY }}>Start Chat</button><button onClick={() => setShowStartChat(false)} style={{ padding: "8px 20px", backgroundColor: "transparent", color: "#666", border: "1px solid #ccc", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: FONT_FAMILY }}>Cancel</button></div></div></div>);

const waiting = filter(tickets.filter((t) => t.status === "waiting"));
const active = filter(tickets.filter((t) => t.status === "active"));
const resolved = filter(tickets.filter((t) => t.status === "resolved" || t.status === "closed"));
const typingText = selectedTicket ? getTyping(selectedTicket) : null;
const bannedInWaiting = waiting.filter((t) => t.isBanned);
const renderListItem = (ticket: Ticket, opts?: { onExtraClick?: () => void }) => {
const isAct = selectedTicket?.id === ticket.id;
const ss = STATUS_STYLES[ticket.status] || STATUS_STYLES.active;
const ts = TOPIC_STYLES[ticket.topic] || TOPIC_STYLES["Other"];
return (
<div key={ticket.id} onClick={() => { setSelectedTicket(ticket); opts?.onExtraClick?.(); }} style={{ padding: "14px 16px", borderLeft: isAct ? `3px solid ${WHITE}` : "3px solid transparent", backgroundColor: isAct ? "rgba(255,255,255,0.14)" : "transparent", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", gap: "8px", flexWrap: "wrap" }}>
<div style={{ fontWeight: 700, fontSize: "14px", color: WHITE, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: "1 1 auto" }}>{ticket.userName}</div>
<div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>{ticket.isBanned && <StabiloBadge label="BANNED" bg={WHITE} text={BLUE} border={WHITE} size="sm" />}<StabiloBadge label={ss.label} bg={ss.bg} text={ss.text} border={ss.border} size="sm" /></div>
</div>
<div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}><StabiloBadge label={ticket.topic} bg={ts.bg} text={ts.text} border={ts.border} size="sm" /><span style={{ fontSize: "10px", color: "rgba(255,255,255,0.75)", fontWeight: 700 }}>{ticketMsgCounts[ticket.id] || 0} msgs</span></div>
{renderTicketPreview(ticket.id)}
<div style={{ marginTop: "6px" }}><span style={{ fontSize: "9px", color: "rgba(255,255,255,0.65)", fontWeight: 700 }}>{generateRandomTicketId(ticket.createdAt)}</span></div>
</div>
);
};

return (
<>
<OnboardingTour steps={tourSteps} onComplete={completeTour} isActive={showTour} currentStep={tourStep} setCurrentStep={setTourStep} />
<div style={{ marginTop: "80px", paddingTop: "30px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
<h3 ref={liveChatTitleRef} data-tour="livechat-title" style={{ fontSize: "80px", fontWeight: 700, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "-0.03em", margin: 0, lineHeight: 1.1 }}>Live Chat Agent</h3>
<button 
onClick={() => setChatbotMode(true)} 
style={{ padding: "10px 18px", backgroundColor: BLUE, color: WHITE, border: `2px solid ${BLUE}`, borderRadius: "10px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, display: "inline-flex", alignItems: "center", gap: "8px", boxShadow: "0 6px 20px rgba(13,60,252,0.3)" }}
title="Ubah ke tampilan Chatbot"
>
<ToggleChatbotIcon size={16} color={WHITE} />
Chatbot Mode
</button>
</div>
<div style={{ display: "flex", gap: "16px", height: "700px", width: "100%", overflow: "hidden", borderRadius: "12px" }}>
{renderOnlinePanel()}
<div data-tour="chat-list" className="chat-list-container" style={{ width: "360px", backgroundColor: BLUE, borderRadius: "12px", overflow: "hidden", flexShrink: 0, height: "700px", color: WHITE, fontFamily: FONT_FAMILY, display: "flex", flexDirection: "column" }}>
<div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.15)", fontWeight: 700, fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: BLUE, flexShrink: 0 }}><span style={{ color: WHITE }}>Chat History</span><span style={{ fontSize: "11px", color: BLUE, padding: "2px 8px", borderRadius: "4px", backgroundColor: WHITE, border: `1.5px solid ${WHITE}`, fontWeight: 800 }}>{isAdmin ? tickets.length : userTickets.length}</span></div>
{renderSearchBar()}
<div style={{ overflowY: "auto", flex: 1, minHeight: 0 }}>
{isAdmin ? (
<>
{bannedInWaiting.length > 0 && <div>{bannedInWaiting.map((t) => renderListItem(t))}</div>}
{waiting.length > 0 && <div>{waiting.map((t) => renderListItem(t, { onExtraClick: () => takeTicket(t.id) }))}</div>}
{active.length > 0 && <div>{active.map((t) => renderListItem(t))}</div>}
{resolved.length > 0 && <div>{resolved.map((t) => renderListItem(t))}</div>}
{!waiting.length && !active.length && !resolved.length && !bannedInWaiting.length && <div style={{ padding: "30px 16px", textAlign: "center", color: WHITE, fontSize: "13px" }}>{searchQuery ? "No results found" : "No incoming chats"}</div>}
</>
) : (
<>
{filter(tickets.filter((t) => t.userId === effUser?.uid)).map((t) => renderListItem(t))}
{!filter(tickets.filter((t) => t.userId === effUser?.uid)).length && <div style={{ padding: "30px 16px", textAlign: "center", color: WHITE, fontSize: "13px" }}>{searchQuery ? "No results found" : "No chats yet"}</div>}
</>
)}
{isAdmin && appealTickets.length > 0 && <div style={{ marginTop: "20px" }}><div style={{ padding: "10px 16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid rgba(255,255,255,0.1)", borderTop: "1px solid rgba(255,255,255,0.15)" }}><StabiloBadge label={`Banding (${appealTickets.length})`} bg={WHITE} text={BLUE} border={WHITE} size="md" /></div>{appealTickets.map((t) => <div key={t.id} onClick={() => onOpenAppealChat(t)} style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", cursor: "pointer" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}><span style={{ fontSize: "14px", fontWeight: 700, color: WHITE }}>{t.userName}</span>{(() => { const m = appealStatusMeta(t.status); return <StabiloBadge label={m.label} bg={m.bg} text={m.text} border={m.border} size="sm" />; })()}</div><div style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", fontFamily: FONT_FAMILY }}>{t.banReason || "Banding"}</div></div>)}</div>}
</div>
{!isAdmin && <div style={{ padding: "10px 16px", borderTop: "1px solid rgba(255,255,255,0.1)", flexShrink: 0, backgroundColor: BLUE }}><button data-tour="start-chat-button" onClick={() => setShowStartChat(true)} style={{ width: "100%", padding: "10px", backgroundColor: WHITE, color: BLUE, border: `1.5px solid ${WHITE}`, borderRadius: "8px", fontSize: "13px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase" }}>+ New Chat</button></div>}
</div>
<div style={{ flex: 1, backgroundColor: WHITE, borderRadius: "12px", border: "1px solid rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", overflow: "hidden", height: "700px", minWidth: 0 }}>
{selectedTicket ? (
<>
<div style={{ padding: "16px 20px", backgroundColor: BLUE, display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0, gap: "12px" }}>
<div style={{ minWidth: 0, flex: 1 }}>
<div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "4px" }}>
<span style={{ fontWeight: 700, fontSize: "17px", color: WHITE, fontFamily: FONT_FAMILY }}>{selectedTicket.userName}</span>
<VerifiedSeal size={14} variant="white-on-blue" />
</div>
<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
<StabiloBadge label={(STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.active).label} bg={(STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.active).bg} text={(STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.active).text} border={(STATUS_STYLES[selectedTicket.status] || STATUS_STYLES.active).border} size="sm" />
<StabiloBadge label={selectedTicket.topic} bg={(TOPIC_STYLES[selectedTicket.topic] || TOPIC_STYLES["Other"]).bg} text={(TOPIC_STYLES[selectedTicket.topic] || TOPIC_STYLES["Other"]).text} border={(TOPIC_STYLES[selectedTicket.topic] || TOPIC_STYLES["Other"]).border} size="sm" />
<UserPresenceStatus userId={selectedTicket.userId} />
{livechatTypingName && <span style={{ fontSize: "11px", color: WHITE, fontStyle: "italic", fontWeight: 700 }}>{livechatTypingName} sedang mengetik...</span>}
<span style={{ fontSize: "10px", color: "rgba(255,255,255,0.75)", fontWeight: 700 }}>{generateRandomTicketId(selectedTicket.createdAt)}</span>
</div>
</div>
<div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
{isAdmin && selectedTicket.status !== "resolved" && selectedTicket.status !== "closed" && <button onClick={() => resolveTicket(selectedTicket.id)} style={{ padding: "8px 16px", backgroundColor: WHITE, color: BLUE, border: `1.5px solid ${WHITE}`, borderRadius: "8px", fontSize: "12px", fontWeight: 800, cursor: "pointer", fontFamily: FONT_FAMILY, textTransform: "uppercase" }}>Resolve</button>}
{selectedTicket.status !== "closed" && <CloseRoomButton onConfirm={handleCloseRoom} />}
</div>
</div>
{showCloseConfirm && <div style={{ padding: "10px 20px", backgroundColor: WHITE, borderBottom: `1.5px solid ${BLUE}`, display: "flex", alignItems: "center", gap: "10px", fontFamily: FONT_FAMILY, flexShrink: 0 }}><span style={{ display: "inline-block", padding: "3px 9px", border: `1.5px solid ${BLUE}`, backgroundColor: WHITE, color: BLUE, fontSize: "10px", fontWeight: 800, borderRadius: "4px", textTransform: "uppercase" }}>Peringatan</span><span style={{ fontSize: "13px", color: BLUE, fontWeight: 600 }}>Room ditutup. Buat room baru untuk melanjutkan.</span></div>}
{!isAdmin && isBanned && <BannedInfoBanner banReason={banReason} banMessage={banMessage || ""} onAppeal={createAppealTicket} hasAppeal={hasAppeal} appealStatus={appealTickets.find((t) => t.userId === effUser?.uid)?.status} />}
<div ref={chatRef} className="chat-messages-container" style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "12px", minHeight: 0 }}>
{messages.length === 0 ? <div style={{ textAlign: "center", color: "#999", fontSize: "15px", padding: "30px 0", fontFamily: FONT_FAMILY }}>No messages yet</div> : messages.map((msg, idx) => {
const isMine = msg.senderId === effUser?.uid;
return (
<div key={msg.id || idx} style={{ alignSelf: isMine ? "flex-end" : "flex-start", maxWidth: "70%" }}>
<div style={{ padding: "12px 16px", borderRadius: "12px", backgroundColor: isMine ? BLUE : "#f4f4f5", color: isMine ? WHITE : BLACK, fontSize: "15px", fontFamily: FONT_FAMILY, wordBreak: "break-word", border: isMine ? "none" : "1px solid rgba(0,0,0,0.05)" }}>
{!isMine && <div style={{ fontSize: "12px", fontWeight: 700, color: BLUE, marginBottom: "5px", display: "flex", alignItems: "center", gap: 4 }}>{msg.senderName}<VerifiedSeal size={10} variant="blue-on-white" /></div>}
{msg.replyTo && <div style={{ padding: "6px 10px", backgroundColor: isMine ? "rgba(255,255,255,0.2)" : "rgba(13,60,252,0.1)", borderLeft: `3px solid ${isMine ? WHITE : BLUE}`, borderRadius: "4px", marginBottom: "6px", fontSize: "11px", color: isMine ? WHITE : BLUE, fontStyle: "italic", fontFamily: FONT_FAMILY }}><strong>{msg.replyTo.senderName}:</strong> {msg.replyTo.text}</div>}
<div>{msg.text}</div>
<div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "6px", marginTop: "5px" }}>{renderDeliveryStatus(msg, isMine)}<span style={{ fontSize: "10px", color: isMine ? WHITE : "#999" }}>{formatTime(msg.timestamp)}</span></div>
</div>
<button onClick={() => setReplyTo(msg)} style={{ background: "transparent", border: "none", color: BLUE, fontSize: "10px", cursor: "pointer", fontFamily: FONT_FAMILY, fontWeight: 700, marginTop: "2px", display: "flex", alignItems: "center", gap: "4px", alignSelf: isMine ? "flex-end" : "flex-start" }}><ReplyIcon size={10} color={BLUE} />Reply</button>
</div>
);
})}
{livechatTypingName && <TypingBubble name={livechatTypingName} />}
{latestRollingMessage && <div style={{ alignSelf: "flex-start", maxWidth: "100%", width: "100%", borderTop: `1px dashed ${BLUE}40`, paddingTop: "10px", marginTop: "6px" }}><RollingNewMessage key={rollingKey} senderName={latestRollingMessage.senderName} message={latestRollingMessage.text} isFromAgent={latestRollingMessage.isFromAgent} /></div>}
<div ref={messagesEndRef} />
</div>
{selectedTicket.status !== "resolved" && selectedTicket.status !== "closed" ? (
<>
{replyTo && <div style={{ padding: "8px 24px", backgroundColor: "rgba(13,60,252,0.06)", borderTop: `1px solid ${BLUE}20`, display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}><ReplyIcon size={14} color={BLUE} /><div style={{ flex: 1, fontSize: "12px", color: BLUE, fontFamily: FONT_FAMILY, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong>{replyTo.senderName}:</strong> {replyTo.text}</div><button onClick={() => setReplyTo(null)} style={{ background: "transparent", border: "none", color: BLUE, cursor: "pointer", fontSize: "16px", fontFamily: FONT_FAMILY, padding: 0, lineHeight: 1 }}>×</button></div>}
<div style={{ padding: "16px 24px", borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", gap: "12px", backgroundColor: WHITE, flexShrink: 0 }}>
<input type="text" value={messageText} onChange={handleTyping} onKeyPress={(e) => { if (e.key === "Enter" && !e.shiftKey && messageText.trim()) { e.preventDefault(); sendMessage(); } }} placeholder={selectedTicket.status === "waiting" && !isAdmin ? "Waiting for agent..." : "Type a message..."} disabled={selectedTicket.status === "waiting" && !isAdmin} style={{ flex: 1, padding: "12px 16px", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "10px", fontSize: "15px", outline: "none", fontFamily: FONT_FAMILY, backgroundColor: selectedTicket.status === "waiting" && !isAdmin ? "#f5f5f5" : WHITE }} />
<button onClick={sendMessage} disabled={(selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim()} style={{ padding: "12px 24px", backgroundColor: (selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim() ? "#ccc" : BLUE, color: WHITE, border: "none", borderRadius: "10px", cursor: (selectedTicket.status === "waiting" && !isAdmin) || !messageText.trim() ? "not-allowed" : "pointer", fontFamily: FONT_FAMILY, fontSize: "14px", fontWeight: 800, textTransform: "uppercase" }}>Send</button>
</div>
</>
) : <div style={{ padding: "14px 24px", borderTop: "1px solid rgba(0,0,0,0.06)", backgroundColor: "#fafafa", textAlign: "center", fontFamily: FONT_FAMILY, fontSize: "13px", color: BLUE, flexShrink: 0, fontWeight: 700 }}>Room ini telah {selectedTicket.status === "closed" ? "ditutup" : "diselesaikan"}.</div>}
</>
) : <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#999", fontSize: "15px", fontFamily: FONT_FAMILY }}>Select a chat from the list on the left</div>}
</div>
</div>
</div>
</>
);
};

// ===== MAIN PAGE =====
export default function HomePage(): React.JSX.Element {
const [showMain, setShowMain] = useState(false);
const [user, setUser] = useState<any>(null);
const [isAdmin, setIsAdmin] = useState(false);
const [loading, setLoading] = useState(true);
const [isMounted, setIsMounted] = useState(false);
const [navbarShifted, setNavbarShifted] = useState(false);
const [adminAppealTicket, setAdminAppealTicket] = useState<AppealTicket | null>(null);
const [showAdminAppealSection, setShowAdminAppealSection] = useState(false);
const [bannedAppealTicket, setBannedAppealTicket] = useState<AppealTicket | null>(null);
const [showBannedAppealSection, setShowBannedAppealSection] = useState(false);
const [showDashboard, setShowDashboard] = useState(false);
const preloaderRef = useRef<HTMLDivElement>(null);
const textRef = useRef<HTMLSpanElement>(null);
const counterRef = useRef<HTMLSpanElement>(null);
const mainPageRef = useRef<HTMLDivElement>(null);
const wrapperRef = useRef<HTMLDivElement>(null);
useEffect(() => setIsMounted(true), []);
useEffect(() => {
if (!auth || !isMounted) return;
const unsub = onAuthStateChanged(auth, async (cu: any) => {
setUser(cu); setLoading(false);
if (cu) { setIsAdmin(cu.email === ADMIN_EMAIL); try { await updateDoc(doc(db, "users", cu.uid), { online: true, lastSeen: serverTimestamp(), email: cu.email || "", displayName: cu.displayName || cu.email?.split("@")[0] || "User", photoURL: cu.photoURL || "" }); } catch (e) { console.error(e); } }
});
return () => unsub();
}, [isMounted]);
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
return (
<>
<Head>
<title>Menuru Official | Home</title>
<meta name="description" content="Menuru Brand from Love yourself" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
<meta name="theme-color" content={BLUE} />
<link rel="icon" href="/images/ai.jpg" type="image/jpeg" />
</Head>
<div ref={wrapperRef} style={{ position: "relative", width: "100%", minHeight: "100vh", overflow: "hidden", backgroundColor: WHITE }}>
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
<DashboardOverlay
user={user}
db={db}
onClose={() => setShowDashboard(false)}
onOpenAppealChat={async (reason, message) => {
if (!db || !user) return;
setShowDashboard(false);
try {
const q = query(collection(db, "appeal_tickets"), where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(1));
const snap = await new Promise<any>((resolve) => {
const unsub = onSnapshot(q, (s) => { unsub(); resolve(s); });
});
let t: AppealTicket;
if (!snap.empty) {
const d = snap.docs[0];
const existing = d.data();
if (existing.status === "closed" || existing.status === "resolved") {
const ref = await addDoc(collection(db, "appeal_tickets"), { userId: user.uid, userName: user.displayName || user.email || "User", userEmail: user.email, userPhoto: user.photoURL || "", status: "waiting", topic: "Banding Banned", banReason: reason, banMessage: message, createdAt: serverTimestamp(), unreadCount: 0, typing: false, typingUserId: null, typingUserName: null });
t = { id: ref.id, userId: user.uid, userName: user.displayName || user.email || "User", userEmail: user.email, userPhoto: user.photoURL || "", status: "waiting", topic: "Banding Banned", banReason: reason, banMessage: message, createdAt: new Date(), unreadCount: 0, typing: false } as AppealTicket;
} else {
t = { id: d.id, ...existing } as AppealTicket;
}
} else {
const ref = await addDoc(collection(db, "appeal_tickets"), { userId: user.uid, userName: user.displayName || user.email || "User", userEmail: user.email, userPhoto: user.photoURL || "", status: "waiting", topic: "Banding Banned", banReason: reason, banMessage: message, createdAt: serverTimestamp(), unreadCount: 0, typing: false, typingUserId: null, typingUserName: null });
t = { id: ref.id, userId: user.uid, userName: user.displayName || user.email || "User", userEmail: user.email, userPhoto: user.photoURL || "", status: "waiting", topic: "Banding Banned", banReason: reason, banMessage: message, createdAt: new Date(), unreadCount: 0, typing: false } as AppealTicket;
}
setBannedAppealTicket(t);
setShowBannedAppealSection(true);
setTimeout(() => { const el = document.getElementById("banned-appeal-section"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 300);
} catch (e) { console.error(e); }
}}
/>
)}
<div ref={mainPageRef} style={{ position: "relative", width: "100%", minHeight: "100vh", backgroundColor: WHITE, margin: 0, padding: 0, fontFamily: FONT_FAMILY, overflow: "visible", display: "flex", flexDirection: "column", willChange: "transform" }}>
<TopBanner />
<div style={{ position: "fixed", top: "44px", left: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
<div style={{ position: "fixed", top: "44px", right: 0, width: "200px", height: "120px", pointerEvents: "none", zIndex: 8500, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", maskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)", WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)" }} />
<LeftNavbar shifted={navbarShifted} />
<RightNavbar user={user} auth={auth} db={db} onOpenDashboard={() => setShowDashboard(true)} />
<div style={{ marginTop: "44px" }}><div style={{ paddingTop: "120px" }} /></div>
<div style={{ position: "relative", zIndex: 1, flex: "1 0 auto", backgroundColor: WHITE }}>
<div style={{ padding: "0 40px", maxWidth: "1600px", margin: "0 auto", width: "100%" }}>
{/* ===== TEKS DESKRIPSI DI BAWAH JUDUL MENURU (AREA KONTEN UTAMA) ===== */}
<div style={{ 
marginTop: "20px",
marginBottom: "20px",
maxWidth: "1000px"
}}>
<div style={{ 
fontSize: "70px", 
fontWeight: 400, 
color: BLACK, 
fontFamily: FONT_FAMILY, 
letterSpacing: "-0.03em", 
lineHeight: 1.05,
margin: 0
}}>
Providing ease<br />without cost in all products
</div>
</div>

{/* ===== MODULAR GEOMETRIC DESIGN ILLUSTRATION ===== */}
<ModularGeometricDesign />

<LiveChatAgent user={user} isAdmin={isAdmin} db={db} auth={auth} onOpenAppealChat={(t: AppealTicket) => { setAdminAppealTicket(t); setShowAdminAppealSection(true); }} onOpenBannedAppealChat={(t: AppealTicket) => { setBannedAppealTicket(t); setShowBannedAppealSection(true); }} />
{isAdmin && showAdminAppealSection && adminAppealTicket && <div style={{ marginTop: "30px", height: "600px" }}><div style={{ fontSize: "13px", fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "12px" }}>Chat Ajukan Banding</div><AppealChatRoom user={user} isAdmin={true} db={db} appealTicket={adminAppealTicket} onClose={() => { setShowAdminAppealSection(false); setAdminAppealTicket(null); }} /></div>}
{!isAdmin && showBannedAppealSection && bannedAppealTicket && (
<div id="banned-appeal-section" style={{ marginTop: "30px", height: "600px" }}>
<div style={{ fontSize: "13px", fontWeight: 800, color: BLUE, fontFamily: FONT_FAMILY, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: "12px" }}>Chat Ajukan Banding</div>
<AppealChatRoom user={user} isAdmin={false} db={db} appealTicket={bannedAppealTicket} onClose={() => { setShowBannedAppealSection(false); setBannedAppealTicket(null); }} />
</div>
)}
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
.split-char-livechat { display: inline-block; will-change: transform, opacity, filter; }
.footer-menuru-char { display: inline-block; will-change: transform, opacity; color: #ffffff !important; transform-origin: 50% 100%; }
.chat-messages-container::-webkit-scrollbar, .chat-list-container::-webkit-scrollbar, .chat-list-container > div::-webkit-scrollbar, .online-panel-container::-webkit-scrollbar, .online-panel-container > div::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }
.chat-messages-container, .chat-list-container, .chat-list-container > div, .online-panel-container, .online-panel-container > div { scrollbar-width: none !important; -ms-overflow-style: none !important; }
@keyframes blinking-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(0.75); } }
@keyframes verifiedPop { 0% { transform: scale(0.3) rotate(-25deg); opacity: 0; } 20% { transform: scale(1) rotate(0deg); opacity: 1; } 40% { transform: scale(1.12) rotate(0deg); } 60% { transform: scale(1) rotate(0deg); } 80% { transform: scale(1.18) rotate(0deg); } 100% { transform: scale(1) rotate(0deg); } }
@keyframes drawCheck { 0% { stroke-dashoffset: 100; opacity: 0; } 100% { stroke-dashoffset: 0; opacity: 1; } }
@keyframes statusPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.35); } }
.footer-gallery-row { gap: 12px !important; }
.footer-gallery-item img { mix-blend-mode: screen !important; }
@media (max-width: 1024px) { .footer-gallery-row { gap: 10px !important; } .footer-gallery-item { height: clamp(140px, 24vw, 280px) !important; } }
@media (max-width: 768px) { .footer-gallery-row { gap: 8px !important; grid-template-columns: repeat(4, 1fr) !important; } .footer-gallery-item { height: clamp(120px, 28vw, 200px) !important; } }
@media (max-width: 480px) { .footer-gallery-row { gap: 6px !important; grid-template-columns: repeat(3, 1fr) !important; } .footer-gallery-item { height: clamp(100px, 30vw, 160px) !important; } }
`}</style>
</>
);
}
