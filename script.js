
document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress
  const progress = $("#scrollProgress");

  function updateProgress() {
    if (!progress) return;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${total > 0 ? (window.scrollY / total) * 100 : 0}%`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Pointer-following fog
  const fog = $("#fogLight");

  if (fog && window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    document.body.classList.add("has-pointer");

    window.addEventListener("pointermove", event => {
      fog.style.left = `${event.clientX}px`;
      fog.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", navLinks).forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // NEW 3D GLASS SPHERE
  const canvas = $("#liquidScene");
  const container = $("#sceneWrap");
  const fallback = $("#fallbackOrb");

  if (canvas && container && window.THREE) {
    try {
      const THREE = window.THREE;

      // Remove any old image overlay inside the scene
      const oldImage = $(".liquid-orb-image", container);
      if (oldImage) oldImage.style.display = "none";

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 6);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      // Lighting
      scene.add(new THREE.AmbientLight(0xb8dfff, 1.1));

      const cyanLight = new THREE.PointLight(0x65dfff, 6, 18);
      cyanLight.position.set(3, 2, 4);
      scene.add(cyanLight);

      const violetLight = new THREE.PointLight(0x778dff, 4, 18);
      violetLight.position.set(-3, 2, 3);
      scene.add(violetLight);

      const whiteLight = new THREE.PointLight(0xffffff, 3, 16);
      whiteLight.position.set(0, -3, -2);
      scene.add(whiteLight);

      // Main rotating sphere
      const sphereGroup = new THREE.Group();
      scene.add(sphereGroup);

      const sphereGeometry = new THREE.SphereGeometry(1.48, 96, 96);

      const sphereMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x397da8,
        metalness: 0.12,
        roughness: 0.12,
        transmission: 0.48,
        thickness: 1.8,
        ior: 1.34,
        clearcoat: 1,
        clearcoatRoughness: 0.035,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide
      });

      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      sphereGroup.add(sphere);

      // Inner blue glow
      const innerSphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 64, 64),
        new THREE.MeshBasicMaterial({
          color: 0x103d65,
          transparent: true,
          opacity: 0.32
        })
      );
      sphereGroup.add(innerSphere);

      // Thin luminous outer outline
      const outline = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.009, 12, 220),
        new THREE.MeshBasicMaterial({
          color: 0x9deaff,
          transparent: true,
          opacity: 0.65
        })
      );
      sphereGroup.add(outline);

      // Second orbit ring
      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.006, 10, 220),
        new THREE.MeshBasicMaterial({
          color: 0x66cfff,
          transparent: true,
          opacity: 0.42
        })
      );

      orbitRing.rotation.set(1.08, 0.32, 0.15);
      sphereGroup.add(orbitRing);

      // Create initials using a transparent canvas texture
      const initialsCanvas = document.createElement("canvas");
      initialsCanvas.width = 512;
      initialsCanvas.height = 512;

      const context = initialsCanvas.getContext("2d");

      context.clearRect(0, 0, 512, 512);

      context.textAlign = "center";
      context.textBaseline = "middle";

      context.font = "800 205px Arial";
      context.fillStyle = "#f4fbff";
      context.shadowColor = "rgba(160, 230, 255, 0.45)";
      context.shadowBlur = 22;
      context.fillText("A", 225, 265);

      context.shadowBlur = 12;
      context.font = "400 85px Arial";
      context.fillStyle = "#78e1ff";
      context.fillText("D", 345, 190);

      const initialsTexture = new THREE.CanvasTexture(initialsCanvas);
      initialsTexture.colorSpace = THREE.SRGBColorSpace;

      const initialsMaterial = new THREE.MeshBasicMaterial({
        map: initialsTexture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const initials = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8, 1.8),
        initialsMaterial
      );

      initials.position.set(0, 0, 1.0);
      sphereGroup.add(initials);

      // Small floating particles
      const particles = [];

      for (let i = 0; i < 35; i++) {
        const particle = new THREE.Mesh(
          new THREE.SphereGeometry(Math.random() * 0.018 + 0.008, 10, 10),
          new THREE.MeshBasicMaterial({
            color: i % 2 ? 0x8be8ff : 0xb6c9ff,
            transparent: true,
            opacity: 0.7
          })
        );

        particle.position.set(
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 2
        );

        scene.add(particle);

        particles.push({
          mesh: particle,
          y: particle.position.y,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.7 + 0.25
        });
      }

      // Mouse interaction
      let targetX = 0;
      let targetY = 0;
      let pointerX = 0;
      let pointerY = 0;

      if (!reducedMotion) {
        container.addEventListener("pointermove", event => {
          const bounds = container.getBoundingClientRect();

          targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
          targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        }, { passive: true });

        container.addEventListener("pointerleave", () => {
          targetX = 0;
          targetY = 0;
        });
      }

      // Responsive canvas
      function resizeScene() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }

      resizeScene();

      if ("ResizeObserver" in window) {
        new ResizeObserver(resizeScene).observe(container);
      } else {
        window.addEventListener("resize", resizeScene);
      }

      // Animation
      const clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);

        const time = reducedMotion ? 0 : clock.getElapsedTime();

        pointerX += (targetX - pointerX) * 0.045;
        pointerY += (targetY - pointerY) * 0.045;

        sphereGroup.rotation.y = time * 0.16 + pointerX * 0.24;
        sphereGroup.rotation.x = Math.sin(time * 0.3) * 0.07 + pointerY * 0.16;

        sphereGroup.position.y = Math.sin(time * 0.65) * 0.06;

        orbitRing.rotation.z = time * 0.12;
        orbitRing.rotation.x = 1.08 + pointerY * 0.08;

        particles.forEach(p => {
          p.mesh.position.y = p.y + Math.sin(time * p.speed + p.phase) * 0.1;
        });

        cyanLight.position.x = 3 + Math.sin(time * 0.45) * 0.45;
        violetLight.position.y = 2 + Math.cos(time * 0.4) * 0.45;

        renderer.render(scene, camera);
      }

      if (fallback) fallback.style.display = "none";

      canvas.style.display = "block";
      animate();

    } catch (error) {
      console.error("3D sphere could not be initialized:", error);
      if (fallback) fallback.style.display = "block";
    }
  }

  // Reveal six expertise cards in two groups
  const skillCards = $$(".skills-grid .skill-card");

  if (skillCards.length) {
    skillCards.forEach(card => {
      card.style.opacity = "0";
      card.style.transform = "translateY(24px)";
      card.style.transition = "opacity .65s ease, transform .65s ease";
    });

    let skillsRevealed = false;

    const revealSkills = () => {
      if (skillsRevealed) return;
      skillsRevealed = true;

      skillCards.forEach((card, index) => {
        const groupDelay = index < 3 ? 0 : 700;
        const itemDelay = (index % 3) * 130;

        card.style.transitionDelay = `${groupDelay + itemDelay}ms`;

        requestAnimationFrame(() => {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        });
      });
    };

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealSkills();
    } else {
      const skillsSection = $("#skills");

      if (skillsSection) {
        const skillsObserver = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            revealSkills();
            skillsObserver.disconnect();
          }
        }, { threshold: 0.18 });

        skillsObserver.observe(skillsSection);
      } else {
        revealSkills();
      }
    }
  }

  // Scroll reveals for project, experience and statistic cards
  const otherRevealItems = $$(".project-card, .experience-card, .stat-card");

  if (otherRevealItems.length && "IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    otherRevealItems.forEach(item => observer.observe(item));
  }

  // Project card pointer tilt
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    $$(".project-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 5;
        const rotateX = (0.5 - y) * 5;

        card.style.transform =
          `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }
});
