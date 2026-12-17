
document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector) => document.querySelector(selector);

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const finePointer = window.matchMedia(
    "(pointer: fine)"
  ).matches;

  /* =========================================
     1. DARK THEME ONLY
  ========================================= */

  document.documentElement.dataset.theme = "dark";
  localStorage.removeItem("arya-theme");

  /* =========================================
     2. MOBILE NAVIGATION
  ========================================= */

  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (event) => {
      if (
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* =========================================
     3. DARK ATMOSPHERIC POINTER FOG
     No dot. No ring. No cursor replacement.
  ========================================= */

  const fog = $("#fogLight");

  if (fog && finePointer && !reducedMotion) {
    document.body.classList.add("has-pointer");

    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;

    let targetX = currentX;
    let targetY = currentY;

    window.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
      },
      { passive: true }
    );

    function animateFog() {
      currentX += (targetX - currentX) * 0.075;
      currentY += (targetY - currentY) * 0.075;

      fog.style.left = `${currentX}px`;
      fog.style.top = `${currentY}px`;

      requestAnimationFrame(animateFog);
    }

    animateFog();
  } else if (fog) {
    fog.style.display = "none";
  }

  /* =========================================
     4. SCROLL PROGRESS
  ========================================= */

  const progress = $("#scrollProgress");

  function updateProgress() {
    if (!progress) return;

    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollableHeight > 0
      ? (window.scrollY / scrollableHeight) * 100
      : 0;

    progress.style.width = `${percentage}%`;
  }

  window.addEventListener(
    "scroll",
    updateProgress,
    { passive: true }
  );

  updateProgress();

  /* =========================================
     5. THREE.JS LIQUID GLASS SCULPTURE
  ========================================= */

  const canvas = $("#liquidScene");
  const sceneWrap = $("#sceneWrap");
  const fallbackOrb = $("#fallbackOrb");

  function showFallback() {
    if (canvas) {
      canvas.style.display = "none";
    }

    if (fallbackOrb) {
      fallbackOrb.style.display = "block";
      fallbackOrb.classList.remove("fallback-hidden");
    }
  }

  function initialiseLiquidScene() {
    if (!canvas || !sceneWrap || !window.THREE) {
      showFallback();
      return;
    }

    let renderer;
    let animationFrame;
    let resizeObserver;

    try {
      const THREE = window.THREE;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(
        38,
        1,
        0.1,
        100
      );

      camera.position.set(0, 0, 6.2);

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
      );

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      /* Procedural environment for glass reflections */

      const environmentCanvas = document.createElement("canvas");

      environmentCanvas.width = 1024;
      environmentCanvas.height = 512;

      const context = environmentCanvas.getContext("2d");

      const environmentGradient = context.createLinearGradient(
        0,
        0,
        0,
        512
      );

      environmentGradient.addColorStop(0, "#e5faff");
      environmentGradient.addColorStop(0.18, "#6caed8");
      environmentGradient.addColorStop(0.42, "#173b66");
      environmentGradient.addColorStop(0.65, "#06182f");
      environmentGradient.addColorStop(0.82, "#397fbd");
      environmentGradient.addColorStop(1, "#d2f6ff");

      context.fillStyle = environmentGradient;
      context.fillRect(0, 0, 1024, 512);

      const reflection = context.createRadialGradient(
        300, 120, 5,
        300, 120, 220
      );

      reflection.addColorStop(
        0,
        "rgba(255,255,255,0.95)"
      );

      reflection.addColorStop(
        0.18,
        "rgba(153,226,255,0.55)"
      );

      reflection.addColorStop(
        1,
        "rgba(80,160,220,0)"
      );

      context.fillStyle = reflection;
      context.fillRect(0, 0, 1024, 512);

      const environmentTexture = new THREE.CanvasTexture(
        environmentCanvas
      );

      environmentTexture.mapping =
        THREE.EquirectangularReflectionMapping;

      environmentTexture.colorSpace = THREE.SRGBColorSpace;

      scene.environment = environmentTexture;

      /* Lighting */

      scene.add(
        new THREE.AmbientLight(0xc4eaff, 0.75)
      );

      const keyLight = new THREE.PointLight(
        0x9eeaff,
        85,
        20
      );

      keyLight.position.set(-3, 3, 4);
      scene.add(keyLight);

      const blueLight = new THREE.PointLight(
        0x398dff,
        100,
        20
      );

      blueLight.position.set(3, -2, 3);
      scene.add(blueLight);

      const rimLight = new THREE.PointLight(
        0xffffff,
        65,
        18
      );

      rimLight.position.set(0, 3, -4);
      scene.add(rimLight);

      const cyanLight = new THREE.PointLight(
        0x36d7ed,
        40,
        14
      );

      cyanLight.position.set(-2, -3, 2);
      scene.add(cyanLight);

      /* Main organic sculpture */

      const geometry = new THREE.IcosahedronGeometry(
        1.48,
        64
      );

      const originalPositions =
        geometry.attributes.position.array.slice();

      const material = new THREE.MeshPhysicalMaterial({
        color: 0x8bdcff,
        metalness: 0.12,
        roughness: 0.055,
        transmission: 0.72,
        thickness: 2.1,
        ior: 1.36,
        clearcoat: 1,
        clearcoatRoughness: 0.025,
        envMapIntensity: 1.7,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
      });

      const liquid = new THREE.Mesh(
        geometry,
        material
      );

      scene.add(liquid);

      /* Inner glow */

      const innerCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 48, 48),
        new THREE.MeshBasicMaterial({
          color: 0x48aaff,
          transparent: true,
          opacity: 0.12,
          side: THREE.BackSide
        })
      );

      scene.add(innerCore);

      /* Orbital rings */

      const ringOne = new THREE.Mesh(
        new THREE.TorusGeometry(1.9, 0.009, 8, 180),
        new THREE.MeshBasicMaterial({
          color: 0x9deaff,
          transparent: true,
          opacity: 0.48
        })
      );

      ringOne.rotation.set(1.12, 0.3, 0.2);
      scene.add(ringOne);

      const ringTwo = new THREE.Mesh(
        new THREE.TorusGeometry(2.05, 0.006, 8, 180),
        new THREE.MeshBasicMaterial({
          color: 0x4e9fff,
          transparent: true,
          opacity: 0.35
        })
      );

      ringTwo.rotation.set(0.45, 1.2, 0.4);
      scene.add(ringTwo);

      /* Floating particles */

      const particleGroup = new THREE.Group();
      const particles = [];

      for (let i = 0; i < 36; i++) {
        const size = 0.009 + Math.random() * 0.018;

        const particle = new THREE.Mesh(
          new THREE.SphereGeometry(size, 10, 10),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0
              ? 0xa8edff
              : 0x5daaff,
            transparent: true,
            opacity: 0.72
          })
        );

        const x = (Math.random() - 0.5) * 5;
        const y = (Math.random() - 0.5) * 5;
        const z = (Math.random() - 0.5) * 2;

        particle.position.set(x, y, z);
        particleGroup.add(particle);

        particles.push({
          mesh: particle,
          x,
          y,
          z,
          speed: 0.25 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }

      scene.add(particleGroup);

      /* Mouse interaction with sculpture */

      let targetX = 0;
      let targetY = 0;

      let currentX = 0;
      let currentY = 0;

      if (!reducedMotion) {
        sceneWrap.addEventListener(
          "pointermove",
          (event) => {
            const bounds = sceneWrap.getBoundingClientRect();

            targetX =
              ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;

            targetY =
              ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
          },
          { passive: true }
        );

        sceneWrap.addEventListener("pointerleave", () => {
          targetX = 0;
          targetY = 0;
        });
      }

      /* Responsive canvas sizing */

      function resizeScene() {
        const width = sceneWrap.clientWidth;
        const height = sceneWrap.clientHeight;

        if (!width || !height) return;

        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }

      resizeScene();

      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(resizeScene);
        resizeObserver.observe(sceneWrap);
      } else {
        window.addEventListener("resize", resizeScene);
      }

      /* Animation */

      const clock = new THREE.Clock();

      function animate() {
        animationFrame = requestAnimationFrame(animate);

        const time = reducedMotion
          ? 0
          : clock.getElapsedTime();

        currentX += (targetX - currentX) * 0.035;
        currentY += (targetY - currentY) * 0.035;

        const positions =
          geometry.attributes.position.array;

        for (
          let i = 0;
          i < positions.length;
          i += 3
        ) {
          const x = originalPositions[i];
          const y = originalPositions[i + 1];
          const z = originalPositions[i + 2];

          const waveA =
            Math.sin(x * 2.1 + time * 0.65) *
            Math.cos(y * 2.4 - time * 0.5);

          const waveB =
            Math.sin(z * 2.7 + time * 0.4) *
            Math.cos((x + y) * 1.5 + time * 0.35);

          const waveC =
            Math.sin((x - z) * 2 + time * 0.28);

          const displacement =
            1 +
            waveA * 0.045 +
            waveB * 0.028 +
            waveC * 0.018;

          positions[i] = x * displacement;
          positions[i + 1] = y * displacement;
          positions[i + 2] = z * displacement;
        }

        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();

        liquid.rotation.y =
          time * 0.12 + currentX * 0.22;

        liquid.rotation.x =
          Math.sin(time * 0.24) * 0.12 +
          currentY * 0.16;

        liquid.rotation.z =
          Math.sin(time * 0.18) * 0.07;

        liquid.position.y =
          Math.sin(time * 0.7) * 0.07;

        innerCore.rotation.y = -time * 0.12;
        innerCore.rotation.x = time * 0.08;
        innerCore.position.copy(liquid.position);

        ringOne.rotation.z = time * 0.09;
        ringTwo.rotation.z = -time * 0.07;

        particles.forEach((item) => {
          item.mesh.position.y =
            item.y +
            Math.sin(time * item.speed + item.phase) * 0.12;

          item.mesh.position.x =
            item.x +
            Math.cos(time * item.speed * 0.45 + item.phase) * 0.05;
        });

        keyLight.position.x =
          -3 + Math.sin(time * 0.45) * 0.55;

        blueLight.position.y =
          -2 + Math.cos(time * 0.4) * 0.6;

        renderer.render(scene, camera);
      }

      fallbackOrb?.classList.add("fallback-hidden");
      canvas.style.display = "block";

      animate();

      /* Pause rendering when browser tab is hidden */

      document.addEventListener("visibilitychange", () => {
        cancelAnimationFrame(animationFrame);

        if (!document.hidden) {
          animate();
        }
      });

    } catch (error) {
      console.error(
        "Liquid sculpture initialisation failed:",
        error
      );

      cancelAnimationFrame(animationFrame);

      if (resizeObserver) {
        resizeObserver.disconnect();
      }

      try {
        renderer?.dispose();
      } catch (_) {
        // CSS fallback remains available.
      }

      showFallback();
    }
  }

  initialiseLiquidScene();

  /* =========================================
     6. SCROLL REVEAL ANIMATIONS
  ========================================= */

  const revealElements = document.querySelectorAll(
    ".section-index, .about-grid, .stat-card, " +
    ".section-heading-row, .skill-card, .project-card, " +
    ".experience-card, .contact-content"
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal");
  });

  document.body.classList.add("reveal-ready");

  if (
    "IntersectionObserver" in window &&
    !reducedMotion
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  }

  /* =========================================
     7. PROJECT CARD 3D TILT
  ========================================= */

  if (finePointer && !reducedMotion) {
    document.querySelectorAll("a.project-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();

        const x =
          (event.clientX - bounds.left) / bounds.width;

        const y =
          (event.clientY - bounds.top) / bounds.height;

        const rotateY = (x - 0.5) * 5;
        const rotateX = (0.5 - y) * 5;

        card.style.transform =
          `perspective(900px) rotateX(${rotateX}deg) ` +
          `rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform =
          "perspective(900px) rotateX(0deg) " +
          "rotateY(0deg) translateY(0)";
      });
    });
  }

  /* =========================================
     8. ACTIVE NAVIGATION LINK
  ========================================= */

  const sections = document.querySelectorAll(
    "main section[id]"
  );

  const navItems = document.querySelectorAll(
    ".nav-links a"
  );

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navItems.forEach((link) => {
            const target = link.getAttribute("href");

            link.classList.toggle(
              "active",
              target === `#${entry.target.id}`
            );
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  console.info("Arya portfolio successfully initialised.");
});
