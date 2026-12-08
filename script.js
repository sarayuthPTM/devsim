/**
 * ==============================================================================
 * DevSim - Multi-Device Simulator
 * ระบบจำลองหน้าจออุปกรณ์หลากหลายขนาดสำหรับทดสอบ Responsive Web Design
 * เขียนด้วย JavaScript ES6 ทันสมัย พร้อมโครงสร้างที่แยกส่วนฟังก์ชันชัดเจน
 * ==============================================================================
 */

// ==============================================================================
// 1. ค่าคงที่และโครงแบบเริ่มต้น (Configurations & Default Devices)
// ==============================================================================

/** คีย์สำหรับจัดเก็บข้อมูลใน LocalStorage */
const STORAGE_KEY = 'devSimCustomDevicesV2';
const AUTO_WORKSPACE_KEY = 'devSimAutoWorkspaceV1';
const PRESETS_STORAGE_KEY = 'devSimWorkspacePresetsV1';
const BRAND_STORAGE_KEY = 'devSimCustomBrandV1';

/** รายการสีตัวเครื่องไทเทเนียม */
const BODY_COLORS = [
    { key: 'black', label: 'Black Titanium' },
    { key: 'natural', label: 'Natural Titanium' },
    { key: 'desert', label: 'Desert Titanium' },
    { key: 'silver', label: 'Silver White' }
];

/** โดเมนยอดนิยมที่มีนโยบายบล็อกการฝังใน iframe (X-Frame-Options / CSP) */
const KNOWN_BLOCKED_HOSTS = [
    'google.com', 'www.google.com', 'facebook.com', 'www.facebook.com',
    'instagram.com', 'youtube.com', 'www.youtube.com', 'github.com',
    'twitter.com', 'x.com', 'line.me', 'tiktok.com', 'shopee.co.th', 'lazada.co.th'
];

/** รายการอุปกรณ์เริ่มต้นที่ระบบเตรียมไว้ให้ (ครบทั้ง iPhone, Android และ Desktop) */
const DEFAULT_DEVICES = {
    'iphone-17': { 
        name: 'iPhone 17 (iOS)', 
        w: 393, 
        h: 852, 
        notch: true, 
        cameraType: 'island',
        os: 'ios',
        type: 'mobile', 
        group: 'Phones' 
    },
    'iphone-17-pro': { 
        name: 'iPhone 17 Pro (iOS)', 
        w: 393, 
        h: 852, 
        notch: true, 
        cameraType: 'island',
        os: 'ios',
        type: 'mobile', 
        group: 'Phones' 
    },
    'iphone-17-pro-max': { 
        name: 'iPhone 17 Pro Max (iOS)', 
        w: 430, 
        h: 932, 
        notch: true, 
        cameraType: 'island',
        os: 'ios',
        type: 'mobile', 
        group: 'Phones' 
    },
    'samsung-s24': {
        name: 'Samsung Galaxy S24 (Android)',
        w: 360,
        h: 780,
        notch: true,
        cameraType: 'punch-hole',
        os: 'android',
        type: 'mobile',
        group: 'Phones'
    },
    'samsung-s24-ultra': {
        name: 'Samsung S24 Ultra (Android)',
        w: 412,
        h: 915,
        notch: true,
        cameraType: 'punch-hole',
        os: 'android',
        type: 'mobile',
        group: 'Phones'
    },
    'pixel-9': {
        name: 'Google Pixel 9 (Android)',
        w: 412,
        h: 915,
        notch: true,
        cameraType: 'punch-hole',
        os: 'android',
        type: 'mobile',
        group: 'Phones'
    },
    'ipad-air': { 
        name: 'iPad Air (iPadOS)', 
        w: 820, 
        h: 1180, 
        notch: false, 
        cameraType: 'none',
        os: 'ios',
        type: 'tablet', 
        group: 'Tablets' 
    },
    'galaxy-tab-s9': {
        name: 'Galaxy Tab S9 (Android)',
        w: 800,
        h: 1280,
        notch: false,
        cameraType: 'none',
        os: 'android',
        type: 'tablet',
        group: 'Tablets'
    },
    'laptop-1366': { 
        name: 'Laptop (1366 × 768)', 
        w: 1366, 
        h: 768, 
        notch: false, 
        cameraType: 'none',
        os: 'desktop',
        type: 'desktop', 
        group: 'Desktops' 
    },
    'desktop-720p': { 
        name: 'Desktop 720p (1280 × 720)', 
        w: 1280, 
        h: 720, 
        notch: false, 
        cameraType: 'none',
        os: 'desktop',
        type: 'desktop', 
        group: 'Desktops' 
    },
    'desktop-1440': { 
        name: 'Desktop (1440 × 900)', 
        w: 1440, 
        h: 900, 
        notch: false, 
        cameraType: 'none',
        os: 'desktop',
        type: 'desktop', 
        group: 'Desktops' 
    },
    'desktop-1080p': { 
        name: 'Desktop 1080p (1920 × 1080)', 
        w: 1920, 
        h: 1080, 
        notch: false, 
        cameraType: 'none',
        os: 'desktop',
        type: 'desktop', 
        group: 'Desktops' 
    }
};

// ==============================================================================
// 2. สถานะของแอปพลิเคชัน (Application State)
// ==============================================================================

const state = {
    globalUrl: 'demo.html',
    viewCounter: 0,
    zoom: 0.55,          // ระดับสเกลการแสดงผล
    isAutoFit: true,     // โหมดปรับขนาดพอดีจออัตโนมัติ (Smart Fit All)
    shareMode: 'online', // โหมดการแชร์: 'online' (Vercel ทั่วโลก 24 ชม.) หรือ 'wifi' (Local LAN)
    osTheme: 'dark',     // ธีมระบบมือถือ: 'dark' | 'light'
    showSafeArea: false, // แสดงเส้น Safe Area บนมือถือหรือไม่
    isPresentationMode: false, // โหมดพรีเซนต์คลีนๆ
    customBrand: {
        name: '',
        iconDataUrl: '',
        themeColor: '#2563eb'
    },
    autoPlayTimers: {},  // ตัวจับเวลาสำหรับโหมดเล่นสาธิตอัตโนมัติต่อ View
    presets: {},         // ชุดหน้าจอโปรดที่บันทึกไว้
    deferredInstallPrompt: null, // เก็บ Prompt ติดตั้ง PWA ของเบราว์เซอร์จริง
    views: {},           // จัดเก็บสถานะหน้าจอที่เปิดอยู่: { [vid]: { deviceKey, isLandscape, screenMode, bodyColor, ... } }
    customDevices: {},   // รายการอุปกรณ์ที่ผู้ใช้เพิ่มขึ้นมาเอง
    allDevices: {}       // อุปกรณ์ทั้งหมด (Default + Custom)
};

// ==============================================================================
// 3. ฟังก์ชันจัดการ LocalStorage & Auto-Save (Storage Helpers)
// ==============================================================================

/**
 * ดึงข้อมูลอุปกรณ์กำหนดเอง (Custom Devices) ที่เคยบันทึกไว้จาก LocalStorage
 * @returns {Object} ข้อมูลอุปกรณ์กำหนดเอง
 */
const loadCustomDevices = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : {};
    } catch (error) {
        console.error('ไม่สามารถโหลดข้อมูลอุปกรณ์จาก LocalStorage:', error);
        return {};
    }
};

/**
 * บันทึกรายการ Custom Devices ลงใน LocalStorage
 * @param {Object} devices - ข้อมูลอุปกรณ์ที่ต้องการจัดเก็บ
 */
const saveCustomDevicesToStorage = (devices) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
    } catch (error) {
        console.error('ไม่สามารถบันทึกข้อมูลอุปกรณ์ลงใน LocalStorage:', error);
    }
};

/** โหลดการตั้งค่าแบรนด์แอปที่ผู้ใช้ปรับแต่งไว้ */
const loadCustomBrand = () => {
    try {
        const raw = localStorage.getItem(BRAND_STORAGE_KEY);
        if (!raw) return { name: '', iconDataUrl: '', themeColor: '#2563eb' };
        const parsed = JSON.parse(raw);
        return {
            name: parsed.name || '',
            iconDataUrl: parsed.iconDataUrl || '',
            themeColor: parsed.themeColor || '#2563eb'
        };
    } catch (err) {
        return { name: '', iconDataUrl: '', themeColor: '#2563eb' };
    }
};

/** บันทึกการตั้งค่าแบรนด์แอปลง LocalStorage */
const saveCustomBrand = (brand) => {
    try {
        localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
    } catch (err) {
        console.warn('ไม่สามารถบันทึกข้อมูล Brand Studio:', err);
    }
};

/** โหลดชุดหน้าจอโปรดที่บันทึกไว้ */
const loadPresets = () => {
    try {
        const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (err) {
        return {};
    }
};

/** บันทึกชุดหน้าจอโปรดลง LocalStorage */
const savePresetsToStorage = (presets) => {
    try {
        localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
    } catch (err) {}
};

let autoSaveTimer = null;

/** บันทึกสถานะหน้าจอล่าสุดลง LocalStorage อัตโนมัติ (Debounce 300ms) */
const scheduleAutoSave = () => {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
        try {
            if (Object.keys(state.views).length === 0) return;
            const snapshot = exportWorkspaceState(true);
            localStorage.setItem(AUTO_WORKSPACE_KEY, JSON.stringify(snapshot));
        } catch (err) {}
    }, 300);
};

// ==============================================================================
// 4. ฟังก์ชันช่วยเหลือด้าน URL (URL Utilities)
// ==============================================================================

/**
 * จัดรูปแบบ URL ให้ถูกต้องและเติม Protocol อัตโนมัติหากผู้ใช้ไม่ได้พิมพ์มา
 * @param {string} rawUrl - ข้อความ URL ที่ผู้ใช้กรอก
 * @returns {string|null} URL ที่จัดรูปแบบแล้ว หรือ null หากค่าว่าง
 */
const formatUrl = (rawUrl) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;

    // หากเป็นไฟล์ในโปรเจกต์ เช่น demo.html หรือ relative path
    if (trimmed.endsWith('.html') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
        return trimmed;
    }

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        const isLocalhost = trimmed.includes('localhost') || trimmed.includes('127.0.0.1');
        return isLocalhost ? `http://${trimmed}` : `https://${trimmed}`;
    }
    return trimmed;
};

// ==============================================================================
// 4.5 ฟังก์ชันช่วยเหลือระบบจำลองมือถือ & PWA (Mobile OS Shell & PWA Helpers)
// ==============================================================================

/**
 * แปลงอักขระพิเศษในข้อความให้ปลอดภัยก่อนแสดงผลใน HTML
 * @param {string} str - ข้อความต้นฉบับ
 * @returns {string} ข้อความที่ Escape แล้ว
 */
const escapeHtml = (str = '') => String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** ชุดสี Gradient อัตโนมัติสำหรับไอคอนแอปเมื่อไม่มี Favicon */
const ICON_GRADIENTS = [
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-violet-500 to-purple-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-cyan-500 to-sky-600'
];

/**
 * ดึงชื่อแอป โดเมน และไอคอนอัตโนมัติจาก URL ปัจจุบันโดยไม่ต้องตั้งค่า
 * @param {string} rawUrl - URL ที่กำลังเปิดจำลอง
 * @returns {{ name: string, domain: string, iconUrl: string|null, letter: string, gradient: string }}
 */
const resolveAppMeta = (rawUrl) => {
    const url = (rawUrl || '').trim();
    const customName = (state.customBrand && state.customBrand.name || '').trim();
    const customIcon = (state.customBrand && state.customBrand.iconDataUrl || '').trim();
    const customTheme = (state.customBrand && state.customBrand.themeColor) || '';

    if (!url || url === 'demo.html' || url.endsWith('/demo.html')) {
        const finalName = customName || 'SmartStore';
        return {
            name: finalName,
            domain: 'devsim.app/demo',
            iconUrl: customIcon || null,
            letter: finalName.charAt(0).toUpperCase() || 'S',
            gradient: 'from-blue-500 to-indigo-600',
            themeColor: customTheme || '#2563eb'
        };
    }

    try {
        const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
        const hostname = parsed.hostname.replace(/^www\./, '');
        const cleanDomain = hostname || 'localhost';

        // แปลงชื่อโดเมนให้อ่านง่ายอัตโนมัติ
        let rawLabel = cleanDomain
            .replace(/^(m|en\.m|th\.m)\./, '')
            .replace(/\.(web\.app|firebaseapp\.com|vercel\.app|netlify\.app|github\.io|herokuapp\.com|co\.th|ac\.th|or\.th|com|org|net|app|io|dev)$/i, '');

        const knownNames = {
            wikipedia: 'Wikipedia',
            google: 'Google',
            youtube: 'YouTube',
            github: 'GitHub',
            facebook: 'Facebook',
            line: 'LINE'
        };

        let appName = customName || knownNames[rawLabel.toLowerCase()];
        if (!appName) {
            const parts = rawLabel.split(/[-_.]+/).filter(Boolean);
            appName = parts.slice(0, 2).map((w) => {
                if (w.length <= 3 && !/[aeiou]/i.test(w)) return w.toUpperCase();
                return w.charAt(0).toUpperCase() + w.slice(1);
            }).join(' ') || 'Web App';
        }
        if (appName.length > 15) appName = `${appName.slice(0, 14)}…`;

        // เลือกสีตามแฮชของชื่อโดเมน
        let hash = 0;
        for (let i = 0; i < cleanDomain.length; i += 1) {
            hash = (hash * 31 + cleanDomain.charCodeAt(i)) >>> 0;
        }
        const gradient = ICON_GRADIENTS[hash % ICON_GRADIENTS.length];
        const letter = appName.replace(/[^A-Za-z0-9ก-ฮ]/g, '').charAt(0).toUpperCase() || 'W';
        const isLocal = cleanDomain === 'localhost' || cleanDomain === '127.0.0.1' || /^\d+\.\d+\./.test(cleanDomain);
        const iconUrl = customIcon || (isLocal ? null : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cleanDomain)}&sz=128`);

        return {
            name: appName,
            domain: cleanDomain,
            iconUrl,
            letter,
            gradient,
            themeColor: customTheme || '#2563eb'
        };
    } catch (err) {
        const finalName = customName || 'Web App';
        return {
            name: finalName,
            domain: url.slice(0, 28) || 'webapp.local',
            iconUrl: customIcon || null,
            letter: finalName.charAt(0).toUpperCase() || 'W',
            gradient: 'from-indigo-500 to-blue-600',
            themeColor: customTheme || '#2563eb'
        };
    }
};

/**
 * สร้าง HTML ของไอคอนแอปพร้อม Fallback แบบอัตโนมัติ
 * @param {object} meta - ข้อมูลจาก resolveAppMeta
 * @param {string} sizeClass - คลาสขนาด เช่น 'w-14 h-14'
 * @param {string} extraClass - คลาสเพิ่มเติม เช่น 'rounded-2xl'
 * @returns {string} HTML ของไอคอนแอป
 */
const renderAppIconMarkup = (meta, sizeClass = 'w-14 h-14', extraClass = 'rounded-2xl') => {
    const useCustomTheme = state.customBrand && state.customBrand.themeColor && !meta.iconUrl;
    const inlineBg = useCustomTheme ? `style="background: linear-gradient(135deg, ${escapeHtml(meta.themeColor)}, #0f172a)"` : '';
    const fallbackBadge = `<div class="app-icon-fallback w-full h-full bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-white font-bold text-xl select-none" ${inlineBg}>${escapeHtml(meta.letter)}</div>`;
    if (!meta.iconUrl) {
        return `<div class="${sizeClass} ${extraClass} overflow-hidden shadow-lg relative shrink-0">${fallbackBadge}</div>`;
    }
    const isDataUrl = meta.iconUrl.startsWith('data:');
    const imgPadding = isDataUrl ? 'object-cover' : 'object-cover p-1.5';
    return `
        <div class="${sizeClass} ${extraClass} overflow-hidden shadow-lg relative shrink-0 bg-white flex items-center justify-center">
            <img src="${escapeHtml(meta.iconUrl)}" alt="${escapeHtml(meta.name)}" class="app-icon-img w-full h-full ${imgPadding}" referrerpolicy="no-referrer">
            <div class="app-icon-fallback hidden w-full h-full bg-gradient-to-br ${meta.gradient} items-center justify-center text-white font-bold text-xl select-none">${escapeHtml(meta.letter)}</div>
        </div>
    `;
};

/**
 * ตรวจสอบความสมบูรณ์ของรูปไอคอนแอป ถ้าโหลดไม่ได้หรือได้รูปขนาดเล็กเกินไปให้สลับเป็นไอคอนตัวอักษรอัตโนมัติ
 * @param {HTMLElement} rootEl - Container ที่มีรูปไอคอนแอปอยู่ภายใน
 */
const bindAppIconFallbacks = (rootEl) => {
    if (!rootEl) return;
    rootEl.querySelectorAll('.app-icon-img').forEach((img) => {
        if ((img.getAttribute('src') || '').startsWith('data:')) return;
        const swapToFallback = () => {
            const parent = img.parentElement;
            if (!parent) return;
            const fb = parent.querySelector('.app-icon-fallback');
            img.classList.add('hidden');
            if (fb) {
                fb.classList.remove('hidden');
                fb.classList.add('flex');
            }
        };
        img.addEventListener('error', swapToFallback, { once: true });
        img.addEventListener('load', () => {
            // Google S2 ส่งรูปลูกโลกเล็กขนาด 16x16 เมื่อเว็บไม่มี Favicon
            if (img.naturalWidth <= 16) swapToFallback();
        }, { once: true });
    });
};

/** คืนค่าเวลาปัจจุบันรูปแบบ HH:MM สำหรับ Status Bar */
const getCurrentTimeStr = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
};

/** ระบุระบบปฏิบัติการจำลองของอุปกรณ์ ('ios' | 'android' | 'desktop') */
const getDeviceOs = (config, width) => {
    if (!config || config.type === 'desktop' || width >= 960) return 'desktop';
    if (config.os) return config.os;
    const lower = (config.name || '').toLowerCase();
    if (/android|samsung|galaxy|pixel|xiaomi|oppo|vivo/.test(lower)) return 'android';
    return 'ios';
};

/** สร้าง HTML แถบสถานะด้านบน (Status Bar) รองรับทั้ง Dark และ Light Mode ของ iOS & Android */
const renderStatusBarHtml = (os, isCompact = false) => {
    const time = getCurrentTimeStr();
    const compactClass = isCompact ? 'os-statusbar-compact' : '';
    const isLight = state.osTheme === 'light';

    if (os === 'android') {
        const bgClass = isLight ? 'bg-[#f1f3f4] text-slate-900' : 'bg-[#1b1c1f] text-white';
        const batBorder = isLight ? 'border-slate-700/80' : 'border-white/80';
        const batFill = isLight ? 'bg-emerald-600' : 'bg-emerald-400';
        return `
            <div class="os-statusbar os-statusbar-android ${compactClass} ${bgClass} text-[11px] font-medium">
                <div class="flex items-center gap-1.5">
                    <span class="font-semibold tracking-tight js-live-clock">${time}</span>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" class="opacity-75"><path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 002 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
                </div>
                <div class="flex items-center gap-1.5 text-[10px]">
                    <span class="font-semibold">5G</span>
                    <svg width="13" height="11" viewBox="0 0 16 12" fill="currentColor"><rect x="1" y="8" width="2.5" height="4" rx="0.5"/><rect x="5" y="5.5" width="2.5" height="6.5" rx="0.5"/><rect x="9" y="3" width="2.5" height="9" rx="0.5"/><rect x="13" y="0.5" width="2.5" height="11.5" rx="0.5"/></svg>
                    <svg width="13" height="11" viewBox="0 0 24 20" fill="currentColor"><path d="M12 18a2 2 0 100-4 2 2 0 000 4zm-4.95-4.95a7 7 0 019.9 0l1.41-1.41a9 9 0 00-12.72 0l1.41 1.41zm-3.54-3.54a12 12 0 0116.98 0l1.41-1.41a14 14 0 00-19.8 0l1.41 1.41z"/></svg>
                    <span class="flex items-center gap-0.5 text-[10px] font-semibold"><span>95%</span><span class="inline-block w-4 h-2.5 border ${batBorder} rounded-[2px] p-[1px]"><span class="block h-full w-full ${batFill} rounded-[1px]"></span></span></span>
                </div>
            </div>
        `;
    }

    const iosBg = isLight ? 'bg-[#f2f2f7] text-slate-950' : 'bg-[#121417] text-white';
    const batTip = isLight ? 'bg-slate-900/50' : 'bg-white/60';
    return `
        <div class="os-statusbar os-statusbar-ios ${compactClass} ${iosBg} text-[13px] font-semibold">
            <div class="flex items-center gap-1">
                <span class="tracking-tight js-live-clock">${time}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="opacity-85"><path d="M4.27 3L3 4.27l4.23 4.23C6.46 9.67 6 11.2 6 13v4l-2 2v1h13.73l2 2L21 20.73 4.27 3zM12 23c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-4c0-3.07-1.64-5.64-4.5-6.32V6c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68l7.5 7.5V17z"/></svg>
            </div>
            <div class="flex items-center gap-1.5">
                <svg width="14" height="11" viewBox="0 0 16 12" fill="currentColor"><rect x="1" y="8.5" width="2.4" height="3.5" rx="0.7"/><rect x="5" y="6" width="2.4" height="6" rx="0.7"/><rect x="9" y="3.5" width="2.4" height="8.5" rx="0.7"/><rect x="13" y="1" width="2.4" height="11" rx="0.7" opacity="0.35"/></svg>
                <svg width="14" height="11" viewBox="0 0 24 20" fill="currentColor"><path d="M12 18a2 2 0 100-4 2 2 0 000 4zm-4.95-4.95a7 7 0 019.9 0l1.41-1.41a9 9 0 00-12.72 0l1.41 1.41zm-3.54-3.54a12 12 0 0116.98 0l1.41-1.41a14 14 0 00-19.8 0l1.41 1.41z"/></svg>
                <span class="inline-flex items-center"><span class="px-1.5 py-[1px] rounded-[5px] bg-[#facc15] text-slate-950 text-[10px] font-extrabold leading-tight tracking-tight">95</span><span class="w-[2px] h-1.5 ${batTip} rounded-r ml-[1px]"></span></span>
            </div>
        </div>
    `;
};

/** สร้าง HTML แถบเบราว์เซอร์ (Safari iOS & Chrome Android รองรับทั้ง Dark/Light Mode) */
const renderBrowserBars = (vid, os, meta) => {
    const topEl = document.getElementById(`android-browser-bar-${vid}`);
    const bottomEl = document.getElementById(`ios-browser-bar-${vid}`);
    if (!topEl || !bottomEl) return;

    const currentView = state.views[vid];
    const showBrowser = currentView && currentView.screenMode === 'browser' && os !== 'desktop';
    const isLight = state.osTheme === 'light';

    if (!showBrowser) {
        topEl.classList.add('hidden');
        bottomEl.classList.add('hidden');
        return;
    }

    if (os === 'android') {
        bottomEl.classList.add('hidden');
        topEl.classList.remove('hidden');
        const barBg = isLight ? 'bg-[#f1f3f4] border-black/10 text-slate-800' : 'bg-[#1b1c1f] border-white/10 text-[#e3e3e3]';
        const pillBg = isLight ? 'bg-white hover:bg-gray-50 border border-black/10 text-slate-900' : 'bg-[#2b2d30] hover:bg-[#35373b] text-[#e3e3e3]';
        const iconMuted = isLight ? 'text-slate-600' : 'text-[#c4c7c5]';
        const tabBorder = isLight ? 'border-slate-700 text-slate-800' : 'border-[#c4c7c5] text-[#e3e3e3]';
        topEl.innerHTML = `
            <div class="${barBg} border-b px-2.5 py-2 flex items-center gap-2 select-none">
                <button type="button" data-action="go-home" class="p-1 rounded-full hover:bg-black/10 ${iconMuted}" title="หน้าแรก / กลับหน้าจอหลัก">
                    <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z"/></svg>
                </button>
                <button type="button" data-action="focus-url" class="flex-1 ${pillBg} rounded-full px-3 py-1.5 flex items-center gap-2 min-w-0 text-left transition-colors" title="คลิกเพื่อเปลี่ยน URL เว็บที่แถบด้านบน">
                    <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" class="${iconMuted} shrink-0"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
                    <span class="text-[12px] truncate font-normal">${escapeHtml(meta.domain)}</span>
                </button>
                <button type="button" data-action="reload-view" class="p-1 rounded-full hover:bg-black/10 ${iconMuted} shrink-0" title="โหลดหน้านี้ซ้ำ">
                    <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M21 12a9 9 0 11-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
                </button>
                <span class="w-[18px] h-[18px] rounded-[5px] border-[1.7px] ${tabBorder} text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                <button type="button" data-action="install-demo" class="relative p-1 rounded-full hover:bg-black/10 shrink-0 ring-1 ring-blue-500/60 bg-blue-500/15 animate-pulse" title="เมนู Chrome (⋮) - กดเพื่อเพิ่มลงหน้าจอหลัก">
                    <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
                </button>
            </div>
        `;
    } else {
        topEl.classList.remove('hidden');
        bottomEl.classList.remove('hidden');
        const outerBg = isLight ? 'bg-[#f2f2f7]' : 'bg-[#121417]';
        const pillBg = isLight ? 'bg-white border-black/10 text-slate-900 shadow-sm' : 'bg-[#2c2c2e] border-white/10 text-white shadow-inner';
        const bottomOuter = isLight ? 'bg-[#f2f2f7]/95' : 'bg-[#121417]/95';
        const bottomPill = isLight ? 'bg-white/95 border-black/10 text-slate-800 shadow-lg' : 'bg-[#2c2c2e]/95 border-white/10 text-white shadow-xl';
        const shareBtn = isLight ? 'bg-blue-500/15 text-blue-600 ring-blue-500/50' : 'bg-blue-500/20 text-blue-300 ring-blue-400/50';
        topEl.innerHTML = `
            <div class="${outerBg} px-3 pt-1 pb-2 select-none">
                <div class="${pillBg} border rounded-full px-3.5 py-2 flex items-center justify-between gap-2">
                    <button type="button" data-action="install-demo" class="opacity-80 hover:opacity-100 p-0.5" title="เมนูหน้าเว็บ">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 7h16M4 12h12M4 17h16"/></svg>
                    </button>
                    <button type="button" data-action="focus-url" class="flex-1 text-center text-[13px] font-semibold truncate px-2 hover:text-blue-500 transition-colors" title="คลิกเพื่อเปลี่ยน URL เว็บไซต์">
                        ${escapeHtml(meta.domain)}
                    </button>
                    <button type="button" data-action="reload-view" class="opacity-80 hover:opacity-100 p-0.5" title="โหลดซ้ำ">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12a9 9 0 11-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
                    </button>
                </div>
            </div>
        `;
        bottomEl.innerHTML = `
            <div class="${bottomOuter} backdrop-blur-xl px-4 pt-1.5 pb-1 select-none">
                <div class="${bottomPill} border rounded-full px-5 py-2 flex items-center justify-between">
                    <span class="opacity-35 text-lg leading-none">‹</span>
                    <span class="opacity-35 text-lg leading-none">›</span>
                    <button type="button" data-action="install-demo" class="relative p-1.5 -my-1 rounded-full ${shareBtn} transition-all ring-1 animate-pulse" title="กดแชร์ (⎙) เพื่อสาธิตวิธีเพิ่มไปยังหน้าจอโฮม">
                        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 15V3m0 0l-4 4m4-4l4 4"/><path d="M4 13v6a2 2 0 002 2h12a2 2 0 002-2v-6"/></svg>
                    </button>
                    <button type="button" data-action="go-home" class="opacity-80 hover:opacity-100 p-0.5" title="ที่คั่นหน้า / หน้าจอโฮม">
                        <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v14a2 2 0 00-2-2H4a2 2 0 00-2 2V6z"/><path d="M22 6a2 2 0 00-2-2h-6a2 2 0 00-2 2v14a2 2 0 012-2h6a2 2 0 012 2V6z"/></svg>
                    </button>
                    <span class="opacity-80 p-0.5">
                        <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 8V6a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2h-2"/></svg>
                    </span>
                </div>
            </div>
        `;
    }
};

/** สร้าง HTML แถบนำทางด้านล่าง (Home Indicator iOS / Navigation Bar Android) */
const renderBottomNav = (vid, os) => {
    const navEl = document.getElementById(`navbar-${vid}`);
    if (!navEl) return;
    if (os === 'desktop') {
        navEl.classList.add('hidden');
        return;
    }
    navEl.classList.remove('hidden');
    const isLight = state.osTheme === 'light';

    if (os === 'android') {
        navEl.className = `os-bottom-nav ${isLight ? 'bg-[#f8f9fa] text-slate-600 border-t border-black/5' : 'bg-[#0d0e11] text-gray-400/80'} h-8 px-10 justify-around`;
        navEl.innerHTML = `
            <button type="button" data-action="switch-app" class="px-4 py-1 hover:opacity-100 opacity-75 transition-opacity" title="แอปล่าสุด / โหมดแอป">
                <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><rect x="4" y="4" width="2.2" height="16" rx="1"/><rect x="10.9" y="4" width="2.2" height="16" rx="1"/><rect x="17.8" y="4" width="2.2" height="16" rx="1"/></svg>
            </button>
            <button type="button" data-action="go-home" class="px-5 py-1 hover:opacity-100 opacity-75 transition-opacity" title="กลับหน้าจอหลัก Android (Home)">
                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="4"/></svg>
            </button>
            <button type="button" data-action="go-home" class="px-4 py-1 hover:opacity-100 opacity-75 transition-opacity" title="ย้อนกลับ / โฮม">
                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
        `;
    } else {
        const bgClass = isLight ? 'bg-[#f2f2f7]' : 'bg-[#121417]';
        const pillClass = isLight ? 'bg-slate-900/80 hover:bg-slate-900' : 'bg-white/85 hover:bg-white';
        navEl.className = `os-bottom-nav ${bgClass} h-5`;
        navEl.innerHTML = `
            <button type="button" data-action="go-home" class="w-32 h-1 rounded-full ${pillClass} transition-colors" title="แตะเพื่อกลับหน้าจอโฮม iPhone"></button>
        `;
    }
};

/** สร้าง HTML หน้าจอโฮมจำลองของ iOS หรือ Android ให้เหมือนจริง 100% */
const renderHomeScreen = (vid, os, meta, justInstalled = false) => {
    const homeEl = document.getElementById(`homescreen-${vid}`);
    if (!homeEl) return;
    const currentView = state.views[vid];
    if (!currentView || currentView.screenMode !== 'home' || os === 'desktop') {
        homeEl.classList.add('hidden');
        return;
    }

    homeEl.classList.remove('hidden');
    homeEl.className = `os-homescreen ${os === 'android' ? 'os-homescreen-android' : 'os-homescreen-ios'}`;

    const bounceClass = justInstalled ? 'animate-app-in' : '';
    const iconRadius = os === 'android' ? 'rounded-full' : 'rounded-[14px]';
    const timeStr = getCurrentTimeStr();
    const today = new Date();
    const dayNum = today.getDate();
    const weekdayTh = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'][today.getDay()];

    if (os === 'android') {
        const androidApps = [
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z"/></svg>', name: 'โทรศัพท์', bg: 'from-emerald-500 to-green-600' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/></svg>', name: 'ข้อความ', bg: 'from-sky-500 to-blue-600' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="13" r="3.5"/><path d="M9 3L7.17 5H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2h-3.17L15 3H9z" fill="none" stroke="white" stroke-width="1.8"/></svg>', name: 'กล้องถ่ายรูป', bg: 'from-slate-600 to-slate-800' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M21 19V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>', name: 'แกลเลอรี', bg: 'from-rose-500 to-pink-600' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><rect x="3" y="4" width="18" height="17" rx="2" fill="none" stroke="white" stroke-width="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>', name: 'ปฏิทิน', bg: 'from-indigo-500 to-blue-600' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>', name: 'การตั้งค่า', bg: 'from-slate-500 to-gray-700' },
            { svg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="9" fill="none" stroke="white" stroke-width="2"/><circle cx="12" cy="12" r="4"/></svg>', name: 'Chrome', bg: 'from-amber-400 to-red-500' }
        ];
        homeEl.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between px-1 text-white">
                    <div>
                        <div class="text-3xl font-light tracking-tight js-live-clock">${timeStr}</div>
                        <div class="text-[11px] text-white/80">วัน${weekdayTh}ที่ ${dayNum} • ☀️ 29°C</div>
                    </div>
                    <button type="button" data-action="install-demo" class="px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-medium text-white backdrop-blur-md">📲 วิธีลงแอป</button>
                </div>
                <div class="bg-white/20 backdrop-blur-md rounded-full px-3.5 py-2 flex items-center justify-between text-white text-xs border border-white/20">
                    <span class="flex items-center gap-2 font-medium"><span class="font-bold text-emerald-300">G</span> ค้นหา Google</span>
                    <span class="opacity-80">🎙️</span>
                </div>
                <div class="grid grid-cols-4 gap-y-4 gap-x-2 pt-2">
                    <button type="button" data-action="launch-app" class="os-app-tile relative ${bounceClass}" title="แตะเพื่อเปิด ${escapeHtml(meta.name)} แบบเต็มจอ (Standalone PWA)">
                        ${renderAppIconMarkup(meta, 'w-12 h-12', `${iconRadius} os-target-app-glow`)}
                        <span class="text-[10px] font-semibold text-white truncate max-w-[66px] drop-shadow">${escapeHtml(meta.name)}</span>
                    </button>
                    ${androidApps.map((app) => `
                        <div class="flex flex-col items-center gap-1 opacity-90">
                            <div class="w-12 h-12 ${iconRadius} bg-gradient-to-br ${app.bg} flex items-center justify-center shadow-md">${app.svg}</div>
                            <span class="text-[10px] text-white/90 truncate max-w-[62px] drop-shadow">${app.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="space-y-2.5">
                <div class="text-center">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] text-emerald-200">
                        👆 แตะไอคอน <b>${escapeHtml(meta.name)}</b> เพื่อเปิดแอป
                    </span>
                </div>
                <div class="bg-white/15 backdrop-blur-xl border border-white/15 rounded-3xl px-4 py-2.5 flex items-center justify-around">
                    <div class="w-10 h-10 ${iconRadius} bg-emerald-500 flex items-center justify-center text-white shadow"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z"/></svg></div>
                    <button type="button" data-action="switch-browser" class="w-10 h-10 ${iconRadius} bg-gradient-to-br from-amber-400 to-red-500 flex items-center justify-center text-white shadow hover:scale-105 transition-transform" title="เปิด Chrome"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="white" stroke-width="2"/><circle cx="12" cy="12" r="4"/></svg></button>
                    <button type="button" data-action="launch-app" class="hover:scale-105 transition-transform" title="เปิดเว็บแอป">${renderAppIconMarkup(meta, 'w-10 h-10', iconRadius)}</button>
                    <button type="button" data-action="install-demo" class="w-10 h-10 ${iconRadius} bg-indigo-600 flex items-center justify-center text-white shadow hover:scale-105 transition-transform" title="สาธิตวิธีติดตั้ง"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg></button>
                </div>
            </div>
        `;
        bindAppIconFallbacks(homeEl);
        return;
    }

    // Apple iPhone iOS Home Screen (เหมือนไอโฟนจริง 100%)
    const iosSystemIcons = [
        {
            name: 'ปฏิทิน',
            html: `<div class="w-13 h-13 w-[54px] h-[54px] ${iconRadius} bg-white flex flex-col items-center justify-center shadow-lg"><span class="text-[9px] font-bold text-red-500 uppercase leading-none">${weekdayTh.slice(0, 3)}</span><span class="text-[22px] font-light text-slate-900 leading-tight">${dayNum}</span></div>`
        },
        {
            name: 'รูปภาพ',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-white flex items-center justify-center shadow-lg"><svg width="34" height="34" viewBox="0 0 40 40"><ellipse cx="20" cy="10" rx="5" ry="8" fill="#fb7185" opacity="0.85"/><ellipse cx="20" cy="30" rx="5" ry="8" fill="#60a5fa" opacity="0.85"/><ellipse cx="10" cy="20" rx="8" ry="5" fill="#fbbf24" opacity="0.85"/><ellipse cx="30" cy="20" rx="8" ry="5" fill="#34d399" opacity="0.85"/><ellipse cx="13" cy="13" rx="5" ry="7" transform="rotate(-45 13 13)" fill="#f472b6" opacity="0.8"/><ellipse cx="27" cy="27" rx="5" ry="7" transform="rotate(-45 27 27)" fill="#818cf8" opacity="0.8"/></svg></div>`
        },
        {
            name: 'กล้อง',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-gradient-to-b from-slate-300 to-slate-400 flex items-center justify-center shadow-lg"><svg width="30" height="30" viewBox="0 0 24 24" fill="#1e293b"><path d="M9 4L7.5 6H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2h-3.5L15 4H9z"/><circle cx="12" cy="13" r="3.5" fill="#475569" stroke="#e2e8f0" stroke-width="1"/></svg></div>`
        },
        {
            name: 'โน้ต',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-white overflow-hidden flex flex-col shadow-lg"><div class="h-3.5 bg-gradient-to-r from-amber-400 to-yellow-400 w-full"></div><div class="flex-1 flex flex-col justify-evenly px-2 py-1"><div class="h-[1.5px] bg-slate-200 w-full"></div><div class="h-[1.5px] bg-slate-200 w-full"></div><div class="h-[1.5px] bg-slate-200 w-3/4"></div></div></div>`
        },
        {
            name: 'นาฬิกา',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-[#1c1c1e] flex items-center justify-center shadow-lg"><div class="w-10 h-10 rounded-full bg-white flex items-center justify-center relative"><div class="w-0.5 h-3.5 bg-slate-900 rounded-full origin-bottom -translate-y-1.5 rotate-45"></div><div class="w-1.5 h-1.5 rounded-full bg-amber-500"></div></div></div>`
        },
        {
            name: 'การตั้งค่า',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-gradient-to-b from-slate-400 to-slate-600 flex items-center justify-center shadow-lg text-white"><svg width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg></div>`
        },
        {
            name: 'App Store',
            html: `<div class="w-[54px] h-[54px] ${iconRadius} bg-gradient-to-b from-sky-400 to-blue-600 flex items-center justify-center shadow-lg text-white font-bold text-2xl">A</div>`
        }
    ];

    homeEl.innerHTML = `
        <div class="space-y-4 pt-1">
            <!-- iOS Weather + Clock Widgets (แบบไอโฟนแท้) -->
            <div class="grid grid-cols-2 gap-3 px-1">
                <div class="bg-gradient-to-br from-sky-500/35 to-blue-800/45 backdrop-blur-xl border border-white/15 rounded-[22px] p-3 text-white shadow-lg">
                    <div class="text-[11px] font-medium text-sky-100">กรุงเทพมหานคร</div>
                    <div class="text-3xl font-light leading-tight">29°</div>
                    <div class="text-[10px] text-sky-100/80 mt-1">☀️ ท้องฟ้าแจ่มใส</div>
                </div>
                <div class="bg-white/15 backdrop-blur-xl border border-white/15 rounded-[22px] p-3 text-white shadow-lg flex flex-col justify-between">
                    <div class="text-[11px] font-semibold text-rose-300 uppercase">วัน${weekdayTh}</div>
                    <div class="text-3xl font-light leading-none">${dayNum}</div>
                    <button type="button" data-action="install-demo" class="text-[10px] text-left text-blue-200 hover:text-white font-medium mt-1">📲 ดูวิธีลงแอป ➔</button>
                </div>
            </div>

            <!-- iOS 4-Column App Grid -->
            <div class="grid grid-cols-4 gap-y-4 gap-x-2 px-1">
                <!-- แอปที่เราแชร์ลงเครื่อง (แตะเพื่อเปิดแบบ Standalone) -->
                <button type="button" data-action="launch-app" class="os-app-tile relative ${bounceClass}" title="แตะเพื่อเปิด ${escapeHtml(meta.name)} แบบเต็มจอ (Standalone PWA)">
                    ${renderAppIconMarkup(meta, 'w-[54px] h-[54px]', `${iconRadius} os-target-app-glow`)}
                    <span class="text-[11px] font-medium text-white truncate max-w-[70px] drop-shadow">${escapeHtml(meta.name)}</span>
                </button>
                ${iosSystemIcons.map((app) => `
                    <div class="flex flex-col items-center gap-1">
                        ${app.html}
                        <span class="text-[11px] font-normal text-white/95 truncate max-w-[66px] drop-shadow">${app.name}</span>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="space-y-3">
            <!-- iOS Search Pill -->
            <div class="flex justify-center">
                <button type="button" data-action="focus-url" class="px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] text-white/90 flex items-center gap-1.5 border border-white/10 hover:bg-white/30 transition-colors">
                    <svg width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                    <span>ค้นหา</span>
                </button>
            </div>

            <!-- iOS Frosted Glass Dock -->
            <div class="bg-white/20 backdrop-blur-2xl border border-white/15 rounded-[26px] px-3 py-2.5 flex items-center justify-around shadow-xl">
                <div class="w-[50px] h-[50px] ${iconRadius} bg-gradient-to-b from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-md">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z"/></svg>
                </div>
                <button type="button" data-action="switch-browser" class="w-[50px] h-[50px] ${iconRadius} bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform" title="เปิด Safari">
                    <svg width="32" height="32" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#0ea5e9"/><polygon points="15,9 13,13 9,15 11,11" fill="white"/></svg>
                </button>
                <div class="w-[50px] h-[50px] ${iconRadius} bg-gradient-to-b from-emerald-400 to-green-600 flex items-center justify-center text-white shadow-md">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4a2 2 0 00-2 2v16l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/></svg>
                </div>
                <button type="button" data-action="launch-app" class="hover:scale-105 transition-transform" title="แตะเพื่อเปิดแอป">${renderAppIconMarkup(meta, 'w-[50px] h-[50px]', iconRadius)}</button>
            </div>
        </div>
    `;

    bindAppIconFallbacks(homeEl);
};

/** เปิดหน้าจอจำลองขั้นตอนการกด "เพิ่มไปยังหน้าจอโฮม" (จำลองหน้า Share Sheet iPhone จริง 3 ขั้นตอน + Android Chrome) */
const openInstallWalkthrough = (vid, step = 1) => {
    const currentView = state.views[vid];
    if (!currentView) return;
    const overlay = document.getElementById(`install-overlay-${vid}`);
    if (!overlay) return;

    const config = state.allDevices[currentView.deviceKey];
    const os = getDeviceOs(config, currentView.w);
    if (os === 'desktop') return;

    const meta = resolveAppMeta(state.globalUrl);
    const isLight = state.osTheme === 'light';
    overlay.classList.remove('hidden');

    if (os === 'ios') {
        const sheetBg = isLight ? 'bg-[#f2f2f7]/95 text-slate-900 border-black/10' : 'bg-[#232325]/95 text-white border-white/15';
        const cardBg = isLight ? 'bg-white text-slate-900 divide-black/10' : 'bg-[#2c2c2e] text-white divide-white/10';
        const subText = isLight ? 'text-slate-500' : 'text-gray-300';
        const pillBg = isLight ? 'bg-black/10 text-slate-800' : 'bg-white/15 text-white';
        const circleBg = isLight ? 'bg-black/10 text-slate-700' : 'bg-white/15 text-white';

        if (step === 1) {
            overlay.innerHTML = `
                <div data-action="close-install" class="absolute inset-0 bg-black/45 backdrop-blur-[3px] flex flex-col justify-end">
                    <div data-action="noop" class="animate-sheet-up ${sheetBg} backdrop-blur-2xl rounded-t-[28px] border-t px-4 pt-3 pb-4 space-y-3.5 shadow-2xl">
                        <div class="flex items-start justify-between gap-2">
                            <div class="flex items-center gap-3 min-w-0">
                                ${renderAppIconMarkup(meta, 'w-12 h-12', 'rounded-xl')}
                                <div class="min-w-0 space-y-1">
                                    <div class="text-sm font-bold truncate">${escapeHtml(meta.name)}</div>
                                    <div class="text-[11px] ${subText} truncate">${escapeHtml(meta.domain)}</div>
                                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${pillBg} text-[11px] font-medium">ตัวเลือก ›</span>
                                </div>
                            </div>
                            <button type="button" data-action="close-install" class="w-8 h-8 rounded-full ${pillBg} hover:opacity-80 flex items-center justify-center text-sm shrink-0">✕</button>
                        </div>

                        <div class="grid grid-cols-4 gap-2 pt-1 text-center text-[10px]">
                            ${[
                                { label: 'ฝ่ายบริหาร', bg: 'bg-rose-400', init: 'ภ' },
                                { label: 'รอง ผอ.', bg: 'bg-sky-400', init: 'ส' },
                                { label: 'กลุ่มงานพัสดุ', bg: 'bg-emerald-400', init: 'พ' },
                                { label: 'ผู้ประสาน', bg: 'bg-amber-400', init: 'ป' }
                            ].map((c) => `
                                <div class="flex flex-col items-center gap-1">
                                    <div class="relative w-11 h-11 rounded-full ${c.bg} text-slate-900 font-bold flex items-center justify-center text-sm shadow">
                                        ${c.init}
                                        <span class="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#06c755] text-white text-[7px] font-extrabold flex items-center justify-center border border-white/80">L</span>
                                    </div>
                                    <span class="truncate max-w-[68px]">${c.label}</span>
                                </div>
                            `).join('')}
                        </div>

                        <div class="grid grid-cols-4 gap-2 text-center text-[10px] border-t ${isLight ? 'border-black/10' : 'border-white/10'} pt-3">
                            <div class="flex flex-col items-center gap-1"><div class="w-11 h-11 rounded-xl bg-gradient-to-b from-sky-400 to-blue-600 text-white flex items-center justify-center text-lg shadow">📡</div><span>AirDrop</span></div>
                            <div class="flex flex-col items-center gap-1"><div class="w-11 h-11 rounded-xl bg-gradient-to-b from-emerald-400 to-green-600 text-white flex items-center justify-center text-lg shadow">💬</div><span>ข้อความ</span></div>
                            <div class="flex flex-col items-center gap-1"><div class="w-11 h-11 rounded-xl bg-[#06c755] text-white flex items-center justify-center font-extrabold text-xs shadow">LINE</div><span>LINE</span></div>
                            <div class="flex flex-col items-center gap-1"><div class="w-11 h-11 rounded-xl bg-white overflow-hidden flex flex-col shadow"><div class="h-2.5 bg-amber-400 w-full"></div></div><span>โน้ต</span></div>
                        </div>

                        <div class="grid grid-cols-4 gap-2 text-center text-[10px] border-t ${isLight ? 'border-black/10' : 'border-white/10'} pt-3">
                            <div class="flex flex-col items-center gap-1 opacity-75"><div class="w-11 h-11 rounded-full ${circleBg} flex items-center justify-center text-base">❐</div><span>คัดลอก</span></div>
                            <div class="flex flex-col items-center gap-1 opacity-75"><div class="w-11 h-11 rounded-full ${circleBg} flex items-center justify-center text-base">🔖</div><span>ที่คั่นหน้า</span></div>
                            <div class="flex flex-col items-center gap-1 opacity-75"><div class="w-11 h-11 rounded-full ${circleBg} flex items-center justify-center text-base">👓</div><span>รายการอ่าน</span></div>
                            <button type="button" data-action="install-step-2" class="flex flex-col items-center gap-1 group">
                                <div class="w-11 h-11 rounded-full bg-blue-500/25 ring-2 ring-blue-500 text-blue-500 flex items-center justify-center text-base animate-pulse group-hover:bg-blue-500 group-hover:text-white">⌄</div>
                                <span class="text-blue-500 font-semibold">ดูเพิ่มเติม</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        } else if (step === 2) {
            overlay.innerHTML = `
                <div data-action="close-install" class="absolute inset-0 bg-black/50 backdrop-blur-[3px] flex flex-col justify-end">
                    <div data-action="noop" class="animate-sheet-up ${sheetBg} backdrop-blur-2xl rounded-t-[28px] border-t px-4 pt-3 pb-4 space-y-2.5 shadow-2xl max-h-[92%] overflow-y-auto">
                        <div class="flex items-start justify-between gap-2 pb-1">
                            <div class="flex items-center gap-3 min-w-0">
                                ${renderAppIconMarkup(meta, 'w-11 h-11', 'rounded-xl')}
                                <div class="min-w-0">
                                    <div class="text-sm font-bold truncate">${escapeHtml(meta.name)}</div>
                                    <div class="text-[11px] ${subText} truncate">${escapeHtml(meta.domain)}</div>
                                </div>
                            </div>
                            <button type="button" data-action="close-install" class="w-8 h-8 rounded-full ${pillBg} hover:opacity-80 flex items-center justify-center text-sm shrink-0">✕</button>
                        </div>

                        <div class="grid grid-cols-4 gap-2 text-center text-[10px] ${subText} pb-1">
                            <div>คัดลอก</div><div>ที่คั่นหน้า</div><div>รายการอ่าน</div>
                            <button type="button" data-action="install-demo" class="hover:opacity-80">ดูน้อยลง ⌃</button>
                        </div>

                        <div class="${cardBg} rounded-2xl divide-y overflow-hidden text-[12px] shadow-sm">
                            <div class="px-3.5 py-2.5 flex items-center gap-3 opacity-80"><span>📖</span><span>เพิ่มที่คั่นหน้าไปยัง...</span></div>
                            <div class="px-3.5 py-2.5 flex items-center gap-3 opacity-80"><span>☆</span><span>เพิ่มไปยังรายการโปรด</span></div>
                            <div class="px-3.5 py-2.5 flex items-center gap-3 opacity-80"><span>📝</span><span>เพิ่มไปยังโน้ตด่วน</span></div>
                            <div class="px-3.5 py-2.5 flex items-center gap-3 opacity-80"><span>🔍</span><span>ค้นหาในหน้า</span></div>
                            <button type="button" data-action="install-step-3" class="w-full px-3.5 py-3 flex items-center justify-between bg-blue-500/20 hover:bg-blue-500/30 font-semibold transition-colors">
                                <span class="flex items-center gap-3">
                                    <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>
                                    <span>เพิ่มไปยังหน้าจอโฮม</span>
                                </span>
                                <span class="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] animate-pulse">แตะตรงนี้</span>
                            </button>
                        </div>

                        <div class="${cardBg} rounded-2xl divide-y overflow-hidden text-[12px] opacity-90 shadow-sm">
                            <div class="px-3.5 py-2.5 flex items-center gap-3"><span>Ⓐ</span><span>ทำเครื่องหมาย</span></div>
                            <div class="px-3.5 py-2.5 flex items-center gap-3"><span>🖨️</span><span>พิมพ์</span></div>
                            <div class="px-3.5 py-2.5 flex items-center gap-3"><span>◉</span><span>เปิดใน Chrome</span></div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            overlay.innerHTML = `
                <div data-action="close-install" class="absolute inset-0 bg-black/55 backdrop-blur-[3px] flex flex-col justify-end">
                    <div data-action="noop" class="animate-sheet-up ${sheetBg} rounded-t-[28px] border-t p-4 space-y-4 shadow-2xl">
                        <div class="flex items-center justify-between">
                            <button type="button" data-action="close-install" class="px-3 py-1 rounded-full ${pillBg} text-xs hover:opacity-80">ยกเลิก</button>
                            <span class="text-xs font-semibold">เพิ่มไปยังหน้าจอโฮม</span>
                            <button type="button" data-action="install-confirm" class="px-3.5 py-1 rounded-full bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white shadow animate-pulse">เพิ่ม</button>
                        </div>

                        <div class="${cardBg} rounded-2xl p-3.5 flex items-center gap-3 shadow-sm">
                            ${renderAppIconMarkup(meta, 'w-14 h-14', 'rounded-2xl')}
                            <div class="flex-1 min-w-0 space-y-1">
                                <div class="text-sm font-semibold truncate">${escapeHtml(meta.name)}</div>
                                <div class="text-[11px] ${subText} truncate font-mono">https://${escapeHtml(meta.domain)}</div>
                            </div>
                        </div>

                        <p class="text-[11px] ${subText} leading-relaxed text-center pb-2">
                            เมื่อกดปุ่ม <b>"เพิ่ม"</b> ระบบจะสร้างไอคอนแอปบนหน้าจอโฮมของ iPhone และเปิดใช้งานได้แบบเต็มจอไม่มีแถบ Safari
                        </p>
                    </div>
                </div>
            `;
        }
    } else {
        const menuSurface = isLight ? 'bg-white text-slate-900 border-black/10' : 'bg-[#282a2e] text-[#e3e3e3] border-white/10';
        const menuIcon = isLight ? 'text-slate-600 border-black/10' : 'text-[#c4c7c5] border-white/10';
        const hlRow = isLight ? 'bg-blue-50 hover:bg-blue-100 text-blue-700' : 'bg-[#a8c7fa]/15 hover:bg-[#a8c7fa]/25 text-[#a8c7fa]';
        const hlBadge = isLight ? 'bg-blue-600 text-white' : 'bg-[#a8c7fa] text-[#062e6f]';
        const dialogCard = isLight ? 'bg-[#eceef5] text-slate-900 border-black/10' : 'bg-[#282a2e] text-[#e3e3e3] border-white/10';
        const innerCard = isLight ? 'bg-white border-black/5' : 'bg-[#1e2024] border-white/5';

        if (step === 1) {
            overlay.innerHTML = `
                <div data-action="close-install" class="absolute inset-0 bg-black/35 flex flex-col items-end justify-start p-2">
                    <div data-action="noop" class="animate-sheet-up w-[258px] ${menuSurface} rounded-2xl border shadow-2xl overflow-hidden text-[13px]">
                        <div class="grid grid-cols-5 items-center py-2.5 px-2 border-b ${menuIcon}">
                            <span class="flex justify-center opacity-40"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M13 5l7 7-7 7"/></svg></span>
                            <span class="flex justify-center"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
                            <span class="flex justify-center"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg></span>
                            <span class="flex justify-center"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></span>
                            <button type="button" data-action="reload-view" class="flex justify-center" title="รีเฟรชหน้าเว็บ"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M21 12a9 9 0 11-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
                        </div>

                        <div class="py-1.5 max-h-[430px] overflow-y-auto">
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>
                                <span>แท็บใหม่</span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="8" cy="16" r="3"/><circle cx="16" cy="16" r="3"/><path d="M3 11h18M5 11l2-5h10l2 5"/></svg>
                                <span>แท็บไม่ระบุตัวตนใหม่</span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                                <span>ประวัติการเข้าชม</span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.5 5.8 21 7 14 2 9.3 9 8.5 12 2"/></svg>
                                <span>บุ๊กมาร์ก</span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>
                                <span>แชร์...</span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
                                <span>ค้นหาในหน้าเว็บ</span>
                            </div>
                            <button type="button" data-action="install-step-2" class="w-full px-4 py-2.5 flex items-center justify-between ${hlRow} font-medium transition-colors border-y ${isLight ? 'border-black/5' : 'border-white/5'}">
                                <span class="flex items-center gap-3.5">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 8v6m0 0l-2.5-2.5M12 14l2.5-2.5"/></svg>
                                    <span>เพิ่มลงในหน้าจอหลัก</span>
                                </span>
                                <span class="px-2 py-0.5 rounded-full ${hlBadge} text-[10px] font-bold animate-pulse">แตะ</span>
                            </button>
                            <div class="px-4 py-2.5 flex items-center justify-between opacity-80">
                                <span class="flex items-center gap-3.5">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                                    <span>เว็บไซต์เดสก์ท็อป</span>
                                </span>
                                <span class="w-4 h-4 rounded-[3px] border border-gray-400"></span>
                            </div>
                            <div class="px-4 py-2.5 flex items-center gap-3.5 opacity-80">
                                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
                                <span>การตั้งค่า</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            overlay.innerHTML = `
                <div data-action="close-install" class="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-5">
                    <div data-action="noop" class="animate-app-in ${dialogCard} rounded-[28px] border p-5 space-y-4 shadow-2xl w-full max-w-[300px]">
                        <div class="text-lg font-medium">ติดตั้งแอป</div>
                        <div class="flex items-center gap-3.5 ${innerCard} rounded-2xl p-3 border">
                            ${renderAppIconMarkup(meta, 'w-12 h-12', 'rounded-xl')}
                            <div class="min-w-0">
                                <div class="text-sm font-semibold truncate">${escapeHtml(meta.name)}</div>
                                <div class="text-[11px] opacity-70 truncate font-mono">${escapeHtml(meta.domain)}</div>
                            </div>
                        </div>
                        <p class="text-[12px] opacity-80 leading-relaxed">
                            จะเพิ่มไอคอนแอปลงในหน้าจอหลักของ Android และเปิดใช้งานแบบเต็มหน้าจอเหมือนแอปในเครื่อง
                        </p>
                        <div class="flex justify-end gap-2 pt-1">
                            <button type="button" data-action="close-install" class="px-4 py-2 rounded-full text-xs font-medium ${isLight ? 'text-blue-600 hover:bg-blue-50' : 'text-[#a8c7fa] hover:bg-[#a8c7fa]/10'} transition-colors">ยกเลิก</button>
                            <button type="button" data-action="install-confirm" class="px-5 py-2 rounded-full ${hlBadge} text-xs font-semibold shadow-md animate-pulse transition-colors">ติดตั้ง</button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    bindAppIconFallbacks(overlay);
};

/** ปิดหน้าต่างสาธิตติดตั้งในเครื่องจำลอง */
const closeInstallWalkthrough = (vid) => {
    const overlay = document.getElementById(`install-overlay-${vid}`);
    if (overlay) {
        overlay.classList.add('hidden');
        overlay.innerHTML = '';
    }
};

/** จบขั้นตอนติดตั้ง: แสดงสถานะสำเร็จแล้วพากลับไปยังหน้าจอโฮมพร้อมไอคอนใหม่ */
const completeInstallWalkthrough = (vid) => {
    const overlay = document.getElementById(`install-overlay-${vid}`);
    const currentView = state.views[vid];
    if (!overlay || !currentView) return;

    const meta = resolveAppMeta(state.globalUrl);
    overlay.innerHTML = `
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div class="bg-[#1a202c] border border-emerald-500/40 rounded-2xl p-5 text-center space-y-3 max-w-[260px] shadow-2xl">
                ${renderAppIconMarkup(meta, 'w-14 h-14 mx-auto', 'rounded-2xl')}
                <div class="text-sm font-bold text-white">เพิ่มลงหน้าจอหลักเรียบร้อย!</div>
                <div class="text-[11px] text-emerald-300">กำลังวางไอคอนบนหน้าจอโฮม...</div>
            </div>
        </div>
    `;
    bindAppIconFallbacks(overlay);

    setTimeout(() => {
        closeInstallWalkthrough(vid);
        setViewScreenMode(vid, 'home', true);
    }, 650);
};

/** เปิดแอปจากหน้าจอโฮม พร้อมหน้า Splash Screen เหมือนแอปจริง */
const launchAppFromHome = (vid) => {
    const currentView = state.views[vid];
    if (!currentView) return;
    const splash = document.getElementById(`splash-${vid}`);
    const meta = resolveAppMeta(state.globalUrl);

    if (splash) {
        const isLight = state.osTheme === 'light';
        splash.className = `absolute inset-0 z-40 ${isLight ? 'bg-[#f8fafc] text-slate-900' : 'bg-[#0b0f19] text-white'} flex items-center justify-center`;
        splash.innerHTML = `
            <div class="flex flex-col items-center justify-center gap-3 text-center p-6">
                ${renderAppIconMarkup(meta, 'w-16 h-16 animate-app-in', 'rounded-2xl')}
                <div class="text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'} tracking-tight">${escapeHtml(meta.name)}</div>
                <div class="loader mt-1" style="${isLight ? 'border-color:rgba(15,23,42,0.12);border-top-color:#2563eb;' : ''}"></div>
            </div>
        `;
        bindAppIconFallbacks(splash);
    }

    setTimeout(() => {
        setViewScreenMode(vid, 'app');
        if (splash) {
            splash.classList.add('hidden');
            splash.innerHTML = '';
        }
    }, 420);
};

/** วาดเส้นขอบปลอดภัย (Safe Area Inspector) */
const renderSafeAreaOverlay = (vid, os) => {
    const safeEl = document.getElementById(`safearea-${vid}`);
    if (!safeEl) return;
    if (!state.showSafeArea || os === 'desktop') {
        safeEl.classList.add('hidden');
        safeEl.innerHTML = '';
        return;
    }
    safeEl.classList.remove('hidden');
    safeEl.innerHTML = `
        <div class="absolute top-0 inset-x-0 h-5 border-b border-dashed border-cyan-400/80 bg-cyan-500/10 flex items-center justify-center">
            <span class="text-[9px] font-mono font-semibold text-cyan-200 bg-black/60 px-1.5 rounded">Safe Area Top</span>
        </div>
        <div class="absolute bottom-0 inset-x-0 h-5 border-t border-dashed border-amber-400/80 bg-amber-500/10 flex items-center justify-center">
            <span class="text-[9px] font-mono font-semibold text-amber-200 bg-black/60 px-1.5 rounded">Safe Area Bottom</span>
        </div>
    `;
};

/** ตรวจจับเว็บที่ขึ้นชื่อว่าบล็อกการฝัง iframe เพื่อแสดงปุ่มช่วยเหลืออัตโนมัติ */
const updateBlockedBanner = (vid) => {
    const bannerEl = document.getElementById(`blocked-banner-${vid}`);
    if (!bannerEl) return;
    let blockedHost = null;
    try {
        const u = new URL(state.globalUrl.startsWith('http') ? state.globalUrl : `https://${state.globalUrl}`);
        const host = u.hostname.toLowerCase();
        if (KNOWN_BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
            blockedHost = host;
        }
    } catch (err) {}

    if (!blockedHost) {
        bannerEl.classList.add('hidden');
        bannerEl.innerHTML = '';
        return;
    }

    bannerEl.classList.remove('hidden');
    bannerEl.innerHTML = `
        <div class="bg-amber-950/95 border-b border-amber-500/50 px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-amber-100">
            <span class="truncate">⚠️ <b>${escapeHtml(blockedHost)}</b> ป้องกันการฝังใน iframe</span>
            <div class="flex items-center gap-1.5 shrink-0">
                <a href="${escapeHtml(state.globalUrl)}" target="_blank" rel="noopener noreferrer" class="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold hover:bg-amber-400">เปิดแท็บใหม่ ↗</a>
                <button type="button" data-action="dismiss-blocked" class="text-amber-300 hover:text-white px-1">✕</button>
            </div>
        </div>
    `;
};

/** ยกเลิกตัวจับเวลา Auto-Play ของ View */
const clearAutoPlayTimers = (vid) => {
    const list = state.autoPlayTimers[vid];
    if (Array.isArray(list)) {
        list.forEach((id) => clearTimeout(id));
    }
    state.autoPlayTimers[vid] = [];
    const banner = document.getElementById(`autoplay-banner-${vid}`);
    if (banner) {
        banner.classList.add('hidden');
        banner.innerHTML = '';
    }
};

/** เล่นสาธิตขั้นตอนการแชร์/ติดตั้งเว็บแอปลงเครื่องอัตโนมัติ (1-Click Auto Walkthrough) */
const runAutoPlayInstallDemo = (vid) => {
    const currentView = state.views[vid];
    if (!currentView) return;
    const config = state.allDevices[currentView.deviceKey];
    const os = getDeviceOs(config, currentView.w);
    if (os === 'desktop') return;

    clearAutoPlayTimers(vid);
    const banner = document.getElementById(`autoplay-banner-${vid}`);
    const showStepCaption = (stepText) => {
        if (!banner) return;
        banner.classList.remove('hidden');
        banner.innerHTML = `
            <div class="bg-blue-600/95 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[11px] font-semibold shadow-xl flex items-center gap-2 border border-white/25">
                <span class="animate-tap-cue">👆</span>
                <span>${escapeHtml(stepText)}</span>
            </div>
        `;
    };

    const timers = [];
    const scheduleStep = (delayMs, fn) => {
        const id = setTimeout(fn, delayMs);
        timers.push(id);
    };

    if (os === 'ios') {
        setViewScreenMode(vid, 'browser');
        showStepCaption('1. เปิดเว็บใน Safari แล้วแตะปุ่มแชร์ (⎙)');
        scheduleStep(1200, () => {
            openInstallWalkthrough(vid, 1);
            showStepCaption('2. แตะ "ดูเพิ่มเติม" ในแถบ Share Sheet');
        });
        scheduleStep(2700, () => {
            openInstallWalkthrough(vid, 2);
            showStepCaption('3. เลือกรายการ "เพิ่มไปยังหน้าจอโฮม"');
        });
        scheduleStep(4300, () => {
            openInstallWalkthrough(vid, 3);
            showStepCaption('4. กด "เพิ่ม" เพื่อวางไอคอนลง iPhone');
        });
        scheduleStep(5700, () => {
            completeInstallWalkthrough(vid);
            showStepCaption('5. ได้ไอคอนบนหน้าจอโฮมแล้ว! กำลังเปิดแอป...');
        });
        scheduleStep(7500, () => {
            launchAppFromHome(vid);
            showStepCaption('6. เปิดเต็มจอเหมือนแอปจริง! (Standalone PWA)');
        });
        scheduleStep(9500, () => {
            clearAutoPlayTimers(vid);
        });
    } else {
        setViewScreenMode(vid, 'browser');
        showStepCaption('1. เปิดเว็บใน Chrome แล้วแตะเมนู 3 จุด (⋮)');
        scheduleStep(1200, () => {
            openInstallWalkthrough(vid, 1);
            showStepCaption('2. แตะ "เพิ่มลงในหน้าจอหลัก"');
        });
        scheduleStep(2800, () => {
            openInstallWalkthrough(vid, 2);
            showStepCaption('3. กดปุ่ม "ติดตั้ง" ในกล่อง Chrome');
        });
        scheduleStep(4400, () => {
            completeInstallWalkthrough(vid);
            showStepCaption('4. วางไอคอนบนหน้าจอ Android แล้ว! กำลังเปิดแอป...');
        });
        scheduleStep(6200, () => {
            launchAppFromHome(vid);
            showStepCaption('5. เปิดเต็มจอ Standalone พร้อมใช้งาน!');
        });
        scheduleStep(8200, () => {
            clearAutoPlayTimers(vid);
        });
    }

    state.autoPlayTimers[vid] = timers;
};

/** เล่นสาธิตอัตโนมัติพร้อมกันทุกเครื่องมือถือที่เปิดอยู่ */
const runAllAutoPlayDemos = () => {
    Object.keys(state.views).forEach((vid) => {
        const v = state.views[vid];
        const conf = state.allDevices[v.deviceKey];
        if (getDeviceOs(conf, v.w) !== 'desktop') {
            runAutoPlayInstallDemo(vid);
        }
    });
};

/** อัปเดต UI ของ Shell มือถือทั้งหมดภายใน View (Status bar, Browser bar, Home screen, Bottom nav, ปุ่มสลับโหมด, Safe Area) */
const syncShellUI = (vid, justInstalled = false) => {
    const currentView = state.views[vid];
    if (!currentView) return;

    const config = state.allDevices[currentView.deviceKey] || {
        name: 'Custom Device',
        w: currentView.w || 393,
        h: currentView.h || 852,
        notch: false,
        cameraType: 'none',
        type: currentView.w >= 960 ? 'desktop' : 'mobile'
    };

    const w = currentView.w || config.w;
    const os = getDeviceOs(config, w);
    const isDesktop = os === 'desktop';
    const meta = resolveAppMeta(state.globalUrl);

    const statusBarEl = document.getElementById(`statusbar-${vid}`);
    const modeControlsEl = document.getElementById(`mode-controls-${vid}`);
    const btnInstallDemo = document.getElementById(`btn-install-demo-${vid}`);
    const btnAutoPlay = document.getElementById(`btn-autoplay-${vid}`);
    const btnColor = document.getElementById(`btn-color-${vid}`);

    if (statusBarEl) {
        if (isDesktop) {
            statusBarEl.classList.add('hidden');
            statusBarEl.innerHTML = '';
        } else {
            statusBarEl.classList.remove('hidden');
            statusBarEl.innerHTML = renderStatusBarHtml(os, currentView.isLandscape || w > 600);
        }
    }

    if (modeControlsEl && btnInstallDemo) {
        modeControlsEl.classList.toggle('hidden', isDesktop);
        btnInstallDemo.classList.toggle('hidden', isDesktop);
        if (btnAutoPlay) btnAutoPlay.classList.toggle('hidden', isDesktop);
        if (btnColor) btnColor.classList.toggle('hidden', isDesktop);

        if (!isDesktop) {
            ['home', 'app', 'browser'].forEach((m) => {
                const btn = document.getElementById(`btn-mode-${m}-${vid}`);
                if (!btn) return;
                const active = currentView.screenMode === m;
                btn.className = active
                    ? 'px-1.5 py-1 rounded-md text-[11px] font-semibold bg-blue-600 text-white shadow-sm transition-colors'
                    : 'px-1.5 py-1 rounded-md text-[11px] font-medium text-gray-400 hover:text-white transition-colors';
            });
        }
    }

    renderBrowserBars(vid, os, meta);
    renderBottomNav(vid, os);
    renderHomeScreen(vid, os, meta, justInstalled);
    renderSafeAreaOverlay(vid, os);
    updateBlockedBanner(vid);
};

/** สลับโหมดหน้าจอของ View ('home' | 'app' | 'browser') */
const setViewScreenMode = (vid, mode = 'app', justInstalled = false) => {
    const currentView = state.views[vid];
    if (!currentView) return;
    currentView.screenMode = mode;
    closeInstallWalkthrough(vid);
    syncShellUI(vid, justInstalled);
    scheduleAutoSave();
};

/** อัปเดต Shell ของทุกหน้าจอที่เปิดอยู่ (เรียกเมื่อ URL, ธีม หรือแบรนด์เปลี่ยน) */
const updateAllShells = () => {
    Object.keys(state.views).forEach((vid) => syncShellUI(vid));
};

// ==============================================================================
// 5. ฟังก์ชันสร้างและอัปเดต UI (UI & Dropdown Generators)
// ==============================================================================

/**
 * สร้าง HTML สำหรับตัวเลือก <option> ใน Dropdown โดยจัดกลุ่มตามประเภทอุปกรณ์
 * @param {string} selectedKey - คีย์ของอุปกรณ์ที่เลือกอยู่ปัจจุบัน
 * @returns {string} HTML string ของตัวเลือกใน Dropdown
 */
const generateDropdownHTML = (selectedKey) => {
    const groups = {
        Phones: [],
        Tablets: [],
        Desktops: [],
        Custom: []
    };

    Object.entries(state.allDevices).forEach(([key, config]) => {
        const isSelected = key === selectedKey ? 'selected' : '';
        const optionHtml = `<option value="${key}" ${isSelected}>${config.name}</option>`;
        if (groups[config.group]) {
            groups[config.group].push(optionHtml);
        }
    });

    let html = '';
    if (groups.Phones.length) html += `<optgroup label="Phones">${groups.Phones.join('')}</optgroup>`;
    if (groups.Tablets.length) html += `<optgroup label="Tablets">${groups.Tablets.join('')}</optgroup>`;
    if (groups.Desktops.length) html += `<optgroup label="Desktops">${groups.Desktops.join('')}</optgroup>`;
    if (groups.Custom.length) html += `<optgroup label="Custom Devices">${groups.Custom.join('')}</optgroup>`;

    return html;
};

/**
 * อัปเดต Dropdown ในทุกหน้าจอที่เปิดอยู่ (เรียกใช้เมื่อมีการเพิ่ม Custom Device ใหม่)
 */
const updateAllDropdowns = () => {
    Object.keys(state.views).forEach((vid) => {
        const select = document.getElementById(`select-${vid}`);
        if (select) {
            const currentVal = select.value;
            select.innerHTML = generateDropdownHTML(currentVal);
        }
    });
};

// ==============================================================================
// 6. ฟังก์ชันควบคุมการทำงานและดีไซน์ของหน้าจอจำลอง (Device View Operations)
// ==============================================================================

/** ตัวนับลำดับชั้นการแสดงผลของหน้าต่าง (Z-Index Manager) */
let zIndexCounter = 10;

/**
 * ดึงหน้าต่างที่คลิกขึ้นมาอยู่ด้านบนสุด
 * @param {string} vid - ID ของหน้าต่างจำลอง
 */
const bringToFront = (vid) => {
    const wrapper = document.getElementById(vid);
    if (wrapper) {
        zIndexCounter += 1;
        wrapper.style.zIndex = zIndexCounter;
    }
};

/**
 * อัปเดตตำแหน่งและรูปแบบของติ่งหน้าจอ / รูกล้องหน้า (Dynamic Island vs Android Punch-Hole)
 */
const updateCameraCutout = (vid, config, isDesktop, w, isLandscape) => {
    const notch = document.getElementById(`notch-${vid}`);
    if (!notch) return;

    const shouldShow = config && config.notch && !isDesktop && w <= 600;
    notch.classList.remove(
        'notch-portrait',
        'notch-landscape',
        'notch-punch-hole',
        'notch-punch-hole-landscape',
        'notch-hidden'
    );

    if (!shouldShow) {
        notch.classList.add('notch-hidden');
        return;
    }

    const os = getDeviceOs(config, w);
    const isPunchHole = config.cameraType === 'punch-hole' || os === 'android';
    if (isPunchHole) {
        notch.classList.add(isLandscape ? 'notch-punch-hole-landscape' : 'notch-punch-hole');
    } else {
        notch.classList.add(isLandscape ? 'notch-landscape' : 'notch-portrait');
    }
};

/**
 * ปรับขนาด สไตล์กรอบ (Mobile/Desktop) ติ่งหน้าจอ (Notch) และปุ่มหมุนตามสถานะของอุปกรณ์
 * @param {string} vid - ID ของหน้าต่างจำลอง (เช่น 'view_0')
 */
const applyDeviceStyles = (vid) => {
    const currentView = state.views[vid];
    if (!currentView) return;

    const config = state.allDevices[currentView.deviceKey] || {
        name: 'Custom Device',
        w: currentView.w || 393,
        h: currentView.h || 852,
        notch: false,
        cameraType: 'none',
        type: (currentView.w >= 960 ? 'desktop' : 'mobile')
    };

    const frame = document.getElementById(`frame-${vid}`);
    const dimension = document.getElementById(`dim-${vid}`);
    const btnRot = document.getElementById(`btn-rot-${vid}`);

    if (!frame || !dimension || !btnRot) return;

    let w, h;
    if (currentView.isCustomSize && currentView.w && currentView.h) {
        w = currentView.w;
        h = currentView.h;
    } else {
        w = currentView.isLandscape ? config.h : config.w;
        h = currentView.isLandscape ? config.w : config.h;
    }

    currentView.w = w;
    currentView.h = h;

    // กำหนดขนาดและแสดงข้อความบอกขนาดพิกเซล
    frame.style.width = `${w}px`;
    frame.style.height = `${h}px`;
    dimension.textContent = `${w} × ${h}`;

    // กำหนดรูปแบบกรอบ (Mobile/Tablet หรือ Desktop) + สีตัวเครื่องไทเทเนียม
    const isDesktop = config.type === 'desktop' || w >= 960;
    frame.classList.toggle('device-desktop', isDesktop);
    frame.classList.toggle('device-mobile', !isDesktop);

    BODY_COLORS.forEach((c) => frame.classList.remove(`device-color-${c.key}`));
    if (!isDesktop) {
        frame.classList.add(`device-color-${currentView.bodyColor || 'black'}`);
    }

    // ควบคุมการแสดงผล Dynamic Island / Android Punch-Hole
    updateCameraCutout(vid, config, isDesktop, w, currentView.isLandscape);

    // ปรับสีปุ่มหมุนจอเพื่อแสดงสถานะว่ากำลังหมุนอยู่หรือไม่
    btnRot.classList.toggle('text-blue-400', currentView.isLandscape);
    btnRot.classList.toggle('bg-blue-900/30', currentView.isLandscape);
    btnRot.classList.toggle('text-gray-400', !currentView.isLandscape);
    btnRot.classList.toggle('hover:bg-gray-700', !currentView.isLandscape);

    // อัปเดต OS Shell (Status bar / Browser bar / Home screen / Safe Area)
    syncShellUI(vid);
};

/**
 * ปรับระดับการซูม/สเกลของพื้นที่ Workspace
 * @param {number} level - ตัวเลขสเกล เช่น 0.75 สำหรับ 75%
 * @param {boolean} isManual - true หากเป็นการปรับมือเองจากผู้ใช้
 */
const setZoom = (level, isManual = false) => {
    if (isManual) {
        state.isAutoFit = false;
    }

    const clamped = Math.min(1.5, Math.max(0.35, Math.round(level * 100) / 100));
    state.zoom = clamped;

    const workspace = document.getElementById('workspace');
    if (workspace) {
        workspace.style.setProperty('--workspace-zoom', clamped);

        // ตรวจจับ Safari / WebKit (ทั้งบน iPad, iPhone และ macOS)
        const isWebKitSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) || 
                               /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                               (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

        if (isWebKitSafari) {
            // บน Safari: CSS zoom มีบั๊กที่บีบ Layout Viewport ของ iframe จนเกิดแถบขาวครึ่งจอ
            // จึงใช้ transform: scale() แทน zoom เสมอเพื่อให้ iframe แสดงผลเต็มหน้าจอ 100%
            workspace.style.zoom = '1';
            workspace.style.transformOrigin = '0 0';
            workspace.style.transform = `scale(${clamped})`;
        } else {
            workspace.style.zoom = clamped;
            workspace.style.transform = 'none';
        }
    }

    const selectZoom = document.getElementById('select-zoom');
    if (selectZoom) {
        if (state.isAutoFit) {
            selectZoom.value = 'fit';
        } else {
            const numericOptions = Array.from(selectZoom.options)
                .map((o) => parseFloat(o.value))
                .filter((v) => !isNaN(v));
            if (numericOptions.length > 0) {
                const closest = numericOptions.reduce((prev, curr) => 
                    Math.abs(curr - clamped) < Math.abs(prev - clamped) ? curr : prev
                );
                if (Math.abs(closest - clamped) < 0.06) {
                    selectZoom.value = closest.toString();
                }
            }
        }
    }
};

/**
 * คำนวณและปรับขนาดสเกลอัตโนมัติให้ทุกหน้าจอพอดีกับหน้าต่างเบราว์เซอร์ทั้งแนวกว้างและแนวดิ่ง (Smart Fit All)
 */
const fitToScreen = () => {
    state.isAutoFit = true;
    const workspace = document.getElementById('workspace');
    if (!workspace) return;

    const viewsList = Object.values(state.views);
    if (viewsList.length === 0) return;

    // คำนวณพื้นที่จริงของเบราว์เซอร์
    const availWidth = window.innerWidth - 60;
    const availHeight = window.innerHeight - 150; // หักลบส่วนหัว header และ padding

    let minX = Infinity;
    let maxX = 0;
    let minY = Infinity;
    let maxY = 0;

    viewsList.forEach((v) => {
        const x = v.x || 40;
        const y = v.y || 30;
        const w = (v.w || 393) + 28;
        const h = (v.h || 852) + 75;

        if (x < minX) minX = x;
        if (x + w > maxX) maxX = x + w;
        if (y < minY) minY = y;
        if (y + h > maxY) maxY = y + h;
    });

    const boundingWidth = Math.max(maxX - minX + 60, 400);
    const boundingHeight = Math.max(maxY - minY + 60, 400);

    const zoomW = availWidth / boundingWidth;
    const zoomH = availHeight / boundingHeight;

    const bestZoom = Math.min(zoomW, zoomH, 1.0);
    const clampedZoom = Math.max(0.35, Math.round(bestZoom * 100) / 100);

    setZoom(clampedZoom, false);

    const selectZoom = document.getElementById('select-zoom');
    if (selectZoom) selectZoom.value = 'fit';
};

/**
 * จัดเรียงหน้าต่างจำลองทุกเครื่องให้เรียงแถวกันอย่างเป็นระเบียบ
 */
const alignViewsInRow = () => {
    let currentX = 40;
    const currentY = 30;
    const gap = 40;

    Object.keys(state.views).forEach((vid) => {
        const viewWrapper = document.getElementById(vid);
        const v = state.views[vid];
        if (viewWrapper && v) {
            v.x = currentX;
            v.y = currentY;
            viewWrapper.style.left = `${currentX}px`;
            viewWrapper.style.top = `${currentY}px`;
            currentX += (v.w || 400) + gap;
        }
    });

    fitToScreen();
};

/**
 * สร้างหน้าต่างจำลองอุปกรณ์ใหม่ (Device View) รองรับการลากย้ายอิสระ และลากปรับขนาดที่มุม
 * @param {string} initialDeviceKey - คีย์ของอุปกรณ์เริ่มต้นที่ต้องการแสดงผล
 * @param {object|null} customOptions - ข้อมูลการปรับแต่ง (ถ้ามี เช่น นำเข้าจากลิงก์แชร์)
 */
const createView = (initialDeviceKey = 'iphone-17', customOptions = null) => {
    const vid = `view_${state.viewCounter++}`;
    const devKey = (customOptions && customOptions.deviceKey) ? customOptions.deviceKey : initialDeviceKey;
    const config = state.allDevices[devKey] || { w: 393, h: 852 };
    const initW = (customOptions && customOptions.w) ? customOptions.w : config.w;
    const initH = (customOptions && customOptions.h) ? customOptions.h : config.h;

    // คำนวณตำแหน่งเริ่มต้นแบบเรียงต่อท้ายในแนวนอน
    let spawnX = (customOptions && customOptions.x !== undefined) ? customOptions.x : 40;
    const spawnY = (customOptions && customOptions.y !== undefined) ? customOptions.y : 30;
    if (!customOptions) {
        const existingViews = Object.values(state.views);
        if (existingViews.length > 0) {
            let rightmost = 40;
            existingViews.forEach((ev) => {
                if (ev.x !== undefined && ev.w !== undefined) {
                    const r = ev.x + ev.w + 40;
                    if (r > rightmost) rightmost = r;
                }
            });
            spawnX = rightmost;
        }
    }

    state.views[vid] = { 
        deviceKey: devKey, 
        isLandscape: customOptions ? !!customOptions.isLandscape : false,
        screenMode: (customOptions && customOptions.screenMode) ? customOptions.screenMode : 'app',
        bodyColor: (customOptions && customOptions.bodyColor) ? customOptions.bodyColor : 'black',
        w: initW,
        h: initH,
        x: spawnX,
        y: spawnY,
        isLocked: customOptions ? customOptions.isLocked !== false : true, // ล็อคขนาดและสัดส่วนของโทรศัพท์ที่เลือกไว้เป็นค่าเริ่มต้น
        isCustomSize: customOptions ? !!customOptions.isCustomSize : false
    };

    const workspace = document.getElementById('workspace');
    const viewWrapper = document.createElement('div');
    viewWrapper.id = vid;
    viewWrapper.className = 'device-view animate-[popIn_0.3s_ease-out_forwards]';
    viewWrapper.style.left = `${spawnX}px`;
    viewWrapper.style.top = `${spawnY}px`;
    viewWrapper.style.zIndex = ++zIndexCounter;

    // โครงสร้างส่วนหัวของหน้าต่าง (ปุ่มจับลาก, Dropdown, สลับโหมด โฮม/แอป/เว็บ, สาธิต, สีเครื่อง, ล็อค, รีเซ็ต, หมุน, ปิด)
    const headerHtml = `
        <div class="view-header flex flex-wrap items-center gap-1 bg-[#161a22] p-1.5 rounded-xl border border-gray-700 shadow-lg hover:border-gray-500 transition-colors">
            <div class="text-gray-500 hover:text-gray-300 px-1 cursor-grab" title="คลิกค้างแล้วลากเพื่อย้ายตำแหน่งไปตรงไหนก็ได้ของกระดาน">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M104,40A16,16,0,1,1,88,24,16,16,0,0,1,104,40Zm48-16a16,16,0,1,0,16,16A16,16,0,0,0,152,24ZM88,112a16,16,0,1,0,16,16A16,16,0,0,0,88,112Zm64,0a16,16,0,1,0,16,16A16,16,0,0,0,152,112ZM88,200a16,16,0,1,0,16,16A16,16,0,0,0,88,200Zm64,0a16,16,0,1,0,16,16A16,16,0,0,0,152,200Z"></path>
                </svg>
            </div>
            <select id="select-${vid}" class="bg-transparent border-none outline-none text-gray-200 text-xs font-medium cursor-pointer py-1 pl-1 pr-2 appearance-none focus:ring-0 max-w-[130px] truncate">
                ${generateDropdownHTML(devKey)}
            </select>
            <!-- ปุ่มสลับโหมดหน้าจอมือถือ (โฮม / แอปลงเครื่อง / เบราว์เซอร์) -->
            <div id="mode-controls-${vid}" class="flex items-center bg-[#0b0f19] p-0.5 rounded-lg border border-gray-700/80">
                <button id="btn-mode-home-${vid}" type="button" class="px-1.5 py-1 rounded-md text-[11px] font-medium text-gray-400 hover:text-white transition-colors" title="หน้าจอโฮมมือถือพร้อมไอคอนแอป">🏠 โฮม</button>
                <button id="btn-mode-app-${vid}" type="button" class="px-1.5 py-1 rounded-md text-[11px] font-semibold bg-blue-600 text-white shadow-sm transition-colors" title="โหมดแอปติดตั้งลงเครื่อง (เต็มจอ ไม่มีแถบเว็บ)">📱 แอป</button>
                <button id="btn-mode-browser-${vid}" type="button" class="px-1.5 py-1 rounded-md text-[11px] font-medium text-gray-400 hover:text-white transition-colors" title="โหมดเปิดผ่าน Safari / Chrome">🌐 เว็บ</button>
            </div>
            <button id="btn-install-demo-${vid}" type="button" class="px-1.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-300 text-[11px] font-medium transition-colors" title="จำลองขั้นตอนกดแชร์เพิ่มลงหน้าจอโฮม">📲 ติดตั้ง</button>
            <button id="btn-autoplay-${vid}" type="button" class="px-1.5 py-1 rounded-lg bg-sky-600/20 hover:bg-sky-600/40 border border-sky-500/40 text-sky-300 text-[11px] font-medium transition-colors" title="เล่นสาธิตขั้นตอนการติดตั้งเว็บแอปอัตโนมัติ">▶ เดโม</button>
            <button id="btn-color-${vid}" type="button" class="px-1.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-200 text-[11px] transition-colors" title="สลับสีบอดี้ไทเทเนียม (Black / Natural / Desert / Silver)">🎨</button>
            <div class="w-px h-5 bg-gray-700 mx-0.5"></div>
            <!-- ปุ่มสลับล็อค/ปลดล็อคสัดส่วนตามรุ่นโทรศัพท์ -->
            <button id="btn-lock-${vid}" class="p-1.5 rounded-lg text-blue-400 hover:bg-gray-700 transition-colors" title="ล็อคขนาดตามสัดส่วนของโทรศัพท์ (คลิกเพื่อสลับ)">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z"></path>
                </svg>
            </button>
            <!-- ปุ่มรีเซ็ตขนาดกลับสู่ขนาดมาตรฐานของรุ่น 100% -->
            <button id="btn-reset-${vid}" class="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors" title="คืนค่าขนาดมาตรฐานของรุ่น (Reset Size)">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M224,128a96,96,0,0,1-96,96,8,8,0,0,1,0-16,80,80,0,1,0-56.57-23.43L96,160H40a8,8,0,0,1-8-8V96a8,8,0,0,1,16,0v36.69l22.63-22.63A96,96,0,0,1,224,128Z"></path>
                </svg>
            </button>
            <button id="btn-rot-${vid}" class="p-1.5 rounded-lg text-gray-400 hover:bg-gray-700 transition-colors" title="Rotate Screen (หมุนจอ)">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M140.24,67.76l-16-16a8,8,0,0,0-11.31,0l-16,16a8,8,0,0,0,11.31,11.31L120,67.31V128a8,8,0,0,0,16,0V67.31l11.76,11.76a8,8,0,0,0,11.31-11.31ZM240,128a112.13,112.13,0,0,1-112,112,8,8,0,0,1,0-16,96.11,96.11,0,0,0,96-96,8,8,0,0,1,16,0ZM24,128A112.13,112.13,0,0,1,136,16a8,8,0,0,1,0,16A96.11,96.11,0,0,0,40,128a8,8,0,0,1-16,0Z"></path>
                </svg>
            </button>
            <button id="btn-close-${vid}" class="p-1.5 rounded-lg text-red-400 hover:bg-red-900/40 hover:text-red-300 transition-colors" title="Close View (ปิดหน้าต่าง)">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path>
                </svg>
            </button>
        </div>
    `;

    // โครงสร้างตัวกรอบจำลอง, Mobile OS Shell, ม่านป้องกัน Pointer, iframe และ Handle ลากปรับขนาดที่มุม
    const frameHtml = `
        <div id="frame-${vid}" class="device-frame">
            <div id="notch-${vid}" class="notch notch-portrait"></div>
            <div id="os-shell-${vid}" class="os-shell">
                <div id="statusbar-${vid}" class="hidden"></div>
                <div id="android-browser-bar-${vid}" class="hidden shrink-0"></div>
                <div class="os-viewport">
                    <div id="blocked-banner-${vid}" class="hidden absolute top-0 inset-x-0 z-40"></div>
                    <div id="loader-${vid}" class="absolute inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm hidden">
                        <div class="loader"></div>
                    </div>
                    <div class="drag-shield"></div>
                    <iframe id="iframe-${vid}" class="device-iframe" src="${state.globalUrl}" sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-presentation"></iframe>
                    <div id="homescreen-${vid}" class="os-homescreen hidden"></div>
                    <div id="splash-${vid}" class="hidden"></div>
                    <div id="install-overlay-${vid}" class="absolute inset-0 z-50 hidden"></div>
                    <div id="safearea-${vid}" class="safearea-overlay hidden"></div>
                    <div id="autoplay-banner-${vid}" class="hidden absolute top-2 inset-x-0 z-[60] flex justify-center px-3 pointer-events-none"></div>
                </div>
                <div id="ios-browser-bar-${vid}" class="hidden shrink-0"></div>
                <div id="navbar-${vid}" class="hidden"></div>
            </div>
            <div id="handle-${vid}" class="resize-handle" title="คลิกค้างแล้วลากเพื่อปรับขนาด (ล็อคสัดส่วนตามรุ่น) / ดับเบิลคลิกเพื่อคืนค่าขนาดเดิม">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="16 20 20 20 20 16"></polyline>
                    <line x1="14" y1="14" x2="20" y2="20"></line>
                    <line x1="8" y1="20" x2="20" y2="8"></line>
                </svg>
            </div>
        </div>
        <div id="dim-${vid}" class="bg-black/60 px-4 py-1.5 rounded-full text-xs font-mono text-gray-400 border border-gray-800 tracking-widest mt-1"></div>
    `;

    viewWrapper.innerHTML = headerHtml + frameHtml;
    workspace.appendChild(viewWrapper);

    // ดึง Element ภายใน View เพื่อผูก Event
    const select = document.getElementById(`select-${vid}`);
    const btnLock = document.getElementById(`btn-lock-${vid}`);
    const btnReset = document.getElementById(`btn-reset-${vid}`);
    const btnRot = document.getElementById(`btn-rot-${vid}`);
    const btnClose = document.getElementById(`btn-close-${vid}`);
    const iframe = document.getElementById(`iframe-${vid}`);
    const loader = document.getElementById(`loader-${vid}`);
    const header = viewWrapper.querySelector('.view-header');
    const resizeHandle = document.getElementById(`handle-${vid}`);
    const frame = document.getElementById(`frame-${vid}`);

    // นำหน้าต่างที่คลิกขึ้นมาอยู่ด้านบนสุด
    viewWrapper.addEventListener('pointerdown', () => bringToFront(vid));

    // ฟังก์ชันอัปเดตไอคอนล็อคขนาด
    const updateLockBtnUI = () => {
        const v = state.views[vid];
        if (!v || !btnLock) return;
        if (v.isLocked) {
            btnLock.classList.add('text-blue-400');
            btnLock.classList.remove('text-gray-400');
            btnLock.title = 'ล็อคขนาดตามสัดส่วนโทรศัพท์ (คลิกเพื่อปลดล็อคอิสระ)';
            btnLock.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z"></path>
                </svg>
            `;
        } else {
            btnLock.classList.remove('text-blue-400');
            btnLock.classList.add('text-gray-400');
            btnLock.title = 'ปรับขนาดอิสระ (คลิกเพื่อล็อคสัดส่วนตามรุ่นโทรศัพท์)';
            btnLock.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 256 256">
                    <path d="M208,80H96V56a32,32,0,0,1,62.65-9.35,8,8,0,0,0,15.48-4A48,48,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM208,208H48V96H208V208Z"></path>
                </svg>
            `;
        }
    };

    // ฟังก์ชันคืนค่าขนาดสู่มาตรฐาน 100% ของรุ่น
    const resetToModelSize = () => {
        const v = state.views[vid];
        if (!v) return;
        v.isCustomSize = false;
        v.isLocked = true;
        applyDeviceStyles(vid);
        updateLockBtnUI();
        if (state.isAutoFit) fitToScreen();
    };

    btnLock.addEventListener('click', () => {
        state.views[vid].isLocked = !state.views[vid].isLocked;
        updateLockBtnUI();
    });

    btnReset.addEventListener('click', resetToModelSize);
    resizeHandle.addEventListener('dblclick', resetToModelSize);

    // 1. ระบบคลิกลากเพื่อย้ายตำแหน่งหน้าต่างไปตรงไหนก็ได้บนกระดาน (Drag & Move)
    header.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, select, input')) return;
        e.preventDefault();
        bringToFront(vid);

        const startX = e.clientX;
        const startY = e.clientY;
        const initialX = state.views[vid].x;
        const initialY = state.views[vid].y;

        document.body.classList.add('dragging-active');
        viewWrapper.classList.add('is-dragging');

        const onPointerMove = (moveEvent) => {
            const currentZoom = state.zoom || 1.0;
            const dx = (moveEvent.clientX - startX) / currentZoom;
            const dy = (moveEvent.clientY - startY) / currentZoom;

            const newX = Math.max(10, Math.round(initialX + dx));
            const newY = Math.max(10, Math.round(initialY + dy));

            state.views[vid].x = newX;
            state.views[vid].y = newY;
            viewWrapper.style.left = `${newX}px`;
            viewWrapper.style.top = `${newY}px`;
        };

        const onPointerUp = () => {
            document.body.classList.remove('dragging-active');
            viewWrapper.classList.remove('is-dragging');
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            scheduleAutoSave();
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
    });

    // 2. ระบบคลิกลากที่มุมขวาล่างเพื่อปรับขนาดหน้าจอ (ล็อคสัดส่วนตามรุ่นโทรศัพท์)
    resizeHandle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        bringToFront(vid);

        const startX = e.clientX;
        const startY = e.clientY;
        const v = state.views[vid];
        const initialW = v.w;
        const initialH = v.h;
        const conf = state.allDevices[v.deviceKey] || { w: initialW, h: initialH };
        const baseW = v.isLandscape ? conf.h : conf.w;
        const baseH = v.isLandscape ? conf.w : conf.h;
        const ratio = baseH / baseW;

        document.body.classList.add('dragging-active');
        viewWrapper.classList.add('is-resizing');

        const onPointerMove = (moveEvent) => {
            const currentZoom = state.zoom || 1.0;
            const dx = (moveEvent.clientX - startX) / currentZoom;
            const dy = (moveEvent.clientY - startY) / currentZoom;

            let newW, newH;

            // หากเปิดล็อคขนาดโทรศัพท์ (isLocked = true) ให้ล็อคตามอัตราส่วนของรุ่นเสมอ
            if (v.isLocked) {
                newW = Math.max(260, Math.round(initialW + dx));
                newH = Math.round(newW * ratio);
            } else {
                newW = Math.max(260, Math.round(initialW + dx));
                newH = Math.max(200, Math.round(initialH + dy));
            }

            v.w = newW;
            v.h = newH;
            v.isCustomSize = true;

            frame.style.width = `${newW}px`;
            frame.style.height = `${newH}px`;

            const scalePct = Math.round((newW / baseW) * 100);
            const dimText = v.isLocked 
                ? `${newW} × ${newH} (${scalePct}%) 🔒` 
                : `${newW} × ${newH}`;
            document.getElementById(`dim-${vid}`).textContent = dimText;

            // ปรับเปลี่ยนรูปแบบกรอบอัตโนมัติตามขนาด
            const isDesktop = conf.type === 'desktop' || newW >= 960;
            frame.classList.toggle('device-desktop', isDesktop);
            frame.classList.toggle('device-mobile', !isDesktop);
            updateCameraCutout(vid, conf, isDesktop, newW, v.isLandscape);
            syncShellUI(vid);
        };

        const onPointerUp = () => {
            document.body.classList.remove('dragging-active');
            viewWrapper.classList.remove('is-resizing');
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            scheduleAutoSave();
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
    });

    // เปลี่ยนอุปกรณ์จำลองเมื่อเลือก Dropdown ใหม่ (รีเซ็ตขนาดสู่รุ่นใหม่เสมอ)
    select.addEventListener('change', (e) => {
        clearAutoPlayTimers(vid);
        state.views[vid].deviceKey = e.target.value;
        state.views[vid].isCustomSize = false;
        state.views[vid].isLocked = true;
        applyDeviceStyles(vid);
        updateLockBtnUI();
        if (state.isAutoFit) fitToScreen();
        scheduleAutoSave();
    });

    // หมุนหน้าจอ (สลับแนวตั้ง / แนวนอน)
    btnRot.addEventListener('click', () => {
        state.views[vid].isLandscape = !state.views[vid].isLandscape;
        applyDeviceStyles(vid);
        if (state.isAutoFit) fitToScreen();
        scheduleAutoSave();
    });

    // ปิดหน้าต่างจำลอง
    btnClose.addEventListener('click', () => {
        clearAutoPlayTimers(vid);
        viewWrapper.remove();
        delete state.views[vid];
        if (state.isAutoFit) fitToScreen();
        scheduleAutoSave();
    });

    // ซ่อน Loader เมื่อโหลด iframe สำเร็จ
    iframe.addEventListener('load', () => {
        loader.classList.add('hidden');
    });

    // ผูกปุ่มสลับโหมดหน้าจอ (โฮม / แอป / เว็บ), สาธิตติดตั้ง, Auto-Play และสีตัวเครื่อง
    ['home', 'app', 'browser'].forEach((mode) => {
        const modeBtn = document.getElementById(`btn-mode-${mode}-${vid}`);
        if (modeBtn) {
            modeBtn.addEventListener('click', () => {
                clearAutoPlayTimers(vid);
                setViewScreenMode(vid, mode);
            });
        }
    });

    const btnInstallDemo = document.getElementById(`btn-install-demo-${vid}`);
    if (btnInstallDemo) {
        btnInstallDemo.addEventListener('click', () => {
            clearAutoPlayTimers(vid);
            openInstallWalkthrough(vid, 1);
        });
    }

    const btnAutoPlay = document.getElementById(`btn-autoplay-${vid}`);
    if (btnAutoPlay) {
        btnAutoPlay.addEventListener('click', () => runAutoPlayInstallDemo(vid));
    }

    const btnColor = document.getElementById(`btn-color-${vid}`);
    if (btnColor) {
        btnColor.addEventListener('click', () => {
            const v = state.views[vid];
            if (!v) return;
            const curIdx = BODY_COLORS.findIndex((c) => c.key === (v.bodyColor || 'black'));
            const nextColor = BODY_COLORS[(curIdx + 1) % BODY_COLORS.length];
            v.bodyColor = nextColor.key;
            btnColor.title = `สีตัวเครื่อง: ${nextColor.label} (คลิกเพื่อเปลี่ยน)`;
            applyDeviceStyles(vid);
            scheduleAutoSave();
        });
    }

    // จัดการคลิกปุ่มจำลองภายใน Mobile OS Shell (Home Screen, Browser Bar, Share Sheet)
    frame.addEventListener('click', (e) => {
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;
        if (action === 'noop') return;
        clearAutoPlayTimers(vid);
        if (action === 'launch-app') launchAppFromHome(vid);
        else if (action === 'go-home') setViewScreenMode(vid, 'home');
        else if (action === 'switch-app') setViewScreenMode(vid, 'app');
        else if (action === 'switch-browser') setViewScreenMode(vid, 'browser');
        else if (action === 'install-demo') openInstallWalkthrough(vid, 1);
        else if (action === 'install-step-2') openInstallWalkthrough(vid, 2);
        else if (action === 'install-step-3') openInstallWalkthrough(vid, 3);
        else if (action === 'install-confirm') completeInstallWalkthrough(vid);
        else if (action === 'close-install') closeInstallWalkthrough(vid);
        else if (action === 'dismiss-blocked') {
            const banner = document.getElementById(`blocked-banner-${vid}`);
            if (banner) banner.classList.add('hidden');
        } else if (action === 'focus-url') {
            const urlInput = document.getElementById('global-url-input');
            if (urlInput) {
                if (state.isPresentationMode) togglePresentationMode(false);
                urlInput.focus();
                urlInput.select();
            }
        } else if (action === 'reload-view') {
            loader.classList.remove('hidden');
            iframe.src = iframe.src;
        }
    });

    // ปรับแต่งสไตล์และคำนวณสเกลให้พอดีหน้าจอ
    applyDeviceStyles(vid);
    updateLockBtnUI();
    if (state.isAutoFit) {
        fitToScreen();
    }
    scheduleAutoSave();
};

/**
 * อัปเดตและซิงค์ URL ไปยังทุกหน้าจอที่กำลังเปิดอยู่พร้อมแสดง Loader
 */
const syncAllUrls = () => {
    const globalUrlInput = document.getElementById('global-url-input');
    const formatted = formatUrl(globalUrlInput.value);
    if (!formatted) return;

    state.globalUrl = formatted;
    globalUrlInput.value = formatted;

    Object.keys(state.views).forEach((vid) => {
        const iframe = document.getElementById(`iframe-${vid}`);
        const loader = document.getElementById(`loader-${vid}`);
        if (iframe && loader) {
            loader.classList.remove('hidden');
            iframe.src = formatted;
        }
    });

    updateAllShells();
    scheduleAutoSave();
};

/**
 * รีเฟรชหน้าเว็บของทุกหน้าจอจำลองพร้อมกัน โดยไม่ละเมิดนโยบาย Cross-Origin
 */
const refreshAllViews = () => {
    Object.keys(state.views).forEach((vid) => {
        const iframe = document.getElementById(`iframe-${vid}`);
        const loader = document.getElementById(`loader-${vid}`);
        if (iframe && loader) {
            loader.classList.remove('hidden');
            iframe.src = iframe.src;
        }
    });
};

// ==============================================================================
// 7. ฟังก์ชันจัดการ Custom Device Modal (Modal Operations)
// ==============================================================================

/**
 * เปิดหน้าต่าง Modal เพื่อเพิ่มอุปกรณ์ที่กำหนดเอง
 */
const openCustomDeviceModal = () => {
    const modal = document.getElementById('custom-device-modal');
    const modalError = document.getElementById('modal-error');
    const inputDevName = document.getElementById('input-dev-name');
    const inputDevW = document.getElementById('input-dev-w');
    const inputDevH = document.getElementById('input-dev-h');

    modalError.classList.add('hidden');
    inputDevName.value = '';
    inputDevW.value = '';
    inputDevH.value = '';
    modal.classList.add('active');
};

/**
 * ปิดหน้าต่าง Modal
 */
const closeCustomDeviceModal = () => {
    const modal = document.getElementById('custom-device-modal');
    modal.classList.remove('active');
};

/**
 * ตรวจสอบความถูกต้องและบันทึกข้อมูลอุปกรณ์ใหม่ลงในระบบและ LocalStorage
 */
const saveCustomDevice = () => {
    const inputDevName = document.getElementById('input-dev-name');
    const inputDevW = document.getElementById('input-dev-w');
    const inputDevH = document.getElementById('input-dev-h');
    const modalError = document.getElementById('modal-error');

    const name = inputDevName.value.trim();
    const w = parseInt(inputDevW.value, 10);
    const h = parseInt(inputDevH.value, 10);

    // ตรวจสอบความถูกต้องของข้อมูล (Validation)
    if (!name || isNaN(w) || isNaN(h) || w < 100 || h < 100) {
        modalError.classList.remove('hidden');
        return;
    }

    const id = `custom-${Date.now()}`;
    const type = (w >= 1000 || h >= 1000) ? 'desktop' : 'mobile';
    const lowerName = name.toLowerCase();
    const isAndroidName = /android|samsung|galaxy|pixel|xiaomi|oppo|vivo/.test(lowerName);
    const isIphoneName = lowerName.includes('iphone');
    const os = type === 'desktop' ? 'desktop' : (isAndroidName ? 'android' : 'ios');
    const hasNotch = type === 'mobile' && (isIphoneName || isAndroidName);
    const cameraType = !hasNotch ? 'none' : (os === 'android' ? 'punch-hole' : 'island');

    const newDevice = {
        name,
        w,
        h,
        notch: hasNotch,
        cameraType,
        os,
        type,
        group: 'Custom'
    };

    // บันทึกลงใน State และ LocalStorage
    state.customDevices[id] = newDevice;
    state.allDevices[id] = newDevice;
    saveCustomDevicesToStorage(state.customDevices);

    // อัปเดตรายการใน Dropdown ทั้งหมดและเปิดหน้าจออุปกรณ์ใหม่ทันที
    updateAllDropdowns();
    createView(id);
    closeCustomDeviceModal();
};

// ==============================================================================
// 7.5 ฟังก์ชันระบบแชร์หน้าจอจำลอง & ชุดหน้าจอโปรด (Workspace Sharing & Presets)
// ==============================================================================

/**
 * ดึงข้อมูลสถานะปัจจุบันของ Workspace ทั้งหมดเพื่อนำไปสร้างลิงก์แชร์หรือบันทึกอัตโนมัติ
 * @param {boolean} includeLargeIcon - แนบรูป Base64 ของ Custom Brand หรือไม่ (สำหรับ LocalStorage / Preset)
 * @returns {object} ข้อมูลสถานะของหน้าจอทั้งหมดและ URL ปัจจุบัน
 */
const exportWorkspaceState = (includeLargeIcon = false) => {
    const brandOut = {};
    if (state.customBrand.name) brandOut.name = state.customBrand.name;
    if (state.customBrand.themeColor && state.customBrand.themeColor !== '#2563eb') {
        brandOut.themeColor = state.customBrand.themeColor;
    }
    if (state.customBrand.iconDataUrl && (includeLargeIcon || state.customBrand.iconDataUrl.length <= 4500)) {
        brandOut.iconDataUrl = state.customBrand.iconDataUrl;
    }

    return {
        url: state.globalUrl,
        zoom: state.zoom,
        osTheme: state.osTheme,
        showSafeArea: state.showSafeArea,
        customBrand: Object.keys(brandOut).length ? brandOut : undefined,
        views: Object.entries(state.views).map(([vid, v]) => ({
            deviceKey: v.deviceKey,
            w: v.w,
            h: v.h,
            x: v.x,
            y: v.y,
            isLandscape: v.isLandscape,
            screenMode: v.screenMode || 'app',
            bodyColor: v.bodyColor || 'black',
            isLocked: v.isLocked,
            isCustomSize: v.isCustomSize
        }))
    };
};

/** อัปเดตปุ่ม Theme OS และปุ่ม Safe Area ให้ตรงกับ State ปัจจุบัน */
const syncToolbarToggles = () => {
    const themeIcon = document.getElementById('os-theme-icon');
    const themeLabel = document.getElementById('os-theme-label');
    if (themeIcon) themeIcon.textContent = state.osTheme === 'light' ? '☀️' : '🌙';
    if (themeLabel) themeLabel.textContent = state.osTheme === 'light' ? 'Light OS' : 'Dark OS';

    const btnSafe = document.getElementById('btn-toggle-safe-area');
    if (btnSafe) {
        btnSafe.className = state.showSafeArea
            ? 'bg-cyan-950/80 border border-cyan-400/60 text-cyan-200 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1'
            : 'bg-[#13161c] hover:bg-gray-800 border border-gray-700 text-gray-300 px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1';
    }
};

/** สลับธีมระบบมือถือ (Dark OS / Light OS) */
const toggleOsTheme = () => {
    state.osTheme = state.osTheme === 'dark' ? 'light' : 'dark';
    syncToolbarToggles();
    updateAllShells();
    scheduleAutoSave();
};

/** สลับการแสดงผลเส้น Safe Area บนหน้าจอมือถือ */
const toggleSafeArea = () => {
    state.showSafeArea = !state.showSafeArea;
    syncToolbarToggles();
    updateAllShells();
    scheduleAutoSave();
};

/** สลับโหมดพรีเซนต์คลีนๆ */
const togglePresentationMode = (forceState = null) => {
    const next = typeof forceState === 'boolean' ? forceState : !state.isPresentationMode;
    state.isPresentationMode = next;
    document.body.classList.toggle('presentation-mode', next);
    const presentBar = document.getElementById('presentation-bar');
    if (presentBar) presentBar.classList.toggle('hidden', !next);

    setTimeout(() => {
        if (state.isAutoFit) fitToScreen();
    }, 80);
};

/** นำข้อมูล Workspace State Object มาโหลดลงบนกระดานจริง (ใช้ร่วมกันทั้ง Link, Auto-Save และ Presets) */
const applyWorkspaceObject = (parsed) => {
    if (!parsed || !Array.isArray(parsed.views) || parsed.views.length === 0) return false;

    Object.keys(state.views).forEach((vid) => {
        clearAutoPlayTimers(vid);
        const el = document.getElementById(vid);
        if (el) el.remove();
        delete state.views[vid];
    });

    if (parsed.url) {
        state.globalUrl = parsed.url;
        const input = document.getElementById('global-url-input');
        if (input) input.value = parsed.url;
    }

    if (parsed.osTheme === 'light' || parsed.osTheme === 'dark') {
        state.osTheme = parsed.osTheme;
    }
    if (typeof parsed.showSafeArea === 'boolean') {
        state.showSafeArea = parsed.showSafeArea;
    }
    if (parsed.customBrand) {
        state.customBrand = {
            name: parsed.customBrand.name || '',
            iconDataUrl: parsed.customBrand.iconDataUrl || '',
            themeColor: parsed.customBrand.themeColor || '#2563eb'
        };
    }

    syncToolbarToggles();

    parsed.views.forEach((vConfig) => {
        createView(vConfig.deviceKey || 'iphone-17', vConfig);
    });

    if (parsed.zoom) {
        setZoom(parsed.zoom, false);
    } else {
        setTimeout(fitToScreen, 150);
    }
    return true;
};

/** รีเซ็ตหน้าจอทั้งหมดกลับสู่ค่าเริ่มต้น (iPhone 17 + Samsung Galaxy S24 + Desktop 1080p) */
const resetWorkspaceToDefault = () => {
    Object.keys(state.views).forEach((vid) => {
        clearAutoPlayTimers(vid);
        const el = document.getElementById(vid);
        if (el) el.remove();
        delete state.views[vid];
    });
    state.globalUrl = 'demo.html';
    const input = document.getElementById('global-url-input');
    if (input) input.value = 'demo.html';

    createView('iphone-17', { deviceKey: 'iphone-17', screenMode: 'browser', x: 40, y: 30, isLocked: true });
    createView('samsung-s24', { deviceKey: 'samsung-s24', screenMode: 'browser', x: 475, y: 30, isLocked: true });
    createView('desktop-1080p', { deviceKey: 'desktop-1080p', screenMode: 'app', x: 880, y: 30, isLocked: true });

    setTimeout(() => {
        fitToScreen();
        scheduleAutoSave();
    }, 150);
};

/**
 * จัดหน้าจอเปรียบเทียบโหมดเว็บแอปลงเครื่อง iPhone (iOS) และ Android คู่กันทันที
 */
const openPwaCompareLayout = () => {
    Object.keys(state.views).forEach((vid) => {
        clearAutoPlayTimers(vid);
        const el = document.getElementById(vid);
        if (el) el.remove();
        delete state.views[vid];
    });

    createView('iphone-17', { deviceKey: 'iphone-17', screenMode: 'browser', x: 40, y: 30, isLocked: true });
    createView('samsung-s24', { deviceKey: 'samsung-s24', screenMode: 'browser', x: 480, y: 30, isLocked: true });

    setTimeout(() => {
        fitToScreen();
        scheduleAutoSave();
    }, 120);
};

/** บีบอัดข้อมูลสถานะด้วย CompressionStream (deflate-raw -> base64url) เพื่อย่อลิงก์ให้สั้นลง */
const encodeCompactStateAsync = async (workspaceData) => {
    const jsonStr = JSON.stringify(workspaceData);
    if (typeof CompressionStream !== 'undefined') {
        try {
            const stream = new Blob([jsonStr]).stream().pipeThrough(new CompressionStream('deflate-raw'));
            const buf = await new Response(stream).arrayBuffer();
            const bytes = new Uint8Array(buf);
            let bin = '';
            for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
            const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            return { param: 's', value: b64url };
        } catch (err) {}
    }
    const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(jsonStr))));
    return { param: 'state', value: encoded };
};

/** ถอดรหัสลิงก์แบบย่อ (#s=) */
const decodeCompactStateAsync = async (rawCompact) => {
    try {
        const b64 = rawCompact.replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        const jsonStr = await new Response(stream).text();
        return applyWorkspaceObject(JSON.parse(jsonStr));
    } catch (err) {
        return false;
    }
};

/** สร้าง Base URL สำหรับแชร์ */
const getShareBaseUrl = (mode = state.shareMode || 'online') => {
    const isVercel = window.location.hostname.includes('vercel.app');
    if (mode === 'online') {
        return isVercel ? (window.location.origin + window.location.pathname) : 'https://devsim-tau.vercel.app/';
    }
    let host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || !host) {
        host = '192.168.1.112';
    }
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol || 'http:';
    return `${protocol}//${host}${port}${window.location.pathname}`;
};

/**
 * สร้างลิงก์สำหรับแชร์ให้ผู้อื่น (Sync fallback)
 */
const getShareableUrl = (mode = state.shareMode || 'online', includeState = true) => {
    const baseUrl = getShareBaseUrl(mode);
    if (includeState) {
        const workspaceData = exportWorkspaceState(false);
        const jsonStr = JSON.stringify(workspaceData);
        const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(jsonStr))));
        const separator = baseUrl.includes('#') ? '&' : '#';
        return `${baseUrl}${separator}state=${encoded}`;
    }
    return baseUrl;
};

/**
 * ถอดรหัสและนำเข้าสถานะหน้าจอจำลองจากลิงก์แชร์ (#state=)
 * @param {string} rawState - ข้อมูลสถานะที่เข้ารหัส Base64
 * @returns {boolean} สำเร็จหรือไม่
 */
const importWorkspaceState = (rawState) => {
    try {
        const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(rawState))));
        const parsed = JSON.parse(jsonStr);
        return applyWorkspaceObject(parsed);
    } catch (err) {
        console.error('ไม่สามารถโหลดสถานะจากลิงก์แชร์ได้:', err);
        return false;
    }
};

/**
 * อัปเดต URL และ QR Code ในหน้าต่าง Modal แชร์ (ใช้ลิงก์ย่อ #s= อัตโนมัติเมื่อรองรับ)
 */
const updateShareUrlDisplay = async () => {
    const checkState = document.getElementById('check-include-state');
    const inputUrl = document.getElementById('input-share-url');
    const qrImg = document.getElementById('share-qr-code');
    const domainSpan = document.getElementById('current-share-domain');
    const shareBanner = document.getElementById('share-banner');
    const shareUrlLabel = document.getElementById('share-url-label');

    const includeState = checkState ? checkState.checked : true;
    const currentMode = state.shareMode || 'online';
    const isOnline = currentMode === 'online';
    const baseUrl = getShareBaseUrl(currentMode);

    let shareUrl = baseUrl;
    if (includeState) {
        const { param, value } = await encodeCompactStateAsync(exportWorkspaceState(false));
        const separator = baseUrl.includes('#') ? '&' : '#';
        shareUrl = `${baseUrl}${separator}${param}=${value}`;
    }

    if (inputUrl) inputUrl.value = shareUrl;

    if (isOnline) {
        if (shareUrlLabel) shareUrlLabel.textContent = 'ลิงก์ออนไลน์แบบย่อสำหรับส่งให้ผู้อื่น (เปิดได้ทุกที่ทั่วโลก 24 ชม.):';
        if (shareBanner) {
            shareBanner.className = 'bg-indigo-950/40 border border-indigo-500/30 p-2.5 rounded-xl flex items-center gap-2 text-xs text-indigo-200';
            shareBanner.innerHTML = '<span class="text-base">🚀</span><span><b>ออนไลน์ 24 ชม. ผ่าน Vercel:</b> ส่งให้ใครในโลกเปิดดูก็ได้ทันที พร้อมบีบอัดลิงก์ให้สั้นลงอัตโนมัติ</span>';
        }
        if (domainSpan) domainSpan.textContent = 'devsim-tau.vercel.app';
    } else {
        if (shareUrlLabel) shareUrlLabel.textContent = 'ลิงก์สำหรับคนในวง Wi-Fi เดียวกัน:';
        let host = window.location.hostname;
        if (host === 'localhost' || host === '127.0.0.1' || !host) {
            host = '192.168.1.112';
        }
        const port = window.location.port ? `:${window.location.port}` : '';
        if (shareBanner) {
            shareBanner.className = 'bg-amber-950/40 border border-amber-500/30 p-2.5 rounded-xl flex items-center gap-2 text-xs text-amber-200';
            shareBanner.innerHTML = '<span class="text-base">📶</span><span><b>แชร์เฉพาะในวง Wi-Fi:</b> เครื่องผู้รับต้องเชื่อมต่อ Wi-Fi เดียวกับคุณจึงจะเข้าดูได้</span>';
        }
        if (domainSpan) domainSpan.textContent = `${host}${port}`;
    }

    if (qrImg) {
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(shareUrl)}`;
    }
};

// ==============================================================================
// 7.6 ฟังก์ชันจัดการ PWA Brand Studio & ชุดหน้าจอโปรด (Presets)
// ==============================================================================

/** สร้างโค้ด manifest.json และแท็ก HTML <head> สำหรับนำไปใช้ในเว็บจริงของผู้ใช้ */
const generatePwaCodeSnippet = (appName, themeColor) => {
    const safeName = appName || 'My Web App';
    const safeColor = themeColor || '#2563eb';
    return `<!-- 1. วางใน <head> ของไฟล์ index.html -->
<link rel="manifest" href="manifest.json">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${safeName}">
<meta name="theme-color" content="${safeColor}">

// 2. เนื้อหาไฟล์ manifest.json
{
  "name": "${safeName}",
  "short_name": "${safeName}",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0b0f19",
  "theme_color": "${safeColor}",
  "icons": [{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" }]
}`;
};

/** อัปเดตตัวอย่างไอคอน iOS & Android และโค้ดใน PWA Brand Studio Modal */
const refreshPwaStudioPreview = () => {
    const inputName = document.getElementById('input-pwa-name');
    const inputColor = document.getElementById('input-pwa-theme-color');
    const themeHex = document.getElementById('pwa-theme-hex');
    const previewIos = document.getElementById('pwa-preview-ios');
    const previewAndroid = document.getElementById('pwa-preview-android');
    const nameIos = document.getElementById('pwa-preview-name-ios');
    const nameAndroid = document.getElementById('pwa-preview-name-android');
    const codeBox = document.getElementById('pwa-generated-code');

    // ชั่วคราวคำนวณ meta จากค่าในฟอร์ม
    const prevBrand = { ...state.customBrand };
    if (inputName) state.customBrand.name = inputName.value.trim();
    if (inputColor) state.customBrand.themeColor = inputColor.value || '#2563eb';

    const meta = resolveAppMeta(state.globalUrl);
    if (themeHex) themeHex.textContent = meta.themeColor;
    if (nameIos) nameIos.textContent = meta.name;
    if (nameAndroid) nameAndroid.textContent = meta.name;

    if (previewIos) {
        previewIos.innerHTML = renderAppIconMarkup(meta, 'w-14 h-14', 'rounded-[14px]');
        bindAppIconFallbacks(previewIos);
    }
    if (previewAndroid) {
        previewAndroid.innerHTML = renderAppIconMarkup(meta, 'w-14 h-14', 'rounded-full');
        bindAppIconFallbacks(previewAndroid);
    }
    if (codeBox) codeBox.value = generatePwaCodeSnippet(meta.name, meta.themeColor);

    state.customBrand = prevBrand;
};

/** เปิด Modal PWA Brand Studio */
const openPwaStudioModal = () => {
    const modal = document.getElementById('pwa-studio-modal');
    if (!modal) return;
    const inputName = document.getElementById('input-pwa-name');
    const inputColor = document.getElementById('input-pwa-theme-color');
    if (inputName) inputName.value = state.customBrand.name || '';
    if (inputColor) inputColor.value = state.customBrand.themeColor || '#2563eb';

    modal.classList.add('active');
    refreshPwaStudioPreview();
};

/** ปิด Modal PWA Brand Studio */
const closePwaStudioModal = () => {
    const modal = document.getElementById('pwa-studio-modal');
    if (modal) modal.classList.remove('active');
};

/** บีบอัดรูปไอคอนด้วย Canvas (192x192 PNG) เพื่อความเร็วและเก็บลง Storage ได้ */
const compressIconFile = (file, callback) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const size = 192;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            callback(canvas.toDataURL('image/png', 0.9));
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

/** อัปเดตรายการใน Dropdown ชุดหน้าจอโปรด */
const renderPresetSelect = (selectedName = '') => {
    const sel = document.getElementById('select-workspace-preset');
    const btnDel = document.getElementById('btn-delete-preset');
    if (!sel) return;

    const names = Object.keys(state.presets);
    sel.innerHTML = `<option value="">-- ชุดจอที่บันทึก (${names.length}) --</option>` +
        names.map((n) => `<option value="${escapeHtml(n)}" ${n === selectedName ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('');

    if (btnDel) btnDel.classList.toggle('hidden', !selectedName);
};

/** บันทึกหน้าจอปัจจุบันเป็นชุดโปรด */
const saveCurrentAsPreset = () => {
    const name = prompt('ตั้งชื่อชุดหน้าจอโปรด (เช่น ชุดตรวจระบบโรงเรียน):');
    if (!name || !name.trim()) return;
    const trimmed = name.trim();
    state.presets[trimmed] = exportWorkspaceState(true);
    savePresetsToStorage(state.presets);
    renderPresetSelect(trimmed);
    scheduleAutoSave();
};

/** โหลดชุดหน้าจอที่เลือกจาก Dropdown */
const loadSelectedPreset = (presetName) => {
    const btnDel = document.getElementById('btn-delete-preset');
    if (btnDel) btnDel.classList.toggle('hidden', !presetName);
    if (!presetName || !state.presets[presetName]) return;
    applyWorkspaceObject(state.presets[presetName]);
    scheduleAutoSave();
};

/** ลบชุดหน้าจอโปรดที่เลือก */
const deleteSelectedPreset = () => {
    const sel = document.getElementById('select-workspace-preset');
    if (!sel || !sel.value) return;
    const name = sel.value;
    if (!confirm(`ลบชุดหน้าจอ "${name}" ออกจากรายการใช่หรือไม่?`)) return;
    delete state.presets[name];
    savePresetsToStorage(state.presets);
    renderPresetSelect('');
};

/**
 * เปิดหน้าต่าง Modal สำหรับแชร์
 */
const openShareModal = () => {
    const modal = document.getElementById('share-modal');
    if (!modal) return;

    // รีเซ็ตแท็บเป็นออนไลน์ทุกครั้งที่เปิด
    state.shareMode = 'online';
    const tabBtnOnline = document.getElementById('tab-btn-online');
    const tabBtnWifi = document.getElementById('tab-btn-wifi');
    if (tabBtnOnline && tabBtnWifi) {
        tabBtnOnline.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all bg-indigo-600 text-white shadow-sm flex items-center justify-center gap-1.5';
        tabBtnWifi.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all text-gray-400 hover:text-gray-200 flex items-center justify-center gap-1.5';
    }

    modal.classList.add('active');
    updateShareUrlDisplay();
};

/**
 * ปิดหน้าต่าง Modal สำหรับแชร์
 */
const closeShareModal = () => {
    const modal = document.getElementById('share-modal');
    if (modal) modal.classList.remove('active');
};

// ==============================================================================
// 8. การตั้งค่า Event Listeners และเริ่มต้นการทำงาน (Initialization)
// ==============================================================================

/**
 * ผูก Event Listeners กับปุ่มและองค์ประกอบต่างๆ บนหน้าเว็บ
 */
const setupEventListeners = () => {
    const globalUrlInput = document.getElementById('global-url-input');
    const btnSyncUrl = document.getElementById('btn-sync-url');
    const btnRefreshAll = document.getElementById('btn-refresh-all');
    const btnAddView = document.getElementById('btn-add-view');
    const btnAddDevice = document.getElementById('btn-add-device');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCloseModalX = document.getElementById('btn-close-modal-x');
    const btnSaveDevice = document.getElementById('btn-save-device');
    const modal = document.getElementById('custom-device-modal');

    // ซิงค์ URL เมื่อกดปุ่ม Go หรือกด Enter ในช่องค้นหา
    btnSyncUrl.addEventListener('click', syncAllUrls);
    globalUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') syncAllUrls();
    });

    // ปุ่มรีเฟรชหน้าเว็บทั้งหมด
    btnRefreshAll.addEventListener('click', refreshAllViews);

    // ปุ่มเพิ่มหน้าจอจำลอง (ค่าเริ่มต้นเป็น iPhone 17 Pro)
    btnAddView.addEventListener('click', () => createView('iphone-17-pro'));

    // การเปิด/ปิด และบันทึกข้อมูล Modal Custom Device
    btnAddDevice.addEventListener('click', openCustomDeviceModal);
    btnCloseModal.addEventListener('click', closeCustomDeviceModal);
    btnCloseModalX.addEventListener('click', closeCustomDeviceModal);
    btnSaveDevice.addEventListener('click', saveCustomDevice);

    // ปิด Modal Custom Device เมื่อคลิกที่พื้นหลังภายนอก
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeCustomDeviceModal();
    });

    // ปุ่มเปิด/ปิด Modal สำหรับแชร์หน้าจอจำลอง
    const btnShare = document.getElementById('btn-share');
    const btnCloseShare = document.getElementById('btn-close-share');
    const btnCloseShareX = document.getElementById('btn-close-share-x');
    const shareModal = document.getElementById('share-modal');
    const btnCopyShareUrl = document.getElementById('btn-copy-share-url');
    const checkIncludeState = document.getElementById('check-include-state');
    const tabBtnOnline = document.getElementById('tab-btn-online');
    const tabBtnWifi = document.getElementById('tab-btn-wifi');

    if (btnShare) btnShare.addEventListener('click', openShareModal);
    if (btnCloseShare) btnCloseShare.addEventListener('click', closeShareModal);
    if (btnCloseShareX) btnCloseShareX.addEventListener('click', closeShareModal);
    if (shareModal) {
        shareModal.addEventListener('click', (e) => {
            if (e.target === shareModal) closeShareModal();
        });
    }

    // การเปิด/ปิด Modal คู่มือการใช้งาน (User Manual)
    const btnManual = document.getElementById('btn-manual');
    const manualModal = document.getElementById('manual-modal');
    const btnCloseManual = document.getElementById('btn-close-manual');
    const btnCloseManualX = document.getElementById('btn-close-manual-x');

    const openManualModal = () => {
        if (manualModal) manualModal.classList.add('active');
    };
    const closeManualModal = () => {
        if (manualModal) manualModal.classList.remove('active');
    };

    if (btnManual) btnManual.addEventListener('click', openManualModal);
    if (btnCloseManual) btnCloseManual.addEventListener('click', closeManualModal);
    if (btnCloseManualX) btnCloseManualX.addEventListener('click', closeManualModal);
    if (manualModal) {
        manualModal.addEventListener('click', (e) => {
            if (e.target === manualModal) closeManualModal();
        });
    }

    if (checkIncludeState) {
        checkIncludeState.addEventListener('change', updateShareUrlDisplay);
    }

    // ฟังก์ชันคัดลอกลิงก์แชร์
    if (btnCopyShareUrl) {
        btnCopyShareUrl.addEventListener('click', async () => {
            const inputUrl = document.getElementById('input-share-url');
            const copyText = document.getElementById('copy-btn-text');
            if (!inputUrl) return;

            try {
                await navigator.clipboard.writeText(inputUrl.value);
            } catch (err) {
                inputUrl.select();
                document.execCommand('copy');
            }

            if (copyText) {
                const prev = copyText.textContent;
                copyText.textContent = 'คัดลอกแล้ว! ✓';
                setTimeout(() => {
                    copyText.textContent = prev;
                }, 2000);
            }
        });
    }

    // สลับแท็บโหมดการแชร์ (ออนไลน์ Vercel vs ในวง Wi-Fi)
    if (tabBtnOnline && tabBtnWifi) {
        tabBtnOnline.addEventListener('click', () => {
            state.shareMode = 'online';
            tabBtnOnline.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all bg-indigo-600 text-white shadow-sm flex items-center justify-center gap-1.5';
            tabBtnWifi.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all text-gray-400 hover:text-gray-200 flex items-center justify-center gap-1.5';
            updateShareUrlDisplay();
        });

        tabBtnWifi.addEventListener('click', () => {
            state.shareMode = 'wifi';
            tabBtnWifi.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all bg-indigo-600 text-white shadow-sm flex items-center justify-center gap-1.5';
            tabBtnOnline.className = 'flex-1 py-2 px-3 rounded-lg font-medium transition-all text-gray-400 hover:text-gray-200 flex items-center justify-center gap-1.5';
            updateShareUrlDisplay();
        });
    }

    // ปุ่มลัดเปลี่ยนเป็นเว็บตัวอย่าง Demo Store
    const btnPresetDemo = document.getElementById('btn-preset-demo');
    if (btnPresetDemo) {
        btnPresetDemo.addEventListener('click', () => {
            globalUrlInput.value = 'demo.html';
            syncAllUrls();
        });
    }

    // ปุ่มลัดเปลี่ยนเป็น Wikipedia
    const btnPresetWiki = document.getElementById('btn-preset-wiki');
    if (btnPresetWiki) {
        btnPresetWiki.addEventListener('click', () => {
            globalUrlInput.value = 'https://en.m.wikipedia.org';
            syncAllUrls();
        });
    }

    // ปุ่มลัดเทียบหน้าจอแอป iPhone + Android (Home Screen & PWA)
    const btnPresetPwaCompare = document.getElementById('btn-preset-pwa-compare');
    if (btnPresetPwaCompare) {
        btnPresetPwaCompare.addEventListener('click', openPwaCompareLayout);
    }

    // ปุ่มติดตั้ง DevSim เป็น PWA ลงเครื่องจริง (สำหรับ Chrome / Android / Edge)
    const btnInstallPwa = document.getElementById('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        state.deferredInstallPrompt = e;
        if (btnInstallPwa) btnInstallPwa.classList.remove('hidden');
    });

    if (btnInstallPwa) {
        btnInstallPwa.addEventListener('click', async () => {
            if (!state.deferredInstallPrompt) return;
            state.deferredInstallPrompt.prompt();
            await state.deferredInstallPrompt.userChoice;
            state.deferredInstallPrompt = null;
            btnInstallPwa.classList.add('hidden');
        });
    }

    // ระบบปรับสเกลขนาดหน้าจอ (Zoom Controls)
    const selectZoom = document.getElementById('select-zoom');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnZoomFit = document.getElementById('btn-zoom-fit');
    const zoomLevels = [0.4, 0.5, 0.6, 0.7, 0.75, 0.85, 1.0];

    if (selectZoom) {
        selectZoom.addEventListener('change', (e) => {
            if (e.target.value === 'fit') {
                fitToScreen();
            } else {
                setZoom(parseFloat(e.target.value), true);
            }
        });
    }

    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', () => {
            const next = zoomLevels.find((z) => z > state.zoom + 0.02) || 1.0;
            setZoom(next, true);
        });
    }

    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', () => {
            const prev = [...zoomLevels].reverse().find((z) => z < state.zoom - 0.02) || 0.4;
            setZoom(prev, true);
        });
    }

    if (btnZoomFit) {
        btnZoomFit.addEventListener('click', () => fitToScreen());
    }

    // ปุ่มจัดเรียงหน้าต่างทุกเครื่องให้เรียงแถวกันอัตโนมัติ
    const btnAlignViews = document.getElementById('btn-align-views');
    if (btnAlignViews) {
        btnAlignViews.addEventListener('click', () => {
            alignViewsInRow();
            scheduleAutoSave();
        });
    }

    // สลับธีม OS (Dark / Light) และเส้น Safe Area
    const btnToggleOsTheme = document.getElementById('btn-toggle-os-theme');
    const btnToggleSafeArea = document.getElementById('btn-toggle-safe-area');
    if (btnToggleOsTheme) btnToggleOsTheme.addEventListener('click', toggleOsTheme);
    if (btnToggleSafeArea) btnToggleSafeArea.addEventListener('click', toggleSafeArea);

    // โหมดพรีเซนต์คลีนๆ
    const btnPresentMode = document.getElementById('btn-present-mode');
    const btnExitPresent = document.getElementById('btn-exit-present');
    const btnPresentAutoplay = document.getElementById('btn-present-autoplay');
    const btnPresentTheme = document.getElementById('btn-present-theme');
    const btnPresentFit = document.getElementById('btn-present-fit');

    if (btnPresentMode) btnPresentMode.addEventListener('click', () => togglePresentationMode(true));
    if (btnExitPresent) btnExitPresent.addEventListener('click', () => togglePresentationMode(false));
    if (btnPresentAutoplay) btnPresentAutoplay.addEventListener('click', runAllAutoPlayDemos);
    if (btnPresentTheme) btnPresentTheme.addEventListener('click', toggleOsTheme);
    if (btnPresentFit) btnPresentFit.addEventListener('click', fitToScreen);

    // ปุ่มรีเซ็ตหน้าจอกลับสู่ค่าเริ่มต้น
    const btnResetWorkspace = document.getElementById('btn-reset-workspace');
    if (btnResetWorkspace) {
        btnResetWorkspace.addEventListener('click', () => {
            if (confirm('รีเซ็ตหน้าจอทั้งหมดกลับเป็นค่าเริ่มต้นใช่หรือไม่?')) {
                resetWorkspaceToDefault();
            }
        });
    }

    // ชุดหน้าจอโปรด (Presets)
    const selectPreset = document.getElementById('select-workspace-preset');
    const btnSavePreset = document.getElementById('btn-save-preset');
    const btnDeletePreset = document.getElementById('btn-delete-preset');

    if (selectPreset) {
        selectPreset.addEventListener('change', (e) => loadSelectedPreset(e.target.value));
    }
    if (btnSavePreset) btnSavePreset.addEventListener('click', saveCurrentAsPreset);
    if (btnDeletePreset) btnDeletePreset.addEventListener('click', deleteSelectedPreset);

    // PWA Brand Studio Modal
    const btnPwaStudio = document.getElementById('btn-pwa-studio');
    const pwaStudioModal = document.getElementById('pwa-studio-modal');
    const btnClosePwaStudio = document.getElementById('btn-close-pwa-studio');
    const btnClosePwaStudioX = document.getElementById('btn-close-pwa-studio-x');
    const btnSavePwaStudio = document.getElementById('btn-save-pwa-studio');
    const btnResetPwaBrand = document.getElementById('btn-reset-pwa-brand');
    const inputPwaName = document.getElementById('input-pwa-name');
    const inputPwaTheme = document.getElementById('input-pwa-theme-color');
    const inputPwaFile = document.getElementById('input-pwa-icon-file');
    const btnCopyPwaCode = document.getElementById('btn-copy-pwa-code');

    if (btnPwaStudio) btnPwaStudio.addEventListener('click', openPwaStudioModal);
    if (btnClosePwaStudio) btnClosePwaStudio.addEventListener('click', closePwaStudioModal);
    if (btnClosePwaStudioX) btnClosePwaStudio.addEventListener('click', closePwaStudioModal);
    if (pwaStudioModal) {
        pwaStudioModal.addEventListener('click', (e) => {
            if (e.target === pwaStudioModal) closePwaStudioModal();
        });
    }
    if (inputPwaName) inputPwaName.addEventListener('input', refreshPwaStudioPreview);
    if (inputPwaTheme) inputPwaTheme.addEventListener('input', refreshPwaStudioPreview);
    if (inputPwaFile) {
        inputPwaFile.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            compressIconFile(file, (dataUrl) => {
                state.customBrand.iconDataUrl = dataUrl;
                refreshPwaStudioPreview();
            });
        });
    }
    if (btnResetPwaBrand) {
        btnResetPwaBrand.addEventListener('click', () => {
            state.customBrand = { name: '', iconDataUrl: '', themeColor: '#2563eb' };
            if (inputPwaName) inputPwaName.value = '';
            if (inputPwaTheme) inputPwaTheme.value = '#2563eb';
            if (inputPwaFile) inputPwaFile.value = '';
            refreshPwaStudioPreview();
        });
    }
    if (btnSavePwaStudio) {
        btnSavePwaStudio.addEventListener('click', () => {
            if (inputPwaName) state.customBrand.name = inputPwaName.value.trim();
            if (inputPwaTheme) state.customBrand.themeColor = inputPwaTheme.value || '#2563eb';
            saveCustomBrand(state.customBrand);
            updateAllShells();
            scheduleAutoSave();
            closePwaStudioModal();
        });
    }
    if (btnCopyPwaCode) {
        btnCopyPwaCode.addEventListener('click', async () => {
            const codeBox = document.getElementById('pwa-generated-code');
            if (!codeBox) return;
            try {
                await navigator.clipboard.writeText(codeBox.value);
            } catch (err) {
                codeBox.select();
                document.execCommand('copy');
            }
            const prev = btnCopyPwaCode.textContent;
            btnCopyPwaCode.textContent = 'คัดลอกโค้ดแล้ว! ✓';
            setTimeout(() => { btnCopyPwaCode.textContent = prev; }, 2000);
        });
    }

    // คีย์ลัด: กด Esc เพื่อออกจากโหมดพรีเซนต์หรือปิด Modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (state.isPresentationMode) togglePresentationMode(false);
            closeShareModal();
            closeCustomDeviceModal();
            closePwaStudioModal();
            if (manualModal) manualModal.classList.remove('active');
        }
    });

    // ปรับสเกลอัตโนมัติเมื่อผู้ใช้ย่อ/ขยายหน้าต่างเบราว์เซอร์
    window.addEventListener('resize', () => {
        if (state.isAutoFit) {
            fitToScreen();
        }
    });
};

/**
 * ฟังก์ชันหลักในการเริ่มระบบ (Entry Point)
 */
const init = async () => {
    // ลงทะเบียน Service Worker เพื่อให้ติดตั้ง DevSim เป็น PWA ลงมือถือได้จริง
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // โหลดข้อมูล Custom Devices, Brand Studio และชุดหน้าจอโปรดจาก Storage
    state.customDevices = loadCustomDevices();
    state.allDevices = { ...DEFAULT_DEVICES, ...state.customDevices };
    state.customBrand = loadCustomBrand();
    state.presets = loadPresets();
    renderPresetSelect('');

    // ผูก Event Listeners
    setupEventListeners();

    // อัปเดตนาฬิกาบน Status Bar / Home Screen ของทุกเครื่องแบบเรียลไทม์
    setInterval(() => {
        const timeStr = getCurrentTimeStr();
        document.querySelectorAll('.js-live-clock').forEach((el) => {
            el.textContent = timeStr;
        });
    }, 30000);

    // 1. ตรวจสอบลิงก์แชร์ (#s= แบบย่อ หรือ #state= แบบเดิม)
    let loaded = false;
    const hash = window.location.hash;
    if (hash && hash.includes('s=')) {
        const rawCompact = hash.split('s=')[1].split('&')[0];
        if (rawCompact) loaded = await decodeCompactStateAsync(rawCompact);
    } else if (hash && hash.includes('state=')) {
        const rawState = hash.split('state=')[1].split('&')[0];
        if (rawState) loaded = importWorkspaceState(rawState);
    }

    // 2. ถ้าไม่ได้เปิดจากลิงก์แชร์ ให้กู้คืน Auto-Save ล่าสุดจากเครื่อง
    if (!loaded) {
        try {
            const savedAuto = localStorage.getItem(AUTO_WORKSPACE_KEY);
            if (savedAuto) {
                loaded = applyWorkspaceObject(JSON.parse(savedAuto));
            }
        } catch (err) {}
    }

    // 3. หากยังไม่มีให้เปิดหน้าจอเริ่มต้น: iPhone 17 (Safari), Samsung Galaxy S24 (Chrome) และ Desktop 1080p
    if (!loaded) {
        resetWorkspaceToDefault();
    }
};

// เริ่มการทำงานเมื่อ DOM โหลดเสร็จสมบูรณ์
document.addEventListener('DOMContentLoaded', init);
