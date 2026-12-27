"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";

const launchTime = Date.parse("2027-01-01T00:00:00+04:30");
const planets = [
  { name: "Vivid Violet", color: "#7900C9" },
  { name: "Royal Purple", color: "#5700D8" },
  { name: "Hot Pink", color: "#FF006A" },
  { name: "Electric Blue", color: "#00B4FF" },
  { name: "Electric Yellow", color: "#FFB800" },
  { name: "Fresh Green", color: "#34AD3D" },
];

const ringPath =
  "M807.6,168.6c44.4-10.9,77.4-50.9,77.4-98.7v-17.9h-339.2c-210.9-2.9-381.6,172.4-370.8,384.9,9.4,185.9,160.5,337,346.4,346.4,217.1,11,395.5-167.4,384.5-384.5-4.5-88.5-41.1-169-98.3-230.2ZM760.5,435.8c-8.4,107-95.2,193.8-202.2,202.2-105.3,8.3-196.5-57.3-227.4-150.4l-44.6-32.2c-3.2-2.3-3.2-7.1,0-9.4l33.4-24.1c-.1-7.3,0-14.6.6-22,8.4-107,95.2-193.8,202.2-202.2,136.1-10.7,248.8,102,238,238Z";
const curvePath =
  "M806.5,824c-5.6-7.8-16.5-9.4-24.3-3.8-64.2,46.7-148.7,75.1-241.4,75.1s-178.7-28.9-243.1-76.3c-7.8-5.7-18.7-4.1-24.4,3.7l-63.9,88.4c-5.8,8.1-3.7,19.4,4.7,24.8,89.8,58.3,203.3,93.1,326.7,93.1s235.3-34.3,324.8-91.8c8.4-5.4,10.6-16.7,4.7-24.8l-63.9-88.2Z";

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

type BurstParticle = Particle & { life: number };

function getCountdown(now: number): Countdown {
  const remaining = Math.max(0, Math.floor((launchTime - now) / 1000));
  return {
    days: Math.floor(remaining / 86_400),
    hours: Math.floor(remaining / 3_600) % 24,
    minutes: Math.floor(remaining / 60) % 60,
    seconds: remaining % 60,
  };
}

function Logo({
  size,
  eyeRef,
  svgRef,
}: {
  size: "small" | "large";
  eyeRef?: RefObject<SVGGElement | null>;
  svgRef?: RefObject<SVGSVGElement | null>;
}) {
  const gradientId = `rangsar-gradient-${size}`;

  return (
    <svg
      ref={svgRef}
      className={`logo-${size}`}
      viewBox="0 0 1080 1080"
      role={size === "large" ? "img" : undefined}
      aria-label={size === "large" ? "Rangsar logo" : undefined}
      aria-hidden={size === "small" ? true : undefined}
    >
      <defs>
        <linearGradient id={gradientId} x1="0.85" y1="0" x2="0.15" y2="1">
          <stop offset="0" stopColor="#630aef" />
          <stop offset="1" stopColor="#2f0062" />
        </linearGradient>
      </defs>
      <path className="logo-ring" pathLength="1" d={ringPath} fill={`url(#${gradientId})`} />
      <path className="logo-curve" pathLength="1" d={curvePath} fill={`url(#${gradientId})`} />
      <g ref={eyeRef} className="logo-eye">
        <circle cx="540.4" cy="417.9" r="64.4" fill="#FFB800" />
      </g>
    </svg>
  );
}

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let pointer = { x: -999, y: -999 };
    const particles: (Particle & { radius: number })[] = [];
    const bursts: (BurstParticle & { radius: number })[] = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(100, Math.max(40, Math.round((width * height) / 16_000)));
      while (particles.length < count) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 1.1 + 1,
          color: planets[particles.length % planets.length].color,
        });
      }
      particles.length = count;
    };

    const movePointer = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
    };
    const burst = (event: MouseEvent) => {
      planets.forEach(({ color }, colorIndex) => {
        for (let index = 0; index < 5; index += 1) {
          const angle = (Math.PI * 2 * (colorIndex * 5 + index)) / 30;
          const speed = Math.random() * 2 + 1;
          bursts.push({
            x: event.clientX,
            y: event.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color,
            radius: Math.random() * 1.5 + 1,
            life: 1,
          });
        }
      });
      if (reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        if (!reducedMotion.matches) {
          particle.x = (particle.x + particle.vx + width) % width;
          particle.y = (particle.y + particle.vy + height) % height;
        }

        context.globalAlpha = 0.7;
        context.fillStyle = context.strokeStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();

        const distance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
        if (distance < 160) {
          context.globalAlpha = 1 - distance / 160;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }
      }

      for (let index = bursts.length - 1; index >= 0; index -= 1) {
        const particle = bursts[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.98;
        particle.vy *= 0.98;
        particle.life -= 0.02;
        context.globalAlpha = Math.max(0, particle.life);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
        if (particle.life <= 0) bursts.splice(index, 1);
      }

      context.globalAlpha = 1;
      if (!reducedMotion.matches || bursts.length > 0) {
        frame = window.requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      resize();
      if (reducedMotion.matches) draw();
    };

    resize();
    draw();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", movePointer, { passive: true });
    window.addEventListener("click", burst);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("click", burst);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}

function CountdownDisplay({ countdown }: { countdown: Countdown | null }) {
  const units: { label: string; value: number | null }[] = [
    { label: "Days", value: countdown?.days ?? null },
    { label: "Hours", value: countdown?.hours ?? null },
    { label: "Minutes", value: countdown?.minutes ?? null },
    { label: "Seconds", value: countdown?.seconds ?? null },
  ];

  return (
    <div className="countdown" role="timer" aria-label="Countdown to launch">
      {units.map(({ label, value }) => (
        <div className="countdown-unit" key={label}>
          <span className="countdown-value" aria-hidden="true">
            <span key={value}>{value === null ? "--" : String(value).padStart(2, "0")}</span>
          </span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function ComingSoon() {
  const eyeRef = useRef<SVGGElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const [countdown, setCountdown] = useState<Countdown | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let previous: number | null = null;
    let reloadTimer = 0;
    const updateCountdown = () => {
      const remaining = launchTime - Date.now();
      setCountdown(getCountdown(Date.now()));
      setLive(remaining <= 0);
      if (previous !== null && previous > 0 && remaining <= 0) {
        reloadTimer = window.setTimeout(() => window.location.reload(), 2500);
      }
      previous = remaining;
    };

    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(reloadTimer);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const moveEye = (event: PointerEvent) => {
      const svg = logoRef.current;
      const eye = eyeRef.current;
      if (!svg || !eye || reducedMotion.matches) return;

      const bounds = svg.getBoundingClientRect();
      const dx = event.clientX - (bounds.left + bounds.width / 2);
      const dy = event.clientY - (bounds.top + bounds.height * 0.387);
      const distance = Math.hypot(dx, dy) || 1;
      const offset = Math.min(distance / 300, 1) * 46;
      eye.setAttribute(
        "transform",
        `translate(${(dx / distance) * offset} ${(dy / distance) * offset})`,
      );
    };
    const resetEye = () => eyeRef.current?.removeAttribute("transform");

    window.addEventListener("pointermove", moveEye, { passive: true });
    window.addEventListener("pointerleave", resetEye);
    return () => {
      window.removeEventListener("pointermove", moveEye);
      window.removeEventListener("pointerleave", resetEye);
    };
  }, []);

  return (
    <main className="launch-page">
      <ParticleField />
      <div className="launch-content">
        <header className="launch-header">
          <div className="wordmark">
            <Logo size="small" />
            <span>RANGSAR</span>
          </div>
          <span className="header-note">
            <span className="status-dot" /> A NEW CHAPTER IS NEAR
          </span>
        </header>

        <section className="hero" aria-labelledby="launch-title">
          <div className="hero-copy">
            <p className="eyebrow"><span /> THE NEXT CHAPTER</p>
            <h1 id="launch-title">The <em>Awakening</em></h1>
            <p className="hero-description">A new light is finding its way into the world.</p>
          </div>

          <div className="mark-stage">
            {planets.map((planet, index) => (
              <span
                key={planet.name}
                className="planet-orbit"
                style={
                  {
                    "--orbit-size": `${72 + index * 6}%`,
                    "--orbit-duration": `${18 + index * 7}s`,
                    "--orbit-delay": `${-index * 5}s`,
                    "--planet-color": planet.color,
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                <i />
              </span>
            ))}
            <span className="orbit-guide" aria-hidden="true" />
            <Logo size="large" eyeRef={eyeRef} svgRef={logoRef} />
          </div>

          <p className="hero-aside">A little more color<br />in everything.</p>
        </section>

        <section className="launch-details" aria-label="Launch details">
          <p className="launch-message">
            {live ? "We are live. Welcome." : "Something meaningful is becoming visible."}
          </p>
          {!live && (
            <>
              <CountdownDisplay countdown={countdown} />
              <p className="launch-date">01 JANUARY 2027 <span>·</span> 00:00 KABUL TIME</p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
