"use client";

import { useEffect, useRef } from "react";

interface Petal {
  x: number;
  y: number;
  rX: number; // horizontal radius
  rY: number; // vertical radius
  angle: number;
  rotationSpeed: number;
  speedY: number;
  speedX: number;
  color: string;
}

export function FloatingPetals() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let petals: Petal[] = [];
    let frameCount = 0;

    // Detect screen size for performance limits
    let maxPetals = 12;

    const activeCanvas = canvas;
    const activeCtx = ctx;

    function resize() {
      activeCanvas.width = window.innerWidth;
      activeCanvas.height = window.innerHeight;
      maxPetals = window.innerWidth < 640 ? 12 : 24; // slightly more on desktop
    }

    window.addEventListener("resize", resize);
    resize();

    // Get current theme colors from document body computed styles
    function getThemeColors() {
      if (typeof window === "undefined") return { blush: "#ead8d1", sage: "#a8bba3" };
      const styles = getComputedStyle(document.documentElement);
      return {
        blush: styles.getPropertyValue("--blush").trim() || "#ead8d1",
        sage: styles.getPropertyValue("--sage").trim() || "#a8bba3",
      };
    }

    function createPetal(startY = -20): Petal {
      const colors = getThemeColors();
      const useBlush = Math.random() > 0.5;
      
      return {
        x: Math.random() * activeCanvas.width,
        y: startY,
        rX: 3 + Math.random() * 4, // 3 to 7 px radius
        rY: 6 + Math.random() * 6, // 6 to 12 px radius
        angle: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        speedY: 0.25 + Math.random() * 0.25, // 0.25 to 0.5 px/frame
        speedX: (Math.random() - 0.5) * 0.15,
        color: useBlush ? colors.blush : colors.sage,
      };
    }

    // Initialize initial petals spread out in viewport
    for (let i = 0; i < maxPetals / 2; i++) {
      petals.push(createPetal(Math.random() * activeCanvas.height));
    }

    function animate() {
      activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      frameCount++;

      // Create new petal every 90 frames if under limit
      if (frameCount % 90 === 0 && petals.length < maxPetals) {
        petals.push(createPetal());
      }

      petals.forEach((petal, index) => {
        // Update positions
        petal.y += petal.speedY;
        // Lateral drift with sine wave + small speedX
        petal.x += petal.speedX + Math.sin(frameCount * 0.01 + index) * 0.1;
        petal.angle += petal.rotationSpeed;

        // Reset if goes off screen
        if (petal.y > activeCanvas.height + 20 || petal.x < -20 || petal.x > activeCanvas.width + 20) {
          petals[index] = createPetal();
          return;
        }

        // Draw petal as small rotated ellipse
        activeCtx.save();
        activeCtx.translate(petal.x, petal.y);
        activeCtx.rotate(petal.angle);
        activeCtx.beginPath();
        // Drawing beautiful organic leaf/petal shape
        activeCtx.ellipse(0, 0, petal.rX, petal.rY, 0, 0, Math.PI * 2);
        // Slightly translucent matching specifications (opacity 0.2 - 0.4)
        activeCtx.fillStyle = petal.color;
        activeCtx.globalAlpha = 0.2 + (index % 3) * 0.1; // yields 0.2, 0.3, 0.4
        activeCtx.fill();
        activeCtx.restore();
      });

      animationFrameId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-1"
      style={{ mixBlendMode: "multiply" }}
    />
  );
}
