/* ==========================================================================
   ALEX RIVERA - MAIN JAVASCRIPT ARCHITECTURE
   Lenis Smooth Scroll, GSAP 3, ScrollTrigger, SplitType, Micro-Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // ------------------------------------------------------------------------
  // 1. Register GSAP Plugins & Initialize Lenis Smooth Scroll
  // ------------------------------------------------------------------------
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 2,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  // ------------------------------------------------------------------------
  // 1b. Top Reading Progress Indicator GSAP ScrollTrigger
  // ------------------------------------------------------------------------
  gsap.to('#scrollProgressBar', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.2
    }
  });

  // ------------------------------------------------------------------------
  // 1c. Ambient Glow Orbs Multi-Layer Parallax
  // ------------------------------------------------------------------------
  gsap.to('#orb1', {
    yPercent: 35,
    xPercent: 15,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1
    }
  });

  gsap.to('#orb2', {
    yPercent: -35,
    xPercent: -15,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1
    }
  });

  // ------------------------------------------------------------------------
  // 2. Custom Interactive Follower Cursor
  // ------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  // Track mouse position
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot follows cursor immediately
    gsap.set(cursorDot, { x: mouseX, y: mouseY });
  });

  // Smooth lerp for ring follower
  gsap.ticker.add(() => {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    gsap.set(cursorRing, { x: ringX, y: ringY });
  });

  // Interactive Cursor Hover Scaling
  const interactiveElements = document.querySelectorAll('a, button, .magnetic-target, .glass-card, .project-card, .process-step');
  
  interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hovering-interactive');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovering-interactive');
    });
  });

  // ------------------------------------------------------------------------
  // 3. Preloader & Hero Entrance Timeline
  // ------------------------------------------------------------------------
  const preloader = document.getElementById('preloader');
  const preloaderCounter = document.getElementById('preloaderCounter');
  const preloaderBar = document.getElementById('preloaderBar');

  let progress = { value: 0 };

  const preloaderTL = gsap.timeline({
    onComplete: () => {
      gsap.to(preloader, {
        yPercent: -100,
        duration: 0.8,
        ease: 'power4.inOut',
        onComplete: () => {
          preloader.style.display = 'none';
          initHeroAnimations();
        }
      });
    }
  });

  preloaderTL.to(progress, {
    value: 100,
    duration: 1.5,
    ease: 'power2.inOut',
    onUpdate: () => {
      const val = Math.round(progress.value);
      preloaderCounter.textContent = `${val}%`;
      preloaderBar.style.width = `${val}%`;
    }
  });

  // ------------------------------------------------------------------------
  // 4. Hero Section Entrance & SplitText Animation
  // ------------------------------------------------------------------------
  function initHeroAnimations() {
    // Split Title into Words/Chars using SplitType
    const heroTitleSplit = new SplitType('#heroTitle', { types: 'words, chars' });

    const heroTL = gsap.timeline();

    // Reveal Nav Header
    heroTL.from('#mainHeader', {
      y: -50,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out'
    });

    // Reveal Hero Badge
    heroTL.from('.hero-content .badge', {
      opacity: 0,
      y: 20,
      duration: 0.5,
      ease: 'power3.out'
    }, '-=0.4');

    // Stagger reveal Title Chars
    heroTL.from(heroTitleSplit.chars, {
      opacity: 0,
      y: 40,
      rotateX: -45,
      stagger: 0.02,
      duration: 0.7,
      ease: 'back.out(1.7)'
    }, '-=0.3');

    // Reveal Subtitle
    heroTL.from('#heroSubtitle', {
      opacity: 0,
      y: 20,
      duration: 0.6,
      ease: 'power3.out'
    }, '-=0.4');

    // Reveal Badges & CTAs
    heroTL.from('.hero-badges-row .project-tag', {
      opacity: 0,
      scale: 0.8,
      stagger: 0.1,
      duration: 0.5,
      ease: 'back.out(1.5)'
    }, '-=0.3');

    heroTL.from('.hero-cta-group .magnetic-btn', {
      opacity: 0,
      y: 20,
      stagger: 0.15,
      duration: 0.6,
      ease: 'power3.out'
    }, '-=0.3');

    // Reveal 3D Tilt Card Graphic
    heroTL.from('#heroTiltCard', {
      opacity: 0,
      scale: 0.8,
      rotateY: 15,
      duration: 1,
      ease: 'power4.out'
    }, '-=0.8');
  }

  // ------------------------------------------------------------------------
  // 5. Interactive 3D Card Tilt Physics
  // ------------------------------------------------------------------------
  const tiltCard = document.getElementById('heroTiltCard');

  if (tiltCard) {
    tiltCard.addEventListener('mousemove', (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = e.clientX - rect.left; // mouse x relative to card
      const y = e.clientY - rect.top;  // mouse y relative to card
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -12; // tilt angle X
      const rotateY = ((x - centerX) / centerX) * 12;  // tilt angle Y

      gsap.to(tiltCard, {
        rotateX: rotateX,
        rotateY: rotateY,
        duration: 0.5,
        ease: 'power2.out'
      });
    });

    tiltCard.addEventListener('mouseleave', () => {
      gsap.to(tiltCard, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.8,
        ease: 'power3.out'
      });
    });
  }

  // ------------------------------------------------------------------------
  // 6. Magnetic Buttons Effect
  // ------------------------------------------------------------------------
  const magneticTargets = document.querySelectorAll('.magnetic-target');

  magneticTargets.forEach((target) => {
    target.addEventListener('mousemove', (e) => {
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(target, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: 'power2.out'
      });
    });

    target.addEventListener('mouseleave', () => {
      gsap.to(target, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.4)'
      });
    });
  });

  // ------------------------------------------------------------------------
  // 7. Navbar Scroll State & Mobile Menu Toggle
  // ------------------------------------------------------------------------
  const header = document.getElementById('mainHeader');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile Menu Navigation Overlay
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileToggle && mobileOverlay) {
    let isMenuOpen = false;

    mobileToggle.addEventListener('click', () => {
      isMenuOpen = !isMenuOpen;
      
      if (isMenuOpen) {
        mobileOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        gsap.from('.mobile-nav-links li', {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.5,
          ease: 'power3.out'
        });
      } else {
        mobileOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        isMenuOpen = false;
        mobileOverlay.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. About Section Text Highlight Scrub Animation
  // ------------------------------------------------------------------------
  const aboutText = document.getElementById('aboutScrubText');

  if (aboutText) {
    const aboutSplit = new SplitType(aboutText, { types: 'words' });

    gsap.from(aboutSplit.words, {
      color: 'rgba(255, 255, 255, 0.15)',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '#about',
        start: 'top 75%',
        end: 'top 25%',
        scrub: 0.5
      }
    });

    // Animate Engineering Cards Stagger
    gsap.from('.about-cards-grid .glass-card', {
      y: 60,
      opacity: 0,
      stagger: 0.2,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.about-cards-grid',
        start: 'top 80%'
      }
    });
  }

  // ------------------------------------------------------------------------
  // 8b. Three.js 3D Circle Sphere Mesh & GSAP ScrollTrigger Integration
  // ------------------------------------------------------------------------
  const canvas3d = document.getElementById('circle3dCanvas');
  const canvas3dWrapper = document.getElementById('canvas3dWrapper');

  if (canvas3d && canvas3dWrapper && typeof THREE !== 'undefined') {
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas3d,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas3dWrapper.clientWidth, canvas3dWrapper.clientHeight);

    // Create Main 3D Object Group
    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    // 1. Outer Wireframe Sphere
    const outerGeo = new THREE.IcosahedronGeometry(1.8, 4);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    sphereGroup.add(outerMesh);

    // 2. Inner Glowing Core Sphere
    const innerGeo = new THREE.IcosahedronGeometry(1.15, 3);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x7f53ac,
      roughness: 0.25,
      metalness: 0.85,
      wireframe: false,
      emissive: 0x3b1c6d,
      emissiveIntensity: 0.6
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    sphereGroup.add(innerMesh);

    // 3. Orbiting Particle Cloud Shell
    const particleCount = 1100;
    const particlesGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.3 + (Math.random() - 0.5) * 0.45;

      positions[i] = r * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = r * Math.cos(phi);
    }

    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particlesMat = new THREE.PointsMaterial({
      color: 0x00f5a0,
      size: 0.035,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(particlesGeo, particlesMat);
    sphereGroup.add(particleSystem);

    // Scene Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x00f2fe, 3, 50);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x7f53ac, 3, 50);
    pointLight2.position.set(-5, -5, -5);
    scene.add(pointLight2);

    // Mouse Inertia Tilt Tracking
    let targetRotX = 0;
    let targetRotY = 0;

    canvas3dWrapper.addEventListener('mousemove', (e) => {
      const rect = canvas3dWrapper.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      targetRotX = y * 1.5;
      targetRotY = x * 1.5;
    });

    canvas3dWrapper.addEventListener('mouseleave', () => {
      targetRotX = 0;
      targetRotY = 0;
    });

    // Render Loop
    function animateThree() {
      requestAnimationFrame(animateThree);

      // Continuous Idle Spin
      sphereGroup.rotation.y += 0.005;
      particleSystem.rotation.y -= 0.003;

      // Mouse Inertia Interpolation
      sphereGroup.rotation.x += (targetRotX - sphereGroup.rotation.x) * 0.06;
      sphereGroup.rotation.z += (targetRotY - sphereGroup.rotation.z) * 0.06;

      renderer.render(scene, camera);
    }
    animateThree();

    // GSAP ScrollTrigger 3D Sphere Animation Timeline
    const sphereTL = gsap.timeline({
      scrollTrigger: {
        trigger: '#sphere3dSection',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8
      }
    });

    sphereTL.to(sphereGroup.rotation, {
      x: Math.PI * 2,
      y: Math.PI * 3,
      ease: 'none'
    }, 0);

    sphereTL.to(sphereGroup.scale, {
      x: 1.25,
      y: 1.25,
      z: 1.25,
      ease: 'power1.inOut'
    }, 0);

    sphereTL.to(outerMat, {
      opacity: 0.85,
      ease: 'power1.inOut'
    }, 0);

    // Window Resize Handler
    window.addEventListener('resize', () => {
      const width = canvas3dWrapper.clientWidth;
      const height = canvas3dWrapper.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
  }

  // ------------------------------------------------------------------------
  // 9. Selected Works / Pinned Layered Stacking Animation
  // ------------------------------------------------------------------------
  const projectCards = document.querySelectorAll('.project-card');

  projectCards.forEach((card, index) => {
    if (index < projectCards.length - 1) {
      gsap.to(card, {
        scale: 0.9,
        y: -25,
        opacity: 0.35,
        filter: 'blur(8px)',
        ease: 'none',
        scrollTrigger: {
          trigger: projectCards[index + 1],
          start: 'top 80%',
          end: 'top 25%',
          scrub: true
        }
      });
    }
  });

  // Parallax Thumbnail Hover Effect
  projectCards.forEach((card) => {
    const img = card.querySelector('.project-img');
    
    if (img) {
      gsap.to(img, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    }
  });

  // ------------------------------------------------------------------------
  // 10. Impact Stats Numerical Counter Animation
  // ------------------------------------------------------------------------
  const statNumbers = document.querySelectorAll('.stat-number');

  statNumbers.forEach((stat) => {
    const targetVal = parseInt(stat.getAttribute('data-target'), 10);
    const suffix = stat.textContent.replace(/[0-9]/g, '');

    ScrollTrigger.create({
      trigger: stat,
      start: 'top 85%',
      onEnter: () => {
        gsap.to({ count: 0 }, {
          count: targetVal,
          duration: 2,
          ease: 'power2.out',
          onUpdate: function () {
            stat.textContent = Math.floor(this.targets()[0].count) + suffix;
          }
        });
      },
      once: true
    });
  });

  // ------------------------------------------------------------------------
  // 11. Workflow Process Steps Stagger Reveal
  // ------------------------------------------------------------------------
  gsap.from('.process-step', {
    y: 40,
    opacity: 0,
    stagger: 0.15,
    duration: 0.7,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.process-grid',
      start: 'top 80%'
    }
  });

  // ------------------------------------------------------------------------
  // 12. Contact Form & Toast Notification Handler
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const toastMsg = document.getElementById('toastMsg');
  const toastText = document.getElementById('toastText');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('nameInput').value.trim();
      const email = document.getElementById('emailInput').value.trim();
      const message = document.getElementById('messageInput').value.trim();

      if (!name || !email || !message) {
        showToast('Please fill out all required fields.', true);
        return;
      }

      // Submit State UI Feedback
      submitBtn.innerHTML = `<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
      submitBtn.style.pointerEvents = 'none';

      setTimeout(() => {
        showToast(`Thank you, ${name}! Your message has been sent successfully.`, false);
        contactForm.reset();

        submitBtn.innerHTML = `<span>Send Message</span> <i class="fa-solid fa-paper-plane"></i>`;
        submitBtn.style.pointerEvents = 'auto';
      }, 1200);
    });
  }

  function showToast(message, isError = false) {
    toastText.textContent = message;
    
    if (isError) {
      toastMsg.style.borderColor = '#ff4d4d';
    } else {
      toastMsg.style.borderColor = 'var(--accent-emerald)';
    }

    toastMsg.classList.add('show');

    setTimeout(() => {
      toastMsg.classList.remove('show');
    }, 4000);
  }

  // ------------------------------------------------------------------------
  // 13. Dynamic Real-Time Clock & Scroll to Top
  // ------------------------------------------------------------------------
  const localTimeText = document.getElementById('localTimeText');

  function updateLocalClock() {
    if (!localTimeText) return;

    const now = new Date();
    // Format for San Francisco / UTC-7
    const options = {
      timeZone: 'America/Los_Angeles',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    
    const timeStr = new Intl.DateTimeFormat('en-US', options).format(now);
    localTimeText.textContent = `San Francisco, CA (UTC-7) ${timeStr}`;
  }

  setInterval(updateLocalClock, 1000);
  updateLocalClock();

  // Scroll to Top Button
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      lenis.scrollTo(0);
    });
  }

  // Copyright Year
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

});
