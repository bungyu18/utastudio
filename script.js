/**
 * UTA Studio - Core Logic
 * Multi-page Integration & Interactive UI
 */

// 1. Global Config
const CONFIG = {
    studioName: 'UTA Studio',
    whatsappNumber: '6281234567890',
    colors: {
        primary: '#fbbf24'
    }
};

// 2. Component Loader (Header/Footer)
async function loadComponents() {
    const components = [
        { id: 'header-placeholder', file: 'header.html' },
        { id: 'footer-placeholder', file: 'footer.html' }
    ];

    try {
        await Promise.all(components.map(async (comp) => {
            const target = document.getElementById(comp.id);
            if (!target) return;

            const response = await fetch(comp.file);
            if (response.ok) {
                const html = await response.text();
                target.innerHTML = html;
            }
        }));
        // Jalankan inisialisasi setelah HTML eksternal masuk
        initAll();
    } catch (err) {
        console.warn("Loader: Menjalankan mode statis (CORS/File Not Found).");
        initAll();
    }
}

// 3. Main Init Function
function initAll() {
    if (window.lucide) lucide.createIcons();
    
    syncWhatsApp();
    initNavigation();
    initPortfolio();
    initEffects();
}

// 4. WhatsApp Auto-Sync
function syncWhatsApp() {
    const message = encodeURIComponent(`Halo ${CONFIG.studioName}, saya ingin konsultasi mengenai proyek saya.`);
    const waUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
    
    // Cari semua elemen dengan ID wa atau Class wa-link
    const selectors = ['#wa-float', '#wa-link-1', '#wa-link-2', '.wa-link', '.btn-contact'];
    selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            // Khusus .btn-contact di navbar JANGAN diganti URL-nya ke WA jika itu link ke kontak.html
            if (!el.classList.contains('btn-contact')) {
                el.href = waUrl;
            }
        });
    });
}

// 5. Navigation & Mobile Menu Logic
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenu = document.getElementById('close-menu');

    if (!navbar) return;

    // Scroll Effect
    window.addEventListener('scroll', () => {
        const isScrolled = window.scrollY > 50;
        navbar.classList.toggle('py-4', isScrolled);
        navbar.classList.toggle('bg-black/80', isScrolled);
        navbar.classList.toggle('backdrop-blur-xl', isScrolled);
        navbar.classList.toggle('py-6', !isScrolled);
    }, { passive: true });

    // Mobile Menu
    if (menuBtn && mobileMenu) {
        menuBtn.onclick = () => {
            mobileMenu.classList.remove('translate-x-full');
            document.body.style.overflow = 'hidden';
        };

        const hideMenu = () => {
            mobileMenu.classList.add('translate-x-full');
            document.body.style.overflow = '';
        };

        if (closeMenu) closeMenu.onclick = hideMenu;
        mobileMenu.querySelectorAll('a').forEach(link => link.onclick = hideMenu);
    }

    // --- FIX: DETEKSI HALAMAN AKTIF (SINKRONISASI NAVIGASI) ---
    const currentPath = window.location.pathname.split("/").pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('text-amber-500', 'border-b-2', 'border-amber-500', 'pb-1');
            link.classList.remove('opacity-40');
        } else {
            link.classList.add('opacity-40');
            link.classList.remove('text-amber-500', 'border-b-2');
        }
    });
}

// 6. Portfolio Filtering
function initPortfolio() {
    const filterButtons = document.querySelectorAll('.portfolio-filter');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterButtons.length) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update Active UI
            filterButtons.forEach(b => b.classList.remove('active', 'bg-amber-500', 'text-black'));
            btn.classList.add('active', 'bg-amber-500', 'text-black');
            
            const target = btn.getAttribute('data-target') || 'semua';

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category')?.toLowerCase();
                if (target === 'semua' || category === target) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px) scale(0.95)';
                    setTimeout(() => { card.style.display = 'none'; }, 300);
                }
            });
        });
    });
}

// 7. Scroll Animations (Reveal)
function initEffects() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('section-visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
}

// 8. Execution
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('header-placeholder')) {
        loadComponents();
    } else {
        initAll();
    }
});