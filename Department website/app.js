/**
 * app.js - Computer Science & Engineering Department Website Interactivity Engine
 * ==========================================================================
 * Orchestrates premium UX including sticky navbar, mobile drawers, numeric counters,
 * notice scrolling ticker, filter grids, dynamic modals, testimonial sliders, 
 * resource downloader simulator, and robust form validations.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. GLOBAL UTILITIES & STATE
       ========================================================================== */
    
    // Toast Notification Manager
    const showToast = (message, type = 'info') => {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${type === 'success' ? '✓' : 'ℹ'}</span>
            <span class="toast-msg">${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Trigger active scale transition
        setTimeout(() => toast.classList.add('active'), 50);
        
        // Clean removal
        setTimeout(() => {
            toast.classList.remove('active');
            setTimeout(() => toast.remove(), 300);
        }, 3600);
    };

    // Modal Control Utils
    const overlay = document.getElementById('modal-overlay');
    
    const openModal = (modalId) => {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        overlay.classList.add('active');
        modal.style.display = 'flex';
        // Force reflow for transform animation
        modal.offsetHeight;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = (modal) => {
        if (!modal) return;
        
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
            // Only deactivate overlay if no other active modal exists
            const activeModals = document.querySelectorAll('.modal.active');
            if (activeModals.length === 0) {
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        }, 300);
    };

    // Attach click listeners to all close buttons
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            closeModal(modal);
        });
    });

    // Close when overlay clicked
    overlay.addEventListener('click', () => {
        document.querySelectorAll('.modal.active').forEach(modal => {
            closeModal(modal);
        });
    });

    /* ==========================================================================
       2. STICKY HEADER & ACTIVE SCROLL SPY
       ========================================================================== */
    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-item');

    window.addEventListener('scroll', () => {
        // Sticky transition trigger
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active Section Scroll Spy
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 180; // offset header height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        // Toggle Active Link Highlight
        navItems.forEach(item => {
            item.classList.remove('active');
            const href = item.getAttribute('href');
            if (href && href === `#${currentSectionId}`) {
                item.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       3. MOBILE NAVIGATION DRAWER
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-toggle');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const drawerClose = document.getElementById('drawer-close');
    const drawerLinks = document.querySelectorAll('.drawer-item');

    const toggleDrawer = (state) => {
        if (state) {
            mobileToggle.classList.add('open');
            drawerOverlay.classList.add('active');
            mobileDrawer.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            mobileToggle.classList.remove('open');
            drawerOverlay.classList.remove('active');
            mobileDrawer.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    mobileToggle.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.contains('active');
        toggleDrawer(!isOpen);
    });

    drawerOverlay.addEventListener('click', () => toggleDrawer(false));
    drawerClose.addEventListener('click', () => toggleDrawer(false));
    
    drawerLinks.forEach(link => {
        link.addEventListener('click', () => toggleDrawer(false));
    });

    /* ==========================================================================
       4. SCROLL REVEAL ANIMATIONS
       ========================================================================== */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.reveal-item').forEach(item => {
        revealObserver.observe(item);
    });

    /* ==========================================================================
       5. NUMERIC INCREMENT COUNTERS
       ========================================================================== */
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endValue = parseInt(target.getAttribute('data-target'), 10);
                const duration = 1500; // ms
                const start = 0;
                const startTime = performance.now();
                
                const animateCounter = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    // Ease-out cubic calculation
                    const easeProgress = 1 - Math.pow(1 - progress, 3);
                    const currentValue = Math.floor(start + easeProgress * (endValue - start));
                    
                    // Placement package float resolution
                    if (target.classList.contains('raw-value') && endValue === 45) {
                        target.innerText = (easeProgress * 45.2).toFixed(1);
                    } else if (target.classList.contains('raw-value') && endValue === 11) {
                        target.innerText = (easeProgress * 11.8).toFixed(1);
                    } else {
                        target.innerText = currentValue;
                    }

                    if (progress < 1) {
                        requestAnimationFrame(animateCounter);
                    } else {
                        if (target.classList.contains('raw-value') && endValue === 45) {
                            target.innerText = '45.2';
                        } else if (target.classList.contains('raw-value') && endValue === 11) {
                            target.innerText = '11.8';
                        } else {
                            target.innerText = endValue;
                        }
                    }
                };
                
                requestAnimationFrame(animateCounter);
                observer.unobserve(target);
            }
        });
    }, {
        threshold: 0.8
    });

    document.querySelectorAll('.stat-val, .metric-num, .raw-value').forEach(counter => {
        counterObserver.observe(counter);
    });

    // Ring bars trigger
    const ringObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const bar = card.querySelector('.progress-ring-bar');
                const percent = parseInt(card.getAttribute('data-percent'), 10);
                
                if (bar && percent) {
                    const radius = bar.r.baseVal.value;
                    const circumference = 2 * Math.PI * radius;
                    const offset = circumference - (percent / 100) * circumference;
                    bar.style.strokeDashoffset = offset;
                }
                observer.unobserve(card);
            }
        });
    }, {
        threshold: 0.5
    });

    document.querySelectorAll('.stat-progress').forEach(card => {
        ringObserver.observe(card);
    });

    /* ==========================================================================
       6. ANNOUNCEMENTS TICKER SYSTEM
       ========================================================================== */
    const tickerContent = document.getElementById('ticker-content');
    const tickerPrev = document.getElementById('ticker-prev');
    const tickerNext = document.getElementById('ticker-next');
    const tickerSearch = document.getElementById('ticker-search');
    const tickerCategory = document.getElementById('ticker-category');
    
    let tickerInterval = null;
    let tickerIndex = 0;
    
    // Store backup list to filter
    const originalNotices = Array.from(document.querySelectorAll('.announcement-item')).map(node => ({
        category: node.getAttribute('data-category'),
        date: node.getAttribute('data-date'),
        details: node.getAttribute('data-details'),
        text: node.querySelector('.ann-text').innerText,
        node: node
    }));

    const renderTicker = () => {
        const activeNotices = originalNotices.filter(notice => notice.node.style.display !== 'none');
        
        if (activeNotices.length === 0) {
            tickerContent.innerHTML = `<div class="announcement-item active" style="justify-content: center; cursor: default;"><span class="ann-text" style="color: rgba(255,255,255,0.4)">No matching announcements found.</span></div>`;
            return;
        }

        // Clean layout
        tickerContent.innerHTML = '';
        activeNotices.forEach((notice, idx) => {
            const item = notice.node;
            item.className = 'announcement-item';
            if (idx === tickerIndex) {
                item.classList.add('active');
            }
            tickerContent.appendChild(item);
        });
    };

    const cycleTicker = (direction = 'next') => {
        const activeNotices = originalNotices.filter(notice => notice.node.style.display !== 'none');
        if (activeNotices.length <= 1) return;

        const currentActive = tickerContent.querySelector('.announcement-item.active');
        if (currentActive) {
            currentActive.className = 'announcement-item prev-item';
        }

        if (direction === 'next') {
            tickerIndex = (tickerIndex + 1) % activeNotices.length;
        } else {
            tickerIndex = (tickerIndex - 1 + activeNotices.length) % activeNotices.length;
        }

        const items = tickerContent.querySelectorAll('.announcement-item');
        if (items[tickerIndex]) {
            // Delay slightly for slide transform
            setTimeout(() => {
                items[tickerIndex].className = 'announcement-item active';
            }, 50);
        }
    };

    const startTickerAuto = () => {
        clearInterval(tickerInterval);
        tickerInterval = setInterval(() => cycleTicker('next'), 4200);
    };

    // Filter Logic
    const filterAnnouncements = () => {
        const query = tickerSearch.value.toLowerCase().trim();
        const cat = tickerCategory.value;

        originalNotices.forEach(notice => {
            const matchesQuery = notice.text.toLowerCase().includes(query) || notice.details.toLowerCase().includes(query);
            const matchesCat = cat === 'all' || notice.category === cat;
            
            if (matchesQuery && matchesCat) {
                notice.node.style.display = 'flex';
            } else {
                notice.node.style.display = 'none';
            }
        });

        tickerIndex = 0;
        renderTicker();
        startTickerAuto();
    };

    tickerSearch.addEventListener('input', filterAnnouncements);
    tickerCategory.addEventListener('change', filterAnnouncements);
    
    tickerPrev.addEventListener('click', () => {
        cycleTicker('prev');
        startTickerAuto();
    });
    
    tickerNext.addEventListener('click', () => {
        cycleTicker('next');
        startTickerAuto();
    });

    // Open notice details in modal
    tickerContent.addEventListener('click', (e) => {
        const item = e.target.closest('.announcement-item');
        if (!item || item.getAttribute('style')?.includes('cursor: default')) return;

        const category = item.querySelector('.ann-cat-badge').innerText;
        const text = item.querySelector('.ann-text').innerText;
        const date = item.querySelector('.ann-date').innerText;
        const details = item.getAttribute('data-details');

        const modalBody = document.getElementById('fac-modal-body');
        const modalTitle = document.getElementById('fac-modal-title');

        modalTitle.innerText = `Announcement: ${category}`;
        modalBody.innerHTML = `
            <h4>${text}</h4>
            <p class="modal-strong" style="color: var(--text-muted); font-size: 0.82rem;">Posted on: ${date}</p>
            <hr style="border: 0; border-top: 1px solid var(--border-color); margin-bottom: 16px;">
            <p style="font-size: 1rem; color: var(--text-dark); line-height: 1.7; white-space: pre-line;">${details}</p>
        `;

        openModal('faculty-modal');
    });

    startTickerAuto();

    /* ==========================================================================
       7. DYNAMIC TAB FILTERS (FACULTY & MEDIA GALLERY)
       ========================================================================== */
    
    // Faculty filtering
    const facultyFilters = document.querySelectorAll('.faculty-filters .filter-btn');
    const facultyCards = document.querySelectorAll('.faculty-card');

    facultyFilters.forEach(btn => {
        btn.addEventListener('click', () => {
            facultyFilters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            facultyCards.forEach(card => {
                const role = card.getAttribute('data-role');
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    if (filter === 'all' || role === filter) {
                        card.style.display = 'flex';
                        // Trigger fade in
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                }, 300);
            });
        });
    });

    // Gallery filtering
    const galleryFilters = document.querySelectorAll('.gallery-filters .filter-btn');
    const galleryCards = document.querySelectorAll('.gallery-item-card');

    galleryFilters.forEach(btn => {
        btn.addEventListener('click', () => {
            galleryFilters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-gallery-filter');

            galleryCards.forEach(card => {
                const category = card.getAttribute('data-category');
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    if (filter === 'all' || category === filter) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                }, 300);
            });
        });
    });

    // Gallery Lightbox Modal
    galleryCards.forEach(card => {
        card.addEventListener('click', () => {
            const svgMarkup = card.querySelector('.gallery-ph').innerHTML;
            const title = card.querySelector('h5').innerText;
            const caption = card.querySelector('p').innerText;

            const lightboxContainer = document.getElementById('lightbox-media-container');
            const lightboxTitle = document.getElementById('lightbox-title');
            const lightboxCaption = document.getElementById('lightbox-caption');

            lightboxContainer.innerHTML = svgMarkup;
            // Ensure width/height fills box
            const innerSvg = lightboxContainer.querySelector('svg');
            if (innerSvg) {
                innerSvg.setAttribute('width', '100%');
                innerSvg.setAttribute('height', '100%');
            }

            lightboxTitle.innerText = title;
            lightboxCaption.innerText = caption;

            openModal('lightbox-modal');
        });
    });

    /* ==========================================================================
       8. RESEARCH MODULES & PATENTS DETAILS (TAB SYSTEM)
       ========================================================================== */
    const resTabs = document.querySelectorAll('.res-tab-btn');
    const resPanes = document.querySelectorAll('.res-tab-pane');

    resTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            resTabs.forEach(t => t.classList.remove('active'));
            resPanes.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            const paneId = `pane-${tab.getAttribute('data-res-tab')}`;
            const targetPane = document.getElementById(paneId);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       9. DYNAMIC MODALS SPECIFICATION SHEETS DATA
       ========================================================================== */
    
    // HOD modal trigger
    const hodBtn = document.getElementById('btn-hod-msg');
    if (hodBtn) {
        hodBtn.addEventListener('click', () => openModal('hod-modal'));
    }

    // Faculty DB Mock Specs
    const facultyDb = {
        rajesh: {
            name: "Dr. Rajesh K. Sharma",
            title: "Professor & Head of Department",
            specialty: "Distributed Systems & AI Architectures",
            degrees: "Ph.D. in Computer Science (IIT Roorkee), M.Tech (IIT Delhi)",
            exp: "22 Years Academic & Industry Research",
            publications: [
                "Optimizing Node Configurations in Edge-Cloud Decentralized Networks - IEEE Transactions 2025",
                "Load Balancing Algorithms in Virtual High-Performance Clusters - Springer Journal 2023",
                "Federated Learning Methods for Decentralized Health Hubs - ACM Computing 2022"
            ],
            grants: "DST Sponsored Project: Real-time City Traffic Analytics Platform (INR 42 Lakhs, Ongoing)",
            contact: "office.cse@college.edu"
        },
        sunita: {
            name: "Dr. Sunita Deshmukh",
            title: "Professor",
            specialty: "Natural Language Processing & Deep Learning",
            degrees: "Ph.D. in NLP (IIIT Hyderabad), M.Tech (BITS Pilani)",
            exp: "18 Years Experience",
            publications: [
                "Attention Maps for Multilingual Syntactic Translations in LLMs - ACM Computing 2025",
                "Context-Sensitive Semantic Representations in Neural Nets - Journal of AI Research 2024"
            ],
            grants: "NVIDIA Collaborative Lab Grant (GPU Cluster worth INR 25 Lakhs, Completed)",
            contact: "sunita.cse@college.edu"
        },
        anuj: {
            name: "Dr. Anuj C. Verma",
            title: "Associate Professor",
            specialty: "Cybersecurity & Cryptography Protocols",
            degrees: "Ph.D. in Information Security (NIT Surathkal)",
            exp: "12 Years Experience",
            publications: [
                "Cryptographic Signatures on Consortium Blockchains for Health Records - Springer 2024",
                "Security Vulnerability Assessment in Solidity Smart Contracts - IEEE Security 2023"
            ],
            grants: "AICTE RPS Grant: Smart Contract Vulnerability Detection Systems (INR 15 Lakhs, Completed)",
            contact: "anuj.cse@college.edu"
        },
        priyanka: {
            name: "Mrs. Priyanka Sen",
            title: "Assistant Professor",
            specialty: "Computer Vision & Biomedical Processing",
            degrees: "M.Tech in Computational Science (Jadavpur University), Ph.D. Scholar",
            exp: "8 Years Experience",
            publications: [
                "Deep CNN models for early classification of diabetic retinopathy - IEEE Bio 2024",
                "Histogram Equalisations in High Contrast X-Ray Diagnostics - Springer 2022"
            ],
            grants: "Department Seed Grant: Medical Eye Diagnostics (INR 2 Lakhs, Ongoing)",
            contact: "priyanka.cse@college.edu"
        },
        david: {
            name: "Mr. David K. Miller",
            title: "Assistant Professor",
            specialty: "IoT Systems & Smart Networks",
            degrees: "M.S. in Embedded Networks (Stanford University)",
            exp: "7 Years Experience",
            publications: [
                "Routing Over Low-Power Wireless Mesh Nodes in Smart Cities - IEEE IoT Journal 2024",
                "Real-time telemetry architectures for environmental air grids - Elsevier 2023"
            ],
            grants: "State Board Smart Grid Project Consultant (2025)",
            contact: "david.cse@college.edu"
        }
    };

    // Faculty Modals Logic
    document.querySelectorAll('.faculty-view-more').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-fac-id');
            const data = facultyDb[id];
            if (!data) return;

            const modalTitle = document.getElementById('fac-modal-title');
            const modalBody = document.getElementById('fac-modal-body');

            modalTitle.innerText = `Academic Portfolio: ${data.name}`;
            modalBody.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <h4 style="margin-bottom: 2px;">${data.name}</h4>
                    <p style="font-weight:600; color:var(--brand-blue); margin-bottom: 4px;">${data.title} • <span style="font-size:0.85rem; color:var(--text-muted);">${data.specialty}</span></p>
                </div>
                <table class="modal-details-table">
                    <tr>
                        <th width="30%">Qualification</th>
                        <td>${data.degrees}</td>
                    </tr>
                    <tr>
                        <th>Experience</th>
                        <td>${data.exp}</td>
                    </tr>
                    <tr>
                        <th>Contact Email</th>
                        <td><a href="mailto:${data.contact}" style="color:var(--brand-blue); font-weight:600;">${data.contact}</a></td>
                    </tr>
                    <tr>
                        <th>Active Grants</th>
                        <td>${data.grants}</td>
                    </tr>
                </table>
                <div style="margin-top: 24px;">
                    <h4 style="margin-bottom: 12px;">Pioneering Publications</h4>
                    <ul style="display:flex; flex-direction:column; gap:10px; padding-left: 12px;">
                        ${data.publications.map(pub => `<li style="font-size:0.9rem; color:var(--text-muted); list-style-type:square; line-height:1.4;">${pub}</li>`).join('')}
                    </ul>
                </div>
            `;

            openModal('faculty-modal');
        });
    });

    // Lab Mock DB Specs
    const labDb = {
        ai: {
            title: "Artificial Intelligence & Deep Learning Lab Specs",
            systems: "60 High-End Workstations",
            processor: "Intel Xeon Silver 4214 @ 2.2GHz (12 Cores / 24 Threads)",
            ram: "64GB DDR4 ECC Registered RAM",
            gpu: "NVIDIA RTX 4080 (16GB VRAM) or RTX A4000 (16GB GDDR6 EC)",
            network: "10 Gbps Ethernet Fiber Uplink Connection",
            software: "Ubuntu 22.04 LTS, PyTorch, TensorFlow, CUDA Toolkit 12.1, NVIDIA TensorRT, Anaconda Navigator, OpenCV."
        },
        cyber: {
            title: "Cybersecurity & Smart Contract Blockchain Specs",
            systems: "45 Systems (Isolated Security Grid)",
            processor: "Intel Core i7-12700 @ 2.1GHz (12 Cores)",
            ram: "32GB DDR4 3200MHz RAM",
            gpu: "Integrated Graphics",
            network: "1 Gbps Isolated Local Net, Custom Software-Defined Firewall Gateway",
            software: "Kali Linux / Parrot OS Dual Boot, Wireshark, Metasploit, Nmap, Burp Suite Professional, Truffle / Hardhat IDE, Geth (Go Ethereum), Ledger Hardware Dev Packages."
        },
        iot: {
            title: "IoT Systems & Embedded Architecture Specs",
            systems: "50 Compute Stations + Kit Stations",
            processor: "AMD Ryzen 5 5600G @ 3.9GHz (6 Cores / 12 Threads)",
            ram: "16GB DDR4 RAM",
            gpu: "AMD Radeon Graphics",
            network: "Gigabit Ethernet + Dedicated Wi-Fi 6 Router Grid",
            software: "Windows 11 / Raspbian desktop, Arduino IDE, Raspberry Pi Imager, MATLAB Academic Bundle, Proteus Design Suite 8.9, Keil MicroVision, Xilinx Vivado Suite (FPGA synthesis)."
        }
    };

    // Lab Modals Logic
    document.querySelectorAll('.lab-details-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const labKey = btn.getAttribute('data-lab');
            const data = labDb[labKey];
            if (!data) return;

            const modalTitle = document.getElementById('lab-modal-title');
            const modalBody = document.getElementById('lab-modal-body');

            modalTitle.innerText = data.title;
            modalBody.innerHTML = `
                <table class="modal-details-table">
                    <thead>
                        <tr>
                            <th width="35%">Component</th>
                            <th>Technical Specifications</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Client Stations</strong></td>
                            <td>${data.systems}</td>
                        </tr>
                        <tr>
                            <td><strong>CPU Hardware</strong></td>
                            <td>${data.processor}</td>
                        </tr>
                        <tr>
                            <td><strong>System Memory</strong></td>
                            <td>${data.ram}</td>
                        </tr>
                        <tr>
                            <td><strong>Dedicated Graphics</strong></td>
                            <td>${data.gpu}</td>
                        </tr>
                        <tr>
                            <td><strong>Intranet Uplink</strong></td>
                            <td>${data.network}</td>
                        </tr>
                        <tr>
                            <td><strong>Software Stack</strong></td>
                            <td><span style="font-family:monospace; font-size:0.85rem; line-height: 1.5; color: var(--text-dark); display:block; white-space:pre-line;">${data.software}</span></td>
                        </tr>
                    </tbody>
                </table>
            `;

            openModal('lab-modal');
        });
    });

    // Syllabus Curriculum Mock specs
    const syllabusDb = {
        btech: {
            title: "B.Tech in Computer Science & Engineering",
            desc: "Designed dynamically using outcomes-based frameworks matching top universities globally. Prepares professionals in key computing fields.",
            credits: "160 Credits (Total Over 8 Semesters)",
            subjects: [
                "Sem 1 & 2: Physics, Computational Maths, Problem Solving with Python, Basic Electronics, Workshop Practices.",
                "Sem 3: Data Structures & Algorithms, Object Oriented Systems, Discrete Structures, Digital Logic.",
                "Sem 4: Design & Analysis of Algorithms, Databases (DBMS), Computer Organisation, Operating Systems.",
                "Sem 5: Computer Networks, Formal Languages & Automata, Software Engineering, AI Elective 1.",
                "Sem 6: Compiler Design, Cryptography & Security, Web Technologies, Machine Learning.",
                "Sem 7: Cloud Deployments, Distributed Systems, Capstone Project Phase-1, Advanced Electives.",
                "Sem 8: Industry Internships, Capstone Project Phase-2, Professional Seminar."
            ]
        },
        mtech: {
            title: "M.Tech in Artificial Intelligence & Data Science",
            desc: "Advanced research-oriented specialization deep-diving into computing layers, deep neural weights, and large model architectures.",
            credits: "68 Credits (Total Over 4 Semesters)",
            subjects: [
                "Sem 1: Mathematical Foundations of Data Science, Deep Neural Networks, Advanced Data Structures, Analytics Labs.",
                "Sem 2: Natural Language Processing, Computer Vision, Big Data Frameworks (Hadoop/Spark), Elective-2.",
                "Sem 3: Research Methodologies, Dissertation Project Phase-1, Advanced GPU Computing Labs.",
                "Sem 4: Dissertation Thesis & Patent Phase-2 (Viva Voce Examination)."
            ]
        },
        phd: {
            title: "Doctor of Philosophy (Ph.D.) - CSE",
            desc: "Designed to prepare pioneering researchers and academic professionals. Scholars target SCI/Scopus journal publications.",
            credits: "12 Credits (Coursework Pre-requisites)",
            subjects: [
                "Course 1: Research Methodology & Computer Ethics.",
                "Course 2: Advanced Literature Review Survey Paper.",
                "Course 3: Elective (Parallel Computing, Distributed Networks, Cryptology, Image Models).",
                "Thesis Requirements: Minimum 2 Scopus/SCI high-impact journal publications + national/international patent filings prior to final viva."
            ]
        }
    };

    // Syllabus Modals logic
    document.querySelectorAll('.syllabus-trigger').forEach(btn => {
        btn.addEventListener('click', () => {
            const program = btn.getAttribute('data-program');
            const data = syllabusDb[program];
            if (!data) return;

            const modalTitle = document.getElementById('syllabus-modal-title');
            const modalBody = document.getElementById('syllabus-modal-body');

            modalTitle.innerText = `Curriculum Outline: ${data.title}`;
            modalBody.innerHTML = `
                <div style="margin-bottom: 20px;">
                    <p style="font-size:1.02rem; color:var(--text-dark); line-height: 1.6; margin-bottom: 8px;">${data.desc}</p>
                    <span class="badge" style="background-color:rgba(29, 78, 216, 0.1); color:var(--brand-blue); font-weight:700; padding:6px 12px; border-radius:4px; display:inline-block; font-size:0.85rem;">Credits Parameters: ${data.credits}</span>
                </div>
                <h4 style="margin-bottom: 12px; border-bottom: 2px solid var(--border-color); padding-bottom: 6px;">Structure of Core Subjects</h4>
                <div style="display:flex; flex-direction:column; gap:12px;">
                    ${data.subjects.map(sub => `
                        <div style="background-color:var(--bg-light); border-left: 4px solid var(--brand-blue); padding:10px 14px; border-radius: 0 var(--radius-sm) var(--radius-sm) 0;">
                            <p style="font-size:0.9rem; color:var(--text-dark); font-weight:600; margin:0; line-height: 1.4;">${sub}</p>
                        </div>
                    `).join('')}
                </div>
                <div class="map-footer-btn" style="margin-top:24px; padding:0;">
                    <a href="#resources" class="btn btn-primary btn-full" id="close-and-dl" onclick="document.querySelectorAll('.modal.active').forEach(modal => modal.classList.remove('active')); document.getElementById('modal-overlay').classList.remove('active'); document.body.style.overflow = '';">Navigate to Download Center</a>
                </div>
            `;

            openModal('syllabus-modal');
        });
    });

    /* ==========================================================================
       10. TESTIMONIALS SLIDER CAROUSEL
       ========================================================================== */
    const testimonialSlides = document.querySelectorAll('.testimonial-slide');
    const sliderPrev = document.getElementById('slider-prev');
    const sliderNext = document.getElementById('slider-next');
    
    let sliderIndex = 0;
    let sliderInterval = null;

    const showSlide = (idx) => {
        testimonialSlides.forEach(slide => slide.classList.remove('active'));
        
        sliderIndex = (idx + testimonialSlides.length) % testimonialSlides.length;
        testimonialSlides[sliderIndex].classList.add('active');
    };

    const nextSlide = () => showSlide(sliderIndex + 1);
    const prevSlide = () => showSlide(sliderIndex - 1);

    const startSliderAuto = () => {
        clearInterval(sliderInterval);
        sliderInterval = setInterval(nextSlide, 6000);
    };

    sliderPrev.addEventListener('click', () => {
        prevSlide();
        startSliderAuto();
    });

    sliderNext.addEventListener('click', () => {
        nextSlide();
        startSliderAuto();
    });

    startSliderAuto();

    /* ==========================================================================
       11. DOWNLOAD SIMULATOR
       ========================================================================== */
    const downloadBtns = document.querySelectorAll('.btn-download');

    downloadBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('loading') || btn.classList.contains('success')) return;

            const originalText = btn.querySelector('.dl-text').innerText;
            const progress = btn.querySelector('.dl-progress-bar');
            
            btn.classList.add('loading');
            btn.style.pointerEvents = 'none';

            let count = 0;
            const step = () => {
                count += Math.floor(Math.random() * 12) + 4;
                if (count > 100) count = 100;
                
                progress.style.width = `${count}%`;
                btn.querySelector('.dl-text').innerText = `Syncing ${count}%...`;

                if (count < 100) {
                    setTimeout(step, 80 + Math.random() * 80);
                } else {
                    // Success State
                    btn.classList.remove('loading');
                    btn.classList.add('success');
                    btn.querySelector('.dl-text').innerText = 'Downloaded';
                    showToast(`${btn.getAttribute('aria-label').replace('Download ', '')} successfully downloaded!`, 'success');
                    
                    // Reset back to download state after 5 seconds
                    setTimeout(() => {
                        btn.classList.remove('success');
                        btn.style.pointerEvents = '';
                        progress.style.width = '0%';
                        btn.querySelector('.dl-text').innerText = originalText;
                    }, 5000);
                }
            };

            step();
        });
    });

    /* ==========================================================================
       12. VALIDATION ENQUIRY & EVENTS FORMS
       ========================================================================== */
    
    // Check utilities
    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    // Generic form visual error control
    const toggleInputError = (inputNode, errorNode, state) => {
        const parent = inputNode.closest('.form-group');
        if (state) {
            parent.classList.add('invalid');
            errorNode.style.display = 'block';
        } else {
            parent.classList.remove('invalid');
            errorNode.style.display = 'none';
        }
    };

    // Main Contact/Enquiry Form Validation
    const contactForm = document.getElementById('contact-form');
    const contactSubmit = document.getElementById('contact-submit-btn');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (contactSubmit.classList.contains('loading')) return;

        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const subjectInput = document.getElementById('contact-subject');
        const messageInput = document.getElementById('contact-message');

        const nameError = document.getElementById('name-error');
        const emailError = document.getElementById('email-error');
        const subjectError = document.getElementById('subject-error');
        const messageError = document.getElementById('message-error');

        let isValid = true;

        // Validation Rules
        if (!nameInput.value.trim()) {
            toggleInputError(nameInput, nameError, true);
            isValid = false;
        } else {
            toggleInputError(nameInput, nameError, false);
        }

        if (!emailInput.value.trim() || !validateEmail(emailInput.value)) {
            toggleInputError(emailInput, emailError, true);
            isValid = false;
        } else {
            toggleInputError(emailInput, emailError, false);
        }

        if (!subjectInput.value) {
            toggleInputError(subjectInput, subjectError, true);
            isValid = false;
        } else {
            toggleInputError(subjectInput, subjectError, false);
        }

        if (!messageInput.value.trim()) {
            toggleInputError(messageInput, messageError, true);
            isValid = false;
        } else {
            toggleInputError(messageInput, messageError, false);
        }

        if (!isValid) {
            showToast('Please correct the highlighted form errors.', 'error');
            return;
        }

        // Simulated AJAX Request
        contactSubmit.classList.add('loading');
        contactSubmit.disabled = true;

        setTimeout(() => {
            contactSubmit.classList.remove('loading');
            contactSubmit.disabled = false;
            showToast('Your admission enquiry has been submitted. Our admin will contact you!', 'success');
            contactForm.reset();
        }, 1800);
    });

    // Clear validation highlights on input/focus changes
    contactForm.querySelectorAll('input, select, textarea').forEach(input => {
        input.addEventListener('input', () => {
            const parent = input.closest('.form-group');
            if (parent.classList.contains('invalid')) {
                parent.classList.remove('invalid');
                const error = parent.querySelector('.error-msg');
                if (error) error.style.display = 'none';
            }
        });
    });

    // Event registration modals trigger & validation
    const regEventName = document.getElementById('reg-event-name');
    const eventRegForm = document.getElementById('event-reg-form');
    let targetEventKey = '';

    document.querySelectorAll('.btn-register').forEach(btn => {
        btn.addEventListener('click', () => {
            targetEventKey = btn.getAttribute('data-event');
            regEventName.innerText = targetEventKey;
            
            // Clean dynamic registration inputs
            eventRegForm.reset();
            eventRegForm.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('invalid'));
            eventRegForm.querySelectorAll('.error-msg').forEach(err => err.style.display = 'none');

            openModal('event-reg-modal');
        });
    });

    eventRegForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('reg-name');
        const roll = document.getElementById('reg-roll');
        const email = document.getElementById('reg-email');

        const nameErr = document.getElementById('reg-name-error');
        const rollErr = document.getElementById('reg-roll-error');
        const emailErr = document.getElementById('reg-email-error');

        let isValid = true;

        if (!name.value.trim()) {
            toggleInputError(name, nameErr, true);
            isValid = false;
        } else {
            toggleInputError(name, nameErr, false);
        }

        if (!roll.value.trim()) {
            toggleInputError(roll, rollErr, true);
            isValid = false;
        } else {
            toggleInputError(roll, rollErr, false);
        }

        if (!email.value.trim() || !validateEmail(email.value)) {
            toggleInputError(email, emailErr, true);
            isValid = false;
        } else {
            toggleInputError(email, emailErr, false);
        }

        if (!isValid) return;

        // Success State
        const modal = document.getElementById('event-reg-modal');
        closeModal(modal);
        
        showToast(`Registered successfully for "${targetEventKey}"! Confirmation sent to email.`, 'success');
    });

    eventRegForm.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            const parent = input.closest('.form-group');
            if (parent.classList.contains('invalid')) {
                parent.classList.remove('invalid');
                const error = parent.querySelector('.error-msg');
                if (error) error.style.display = 'none';
            }
        });
    });

    /* ==========================================================================
       13. ADMIN DASHBOARD — STATE MANAGEMENT & CRUD OPERATIONS
       ========================================================================== */

    const STORAGE_KEY_ACH = 'cse_dept_achievements';
    const STORAGE_KEY_GAL = 'cse_dept_gallery';

    // Seed data shown when localStorage is empty
    const seedAchievements = [
        {
            id: 'ach-seed-1',
            title: 'Smart India Hackathon 2026 — Grand Finalists',
            category: 'Academic',
            date: '2026-03-15',
            description: 'Team AlphaCoders from our CSE department qualified for the Grand Finale of Smart India Hackathon 2026, presenting an innovative AI-powered rural healthcare solution.',
            recipients: 'Rohan M., Shreya K., Preeti S.',
            tags: ['Grand Finale', 'Innovation Award'],
            image: '',
            targetGrid: 'achievements'
        },
        {
            id: 'ach-seed-2',
            title: 'ACM-ICPC Asia Regional Qualifiers — Rank 47',
            category: 'Academic',
            date: '2025-12-08',
            description: 'Our competitive programming team secured Rank 47 nationally in the ACM-ICPC Asia Regional Qualifiers, demonstrating exceptional algorithmic problem-solving skills.',
            recipients: 'Aditya V., Nikhil P., Kavya R.',
            tags: ['Rank 47', 'Competitive Programming'],
            image: '',
            targetGrid: 'achievements'
        },
        {
            id: 'ach-seed-3',
            title: 'Inter-College Cricket Championship Victory',
            category: 'Sports',
            date: '2026-01-22',
            description: 'CSE department cricket team won the Inter-College Cricket Championship, showcasing remarkable sportsmanship and team cohesion.',
            recipients: 'Department Cricket Team',
            tags: ['Champions', 'Sports Excellence'],
            image: '',
            targetGrid: 'achievements'
        }
    ];

    const seedGallery = [
        {
            id: 'gal-seed-1',
            title: 'AI & Deep Learning Laboratory',
            category: 'Workshops',
            date: '2026-04-10',
            description: 'State-of-the-art AI lab with 60 NVIDIA RTX 4080 workstations for cutting-edge deep learning research.',
            recipients: '',
            tags: ['Infrastructure'],
            image: '',
            targetGrid: 'gallery'
        },
        {
            id: 'gal-seed-2',
            title: 'Annual Tech Fest — CodeStorm 2026',
            category: 'Cultural',
            date: '2026-02-18',
            description: 'Highlights from CodeStorm 2026 — our annual technical festival featuring coding competitions, hackathons, and star tech talks.',
            recipients: '',
            tags: ['Tech Fest'],
            image: '',
            targetGrid: 'gallery'
        },
        {
            id: 'gal-seed-3',
            title: 'NVIDIA Generative AI Workshop',
            category: 'Workshops',
            date: '2026-05-05',
            description: 'Three-day hands-on workshop on Generative AI and LLMs in collaboration with NVIDIA Deep Learning Institute.',
            recipients: '',
            tags: ['Workshop', 'NVIDIA DLI'],
            image: '',
            targetGrid: 'gallery'
        }
    ];

    // Load / save helpers
    const loadStore = (key, defaults) => {
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (_) {}
        return JSON.parse(JSON.stringify(defaults));
    };

    const saveStore = (key, data) => {
        try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
    };

    let achData = loadStore(STORAGE_KEY_ACH, seedAchievements);
    let galData = loadStore(STORAGE_KEY_GAL, seedGallery);

    // Category → hue for auto-generated placeholder images
    const catHue = { Academic: 220, Placements: 160, Sports: 35, Research: 280, Workshops: 190, Cultural: 330 };

    const makePlaceholder = (title, hue = 220) => {
        const ini = title.trim().split(/\s+/).slice(0, 2).map(w => w[0].toUpperCase()).join('');
        const short = title.length > 28 ? title.substring(0, 28) + '…' : title;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
            <rect width="400" height="240" fill="hsl(${hue},55%,93%)"/>
            <rect x="0" y="0" width="400" height="6" fill="hsl(${hue},60%,55%)"/>
            <text x="200" y="115" font-family="Arial,sans-serif" font-size="52" font-weight="bold"
                fill="hsl(${hue},50%,42%)" text-anchor="middle">${ini}</text>
            <text x="200" y="150" font-family="Arial,sans-serif" font-size="13"
                fill="hsl(${hue},30%,52%)" text-anchor="middle">${short}</text>
        </svg>`;
        return 'data:image/svg+xml,' + encodeURIComponent(svg);
    };

    const fmtDate = (ds) => {
        if (!ds) return '';
        const d = new Date(ds + 'T00:00:00');
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    // ── Render public Achievements grid ──────────────────────────────────────
    const renderAchGrid = () => {
        const grid = document.getElementById('achievements-grid');
        if (!grid) return;
        if (!achData.length) {
            grid.innerHTML = `<div class="empty-state"><span class="empty-icon">🏆</span><p>No achievements published yet. Use the Admin Portal to add one.</p></div>`;
            return;
        }
        grid.innerHTML = achData.map(item => {
            const img = item.image || makePlaceholder(item.title, catHue[item.category] || 220);
            const tags = (item.tags || []).map(t => `<span class="ach-tag">${t}</span>`).join('');
            return `<div class="ach-card">
                <div class="ach-card-img"><img src="${img}" alt="${item.title}" loading="lazy"></div>
                <div class="ach-card-body">
                    <span class="inv-cat-badge">${item.category}</span>
                    <h4>${item.title}</h4>
                    <p>${item.description}</p>
                    ${item.recipients ? `<span style="font-size:.82rem;color:var(--brand-blue);font-weight:600;">🎓 ${item.recipients}</span>` : ''}
                </div>
                <div class="ach-card-footer">
                    <span class="ach-date">📅 ${fmtDate(item.date)}</span>
                    <div class="ach-tags-row">${tags}</div>
                </div>
            </div>`;
        }).join('');
    };

    // ── Render public Gallery grid ────────────────────────────────────────────
    const renderGalGrid = () => {
        const grid = document.getElementById('gallery-grid');
        if (!grid) return;
        if (!galData.length) {
            grid.innerHTML = `<div class="empty-state"><span class="empty-icon">📷</span><p>No gallery photos yet. Use the Admin Portal to upload one.</p></div>`;
            return;
        }
        grid.innerHTML = galData.map(item => {
            const img = item.image || makePlaceholder(item.title, catHue[item.category] || 200);
            return `<div class="gal-card">
                <div class="gal-card-img"><img src="${img}" alt="${item.title}" loading="lazy"></div>
                <div class="gal-card-overlay">
                    <h5>${item.title}</h5>
                    <span>${item.category} • ${fmtDate(item.date)}</span>
                </div>
            </div>`;
        }).join('');
    };

    // ── Update stat counters inside admin modal ───────────────────────────────
    const updateAdminStats = () => {
        const el1 = document.getElementById('stat-total-laurels');
        const el2 = document.getElementById('stat-total-snaps');
        if (el1) el1.textContent = achData.length;
        if (el2) el2.textContent = galData.length;
    };

    // ── Render the inventory list inside admin panel ──────────────────────────
    const renderInventory = (q = '') => {
        const list = document.getElementById('admin-inventory-list');
        if (!list) return;
        const all = [...achData, ...galData];
        const ql = q.toLowerCase();
        const rows = q ? all.filter(x => x.title.toLowerCase().includes(ql) || x.category.toLowerCase().includes(ql)) : all;

        if (!rows.length) {
            list.innerHTML = `<div class="empty-state" style="padding:32px 16px"><span class="empty-icon">📂</span><p>No matching assets.</p></div>`;
            return;
        }
        list.innerHTML = rows.map(item => {
            const img = item.image || makePlaceholder(item.title, catHue[item.category] || 220);
            const label = item.targetGrid === 'achievements' ? 'Achievement' : 'Gallery';
            return `<div class="inv-card" data-id="${item.id}">
                <div class="inv-card-img"><img src="${img}" alt="${item.title}"></div>
                <div class="inv-card-body">
                    <h5>${item.title}</h5>
                    <div class="inv-card-meta">
                        <span class="inv-cat-badge">${item.category}</span>
                        <span class="inv-grid-badge">${label}</span>
                        <span class="inv-date">${fmtDate(item.date)}</span>
                    </div>
                    <div class="inv-card-actions">
                        <button class="inv-btn inv-btn-edit" data-edit="${item.id}">✏ Edit</button>
                        <button class="inv-btn inv-btn-delete" data-del="${item.id}">🗑 Delete</button>
                    </div>
                </div>
            </div>`;
        }).join('');

        list.querySelectorAll('.inv-btn-edit').forEach(b => b.addEventListener('click', () => adminEdit(b.dataset.edit)));
        list.querySelectorAll('.inv-btn-delete').forEach(b => b.addEventListener('click', () => adminDelete(b.dataset.del)));
    };

    // ── Find item ─────────────────────────────────────────────────────────────
    const findAsset = id => {
        return achData.find(x => x.id === id) || galData.find(x => x.id === id) || null;
    };

    // ── Refresh everything ────────────────────────────────────────────────────
    const refreshAll = () => {
        renderAchGrid();
        renderGalGrid();
        updateAdminStats();
        renderInventory(document.getElementById('admin-inv-search')?.value || '');
    };

    // ── Image upload state ────────────────────────────────────────────────────
    let uploadedImg = '';

    const dropZone   = document.getElementById('drag-drop-zone');
    const fileInput  = document.getElementById('admin-file-input');
    const prevCont   = document.getElementById('dd-preview-container');
    const prevImg    = document.getElementById('dd-preview-img');
    const removePrev = document.getElementById('btn-remove-preview');
    const ddInstr    = document.querySelector('.dd-instructions');

    const showPreview = (src) => {
        uploadedImg = src;
        if (prevImg) prevImg.src = src;
        if (prevCont) prevCont.style.display = 'block';
        if (ddInstr)  ddInstr.style.display  = 'none';
    };

    const clearPreview = () => {
        uploadedImg = '';
        if (prevCont) prevCont.style.display = 'none';
        if (ddInstr)  ddInstr.style.display  = 'flex';
        if (fileInput) fileInput.value = '';
        if (prevImg) prevImg.src = '';
    };

    const handleFile = (file) => {
        if (!file || !file.type.startsWith('image/')) { showToast('Please select a valid image file.', 'error'); return; }
        if (file.size > 2 * 1024 * 1024) { showToast('Image exceeds 2MB limit.', 'error'); return; }
        const reader = new FileReader();
        reader.onload = e => showPreview(e.target.result);
        reader.readAsDataURL(file);
    };

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', e => { if (!e.target.closest('.btn-remove-preview')) fileInput.click(); });
        ['dragenter','dragover'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add('drag-over'); }));
        ['dragleave','drop'].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove('drag-over'); }));
        dropZone.addEventListener('drop', e => { if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
        fileInput.addEventListener('change', e => { if (e.target.files[0]) handleFile(e.target.files[0]); });
        if (removePrev) removePrev.addEventListener('click', e => { e.stopPropagation(); clearPreview(); });
    }

    // ── Admin form submission ─────────────────────────────────────────────────
    const adminForm   = document.getElementById('admin-upload-form');
    const adminSubBtn = document.getElementById('admin-submit-btn');
    const adminCancel = document.getElementById('admin-cancel-edit');

    const resetAdminForm = () => {
        if (adminForm) adminForm.reset();
        const editId = document.getElementById('admin-edit-id');
        if (editId) editId.value = '';
        clearPreview();
        const title = document.getElementById('admin-form-title');
        if (title) title.textContent = 'Upload & Create New Asset';
        const btnTxt = adminSubBtn ? adminSubBtn.querySelector('.btn-text') : null;
        if (btnTxt) btnTxt.textContent = 'Publish to Public Grid';
        if (adminCancel) adminCancel.style.display = 'none';
        if (adminForm) {
            adminForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('invalid'));
            adminForm.querySelectorAll('.error-msg').forEach(e => e.style.display = 'none');
        }
    };

    const adminEdit = (id) => {
        const item = findAsset(id);
        if (!item) return;
        const get = sel => document.getElementById(sel);
        get('admin-edit-id').value  = item.id;
        get('admin-title').value    = item.title;
        get('admin-category').value = item.category;
        get('admin-date').value     = item.date;
        get('admin-tags').value     = (item.tags || []).join(', ');
        get('admin-desc').value     = item.description;
        get('admin-recipient').value = item.recipients || '';
        document.querySelectorAll('input[name="admin-target-grid"]').forEach(r => r.checked = r.value === item.targetGrid);
        if (item.image) showPreview(item.image); else clearPreview();
        const title = get('admin-form-title');
        if (title) title.textContent = 'Edit Asset Details';
        const btnTxt = adminSubBtn ? adminSubBtn.querySelector('.btn-text') : null;
        if (btnTxt) btnTxt.textContent = 'Update Asset';
        if (adminCancel) adminCancel.style.display = 'block';
        const formBox = document.querySelector('.admin-form-box');
        if (formBox) formBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const adminDelete = (id) => {
        if (!confirm('Permanently remove this asset from all grids?')) return;
        achData = achData.filter(x => x.id !== id);
        galData = galData.filter(x => x.id !== id);
        saveStore(STORAGE_KEY_ACH, achData);
        saveStore(STORAGE_KEY_GAL, galData);
        refreshAll();
        showToast('Asset removed successfully.', 'success');
    };

    if (adminCancel) adminCancel.addEventListener('click', resetAdminForm);

    if (adminForm) {
        adminForm.addEventListener('submit', e => {
            e.preventDefault();
            if (adminSubBtn && adminSubBtn.classList.contains('loading')) return;

            const g = id => document.getElementById(id);
            const editId    = g('admin-edit-id').value;
            const title     = g('admin-title').value.trim();
            const category  = g('admin-category').value;
            const date      = g('admin-date').value;
            const tagsRaw   = g('admin-tags').value;
            const desc      = g('admin-desc').value.trim();
            const recipient = g('admin-recipient').value.trim();
            const targetGrid = (document.querySelector('input[name="admin-target-grid"]:checked') || {}).value || 'achievements';

            // Validate
            let ok = true;
            const check = (val, inpId, errId) => {
                const err = g(errId);
                if (!val) { toggleInputError(g(inpId), err, true); ok = false; }
                else       { toggleInputError(g(inpId), err, false); }
            };
            check(title,    'admin-title',    'admin-title-error');
            check(category, 'admin-category', 'admin-category-error');
            check(date,     'admin-date',     'admin-date-error');
            check(desc,     'admin-desc',     'admin-desc-error');
            if (!ok) { showToast('Please fill all required fields.', 'error'); return; }

            if (adminSubBtn) adminSubBtn.classList.add('loading');

            setTimeout(() => {
                const asset = {
                    id: editId || ('asset-' + Date.now()),
                    title, category, date,
                    description: desc,
                    recipients: recipient,
                    tags: tagsRaw.split(',').map(t => t.trim()).filter(Boolean),
                    image: uploadedImg,
                    targetGrid
                };

                // Remove old version if editing
                if (editId) {
                    achData = achData.filter(x => x.id !== editId);
                    galData = galData.filter(x => x.id !== editId);
                }

                if (targetGrid === 'achievements') achData.unshift(asset);
                else galData.unshift(asset);

                saveStore(STORAGE_KEY_ACH, achData);
                saveStore(STORAGE_KEY_GAL, galData);
                refreshAll();
                resetAdminForm();
                if (adminSubBtn) adminSubBtn.classList.remove('loading');
                showToast(editId ? 'Asset updated!' : 'Published to public grid!', 'success');
            }, 700);
        });

        // Live clear validation
        adminForm.querySelectorAll('input, select, textarea').forEach(inp => {
            inp.addEventListener('input', () => {
                const p = inp.closest('.form-group');
                if (p && p.classList.contains('invalid')) {
                    p.classList.remove('invalid');
                    const err = p.querySelector('.error-msg');
                    if (err) err.style.display = 'none';
                }
            });
        });
    }

    // ── Inventory search ──────────────────────────────────────────────────────
    const invSearch = document.getElementById('admin-inv-search');
    if (invSearch) invSearch.addEventListener('input', () => renderInventory(invSearch.value));

    // ── Admin trigger button ──────────────────────────────────────────────────
    const adminTrigger = document.getElementById('admin-trigger');
    if (adminTrigger) {
        adminTrigger.addEventListener('click', () => {
            resetAdminForm();
            updateAdminStats();
            renderInventory();
            openModal('admin-modal');
        });
    }

    // ── Init public grids on page load ────────────────────────────────────────
    renderAchGrid();
    renderGalGrid();

});
