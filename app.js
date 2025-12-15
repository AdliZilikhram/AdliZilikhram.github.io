// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
});

function initApp() {
    // Initialize Three.js scene
    initThreeJS();
    
    // Initialize animations and interactions
    initAnimations();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize scroll animations
    initScrollAnimations();

    // Initialize projects slider
    initProjectsSlider();
}

// Three.js initialization
let scene, camera, renderer, container;
let textMesh, particles, particleSystem;
let isRotating = true;
let isDarkMode = false;
let scrollProgress = 0;

function initThreeJS() {
    // Get canvas container
    container = document.getElementById('threejs-canvas');
    
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    
    // Create camera
    camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0x00d9ff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x0080ff, 0.5, 100);
    pointLight.position.set(-2, -1, 3);
    scene.add(pointLight);
    
    // Create 3D text "Adli"
    create3DText();
    
    // Create particle system
    createParticleSystem();
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
    
    // Start animation loop
    animate();
    
    // Hide loading screen after a short delay
    setTimeout(() => {
        document.getElementById('loading-screen').classList.add('hidden');
        
        // Start intro animations
        startIntroAnimations();
    }, 1500);
}

function create3DText() {
    // Create a custom geometry for the name "A"
    const textGeometry = new THREE.TextGeometry('A', {
        font: new THREE.Font(JSON.parse(fontData)),
        size: 1.5,
        height: 0.5,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelOffset: 0,
        bevelSegments: 5
    });
    
    // Center the geometry
    textGeometry.center();
    
    // Create material
    const textMaterial = new THREE.MeshPhongMaterial({
        color: 0x00d9ff,
        shininess: 100,
        specular: 0x444444
    });
    
    // Create mesh
    textMesh = new THREE.Mesh(textGeometry, textMaterial);
    
    // Position the text
    textMesh.position.y = 0.5;
    
    // Add to scene
    scene.add(textMesh);
    
    // Add a glowing effect with a point light
    const textLight = new THREE.PointLight(0x00d9ff, 0.8, 10);
    textLight.position.set(0, 0, 2);
    textMesh.add(textLight);
}

function createParticleSystem() {
    // Create particles
    const particleCount = 1500;
    particles = new THREE.BufferGeometry();
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
        // Position particles in a sphere
        const i3 = i * 3;
        const radius = 5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        
        positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = radius * Math.cos(phi);
        
        // Set colors (blue/purple gradient)
        colors[i3] = 0.2 + Math.random() * 0.8; // R
        colors[i3 + 1] = 0.5 + Math.random() * 0.5; // G
        colors[i3 + 2] = 0.8 + Math.random() * 0.2; // B
    }
    
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    // Create material
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.7
    });
    
    // Create particle system
    particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);
}

function animate() {
    requestAnimationFrame(animate);
    
    // Rotate text if auto-rotate is enabled
    if (isRotating && textMesh) {
        textMesh.rotation.y += 0.005;
        textMesh.rotation.x += 0.002;
    }
    
    // Animate particles
    if (particleSystem) {
        particleSystem.rotation.y += 0.001;
        particleSystem.rotation.x += 0.0005;
        
        // Pulsating effect for particles
        const time = Date.now() * 0.001;
        particleSystem.material.opacity = 0.5 + 0.3 * Math.sin(time * 2);
    }
    
    // Apply scroll-based transformations
    applyScrollTransformations();
    
    // Render scene
    renderer.render(scene, camera);
}

function applyScrollTransformations() {
    if (!textMesh) return;
    
    // Apply transformations based on scroll progress
    const maxScroll = 0.5; // Maximum scroll effect at 50% scroll
    
    if (scrollProgress > 0) {
        // Move text up as user scrolls
        textMesh.position.y = 0.5 + (scrollProgress * 3);
        
        // Scale down text
        const scale = 1 - (scrollProgress * 0.5);
        textMesh.scale.set(scale, scale, scale);
        
        // Rotate text based on scroll
        textMesh.rotation.z = scrollProgress * Math.PI;
        
        // Fade out particles
        if (particleSystem) {
            particleSystem.material.opacity = 0.7 * (1 - scrollProgress * 2);
        }
    }
}

function onWindowResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Initialize animations with GSAP
function initAnimations() {
    // Animate camera on load
    gsap.from(camera.position, {
        z: 10,
        duration: 2,
        ease: "power3.out"
    });
    
    // Animate text entrance
    if (textMesh) {
        gsap.from(textMesh.scale, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1.5,
            delay: 0.5,
            ease: "back.out(1.7)"
        });
    }
}

function startIntroAnimations() {
    // Animate text content
    gsap.to('.animated-text', {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.3,
        ease: "power3.out"
    });
    
    gsap.to('.name', {
        opacity: 1,
        scale: 1,
        duration: 1,
        delay: 0.9,
        ease: "back.out(1.7)"
    });
    
    // Animate subtitle and buttons
    gsap.to('.subtitle, .cta-buttons, .social-links', {
        opacity: 1,
        y: 0,
        duration: 1,
        delay: 1.5,
        ease: "power3.out"
    });
    
    // Animate scroll indicator
    gsap.to('.scroll-indicator', {
        opacity: 1,
        duration: 1,
        delay: 2.5,
        ease: "power3.out"
    });
}

// Initialize scroll animations
function initScrollAnimations() {
    // Create scroll progress indicator
    const scrollProgressBar = document.createElement('div');
    scrollProgressBar.className = 'scroll-progress';
    document.body.appendChild(scrollProgressBar);
    
    // GSAP ScrollTrigger setup
    gsap.registerPlugin(ScrollTrigger);
    
    // Hero section scroll animation
    ScrollTrigger.create({
        trigger: ".hero-section",
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
            scrollProgress = self.progress;
            
            // Update progress bar
            scrollProgressBar.style.width = `${self.progress * 100}%`;
            
            // Handle hero section animations
            if (self.progress > 0.1) {
                // Start background transition
                document.querySelector('.bg-transition').classList.add('active');
                
                // Fade out hero content
                document.querySelector('.text-content').classList.add('fade-out');
                document.querySelector('.canvas-container').classList.add('fade-out');
                document.querySelector('.scroll-indicator').style.opacity = 0;
            } else {
                // Revert animations
                document.querySelector('.bg-transition').classList.remove('active');
                document.querySelector('.text-content').classList.remove('fade-out');
                document.querySelector('.canvas-container').classList.remove('fade-out');
                document.querySelector('.scroll-indicator').style.opacity = 1;
            }
        }
    });
    
    // Projects section animation
    ScrollTrigger.create({
        trigger: ".projects-section",
        start: "top 80%",
        end: "bottom 20%",
        onEnter: () => {
            document.querySelector('.projects-section').classList.add('visible');
        },
        onLeaveBack: () => {
            document.querySelector('.projects-section').classList.remove('visible');
        }
    });
    
    // About section animation
    ScrollTrigger.create({
        trigger: ".about-section",
        start: "top 80%",
        end: "bottom 20%",
        onEnter: () => {
            document.querySelector('.about-section').classList.add('visible');
            animateStats();
            animateImage();
        },
        onLeaveBack: () => {
            document.querySelector('.about-section').classList.remove('visible');
        }
    });
    
    // Contact section animation
    ScrollTrigger.create({
        trigger: ".contact-section",
        start: "top 80%",
        end: "bottom 20%",
        onEnter: () => {
            document.querySelector('.contact-section').classList.add('visible');
        },
        onLeaveBack: () => {
            document.querySelector('.contact-section').classList.remove('visible');
        }
    });
}

// Animate statistics counters
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        const duration = 2000;
        const increment = target / (duration / 16); // 60fps
        
        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current);
        }, 16);
    });
}

// Add image animation
function animateImage() {
    const imageWrapper = document.querySelector('.image-wrapper');
    if (imageWrapper) {
        gsap.from(imageWrapper, {
            opacity: 0,
            scale: 0.8,
            rotationY: -30,
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
                trigger: ".about-section",
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });
    }
}

// Setup event listeners
function setupEventListeners() {
    // Auto-rotate toggle
    const rotateToggle = document.getElementById('rotate-toggle');
    rotateToggle.addEventListener('click', function() {
        isRotating = !isRotating;
        rotateToggle.classList.toggle('active');
        rotateToggle.innerHTML = isRotating 
            ? '<i class="fas fa-sync-alt"></i> Auto Rotate' 
            : '<i class="fas fa-pause"></i> Paused';
    });
    
    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    themeToggle.addEventListener('click', function() {
        isDarkMode = !isDarkMode;
        
        if (isDarkMode) {
            // Dark theme
            scene.background = new THREE.Color(0x0a0a1a);
            themeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
            document.body.style.background = 'linear-gradient(135deg, #0a0a1a, #1a1a2e)';
        } else {
            // Light theme
            scene.background = new THREE.Color(0xf0f0f0);
            themeToggle.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
            document.body.style.background = 'linear-gradient(135deg, #f0f0f0, #d0d0ff)';
        }
        
        themeToggle.classList.toggle('active');
    });
    
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
            
            if (window.innerWidth <= 992) {
                if (navMenu.style.display === 'flex') {
                    navMenu.style.flexDirection = 'column';
                    navMenu.style.position = 'absolute';
                    navMenu.style.top = '100%';
                    navMenu.style.left = '0';
                    navMenu.style.width = '100%';
                    navMenu.style.background = 'rgba(15, 12, 41, 0.95)';
                    navMenu.style.padding = '1rem 0';
                    navMenu.style.gap = '1rem';
                }
            }
        });
    }
    
    // Scroll down button
    document.querySelectorAll('.scroll-down').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('#projects').scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    
    // Handle window resize for menu
    window.addEventListener('resize', function() {
        if (window.innerWidth > 992) {
            navMenu.style.display = 'flex';
            navMenu.style.flexDirection = 'row';
            navMenu.style.position = 'static';
            navMenu.style.background = 'transparent';
            navMenu.style.padding = '0';
        } else {
            navMenu.style.display = 'none';
        }
    });
    
    // Form submission
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Thank you for your message! I will get back to you soon.');
            this.reset();
        });
    }
}

// Projects Slider
// Projects Slider
function initProjectsSlider() {
    const sliderContainer = document.querySelector('.projects-slider-container');
    const slider = document.querySelector('.projects-slider');
    const cards = document.querySelectorAll('.project-card');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const dotsContainer = document.querySelector('.slider-dots');
    
    let currentIndex = 2; // Start with the third project (index 2) in the middle
    const totalCards = cards.length;
    
    // Calculate the correct offset to center the active card
    const cardWidth = 33.333; // Percentage of each card (3 cards visible)
    const gapWidth = 2; // rem gap between cards
    
    // Create dots
    cards.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'slider-dot';
        dot.setAttribute('data-index', index);
        if (index === currentIndex) dot.classList.add('active');
        dotsContainer.appendChild(dot);
    });
    
    const dots = document.querySelectorAll('.slider-dot');
    
    // Calculate transform for centering the active card
    function calculateTransform() {
        // We want to center the active card
        // The offset is: (activeIndex * -cardWidth%) + (50% - cardWidth/2)
        const offset = -(currentIndex * cardWidth) + (50 - cardWidth / 2);
        return `translateX(${offset}%)`;
    }
    
    // Update slider position
    function updateSlider() {
        slider.style.transform = calculateTransform();
        updateCardClasses();
    }
    
    // Update card classes based on position
    function updateCardClasses() {
        cards.forEach((card, index) => {
            card.classList.remove('active', 'prev', 'next');
            
            if (index === currentIndex) {
                card.classList.add('active');
            } else if (index === (currentIndex - 1 + totalCards) % totalCards) {
                card.classList.add('prev');
            } else if (index === (currentIndex + 1) % totalCards) {
                card.classList.add('next');
            }
        });
        
        // Update dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    // Move to a specific slide
    function goToSlide(index) {
        currentIndex = index;
        updateSlider();
    }
    
    // Move to next slide
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalCards;
        updateSlider();
    }
    
    // Move to previous slide
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalCards) % totalCards;
        updateSlider();
    }
    
    // Initialize slider
    updateSlider();
    
    // Event listeners for buttons
    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);
    
    // Event listeners for dots
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            goToSlide(index);
        });
    });
    
    // Event listeners for clicking on adjacent cards
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.slider-btn')) return;
            
            const clickedIndex = parseInt(card.getAttribute('data-index'));
            
            // If clicked on prev card
            if (clickedIndex === (currentIndex - 1 + totalCards) % totalCards) {
                prevSlide();
            }
            // If clicked on next card
            else if (clickedIndex === (currentIndex + 1) % totalCards) {
                nextSlide();
            }
            // If clicked on active card
            else if (clickedIndex === currentIndex) {
                // You can add a modal or detailed view here
                console.log('Clicked on active project:', card.querySelector('h3').textContent);
            }
        });
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!e.target.matches('input, textarea')) {
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
        }
    });
    
    // Auto-rotate slider (optional)
    let autoSlideInterval = setInterval(nextSlide, 5000);
    
    // Pause auto-slide on hover
    sliderContainer.addEventListener('mouseenter', () => {
        clearInterval(autoSlideInterval);
    });
    
    sliderContainer.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(nextSlide, 5000);
    });
    
    // Touch/swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    sliderContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    sliderContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }
    
    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(updateSlider, 250);
    });
}

// Font data for Three.js text geometry
const fontData = '{"glyphs":{"A":{"x_min":6,"x_max":806,"ha":812,"o":"m 117 0 l -92 259 l 197 0 l 79 0 l 197 0 l -92 -259 l -117 0 m 10 77 l 80 228 l 39 228 l 80 77 l 10 77"},"D":{"x_min":92,"x_max":777,"ha":812,"o":"m 92 0 l 92 661 l 277 661 q 428 661 491 615 q 551 556 551 480 q 551 404 551 349 q 492 269 491 290 q 377 186 377 186 q 492 103 492 103 q 551 -30 551 17 q 551 -96 551 -151 q 491 -276 491 -255 q 377 -357 377 -357 q 277 -357 334 -357 q 92 -357 220 -357 l 92 0 m 186 77 l 186 -280 l 267 -280 q 355 -280 402 -250 q 469 -165 469 -165 q 469 -90 469 -135 q 402 -13 402 -13 q 327 13 327 13 q 186 13 267 13 l 186 77 m 186 584 l 186 291 l 334 291 q 402 291 441 319 q 469 375 469 375 q 469 450 469 405 q 402 527 402 527 q 327 554 327 554 q 186 554 267 554 l 186 584"},"L":{"x_min":92,"x_max":583,"ha":629,"o":"m 92 0 l 92 661 l 583 661 l 583 584 l 186 584 l 186 0 l 92 0"},"I":{"x_min":92,"x_max":267,"ha":304,"o":"m 92 0 l 92 661 l 267 661 l 267 0 l 92 0"}},"familyName":"helvetiker","ascender":812,"underlinePosition":-100,"underlineThickness":50,"boundingBox":{"yMin":-200,"xMin":6,"yMax":812,"xMax":806},"resolution":100,"descender":-200}';

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});