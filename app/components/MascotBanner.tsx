'use client';

import React, { useEffect, useRef, useState } from 'react';

export default function MascotBanner() {
  const [svgContent, setSvgContent] = useState<string>('');
  const [stageState, setStageState] = useState<'init' | 'walk' | 'wave' | 'fold' | 'idle'>('init');
  const [speechVisible, setSpeechVisible] = useState(false);
  const [brandRevealed, setBrandRevealed] = useState(false);
  const [auraActive, setAuraActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isJumping, setIsJumping] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const footstepIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load Articulated SVG
  useEffect(() => {
    fetch('/mascot_articulated.svg')
      .then(res => res.text())
      .then(text => {
        const cleaned = text.includes('<svg') ? text.slice(text.indexOf('<svg')) : text;
        setSvgContent(cleaned);
      })
      .catch(err => console.error('Error loading articulated SVG:', err));
  }, []);

  // Web Audio Synthesizer
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playSfx = (type: 'step' | 'hello' | 'aura' | 'hop') => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;

    try {
      if (type === 'step') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.09);
      } else if (type === 'hello') {
        [587.33, 880.0].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.12);
          gain.gain.setValueAtTime(0.18, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.36);
        });
      } else if (type === 'aura') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.5);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.66);
      } else if (type === 'hop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(now + 0.21);
      }
    } catch (e) {}
  };

  // Run Choreographed Animation Sequence
  const runSequence = () => {
    timeoutsRef.current.forEach(t => clearTimeout(t));
    timeoutsRef.current = [];
    if (footstepIntervalRef.current) {
      clearInterval(footstepIntervalRef.current);
      footstepIntervalRef.current = null;
    }

    setStageState('init');
    setBrandRevealed(false);
    setSpeechVisible(false);
    setAuraActive(false);

    if (stageRef.current) {
      stageRef.current.style.left = '50%';
      stageRef.current.style.top = '112%';
      stageRef.current.style.transform = 'translate(-50%, 0) scale(0.9)';
    }

    // Step 1: Walk in at 400ms
    timeoutsRef.current.push(
      setTimeout(() => {
        setStageState('walk');
        if (stageRef.current) {
          stageRef.current.style.top = '44%';
          stageRef.current.style.transform = 'translate(-50%, -50%) scale(1.0)';
        }

        footstepIntervalRef.current = setInterval(() => {
          playSfx('step');
        }, 225);
      }, 400)
    );

    // Step 2: Arrive center, Wave Hello at 2600ms
    timeoutsRef.current.push(
      setTimeout(() => {
        if (footstepIntervalRef.current) {
          clearInterval(footstepIntervalRef.current);
          footstepIntervalRef.current = null;
        }
        setStageState('wave');
        setSpeechVisible(true);
        playSfx('hello');
      }, 2600)
    );

    // Step 3: Fold hand to chest at 4800ms
    timeoutsRef.current.push(
      setTimeout(() => {
        setSpeechVisible(false);
        setStageState('fold');
        setAuraActive(true);
        playSfx('aura');

        setTimeout(() => setAuraActive(false), 1200);
      }, 4800)
    );

    // Step 4: Move right at 6500ms
    timeoutsRef.current.push(
      setTimeout(() => {
        if (stageRef.current) {
          stageRef.current.style.left = '76%';
          stageRef.current.style.top = '48%';
          stageRef.current.style.transform = 'translate(-50%, -50%) scale(1.02)';
        }
      }, 6500)
    );

    // Step 5: Reveal brand at 7500ms
    timeoutsRef.current.push(
      setTimeout(() => {
        setBrandRevealed(true);
        setStageState('idle');
      }, 7500)
    );
  };

  useEffect(() => {
    if (svgContent) {
      runSequence();
    }
    return () => {
      timeoutsRef.current.forEach(t => clearTimeout(t));
      if (footstepIntervalRef.current) clearInterval(footstepIntervalRef.current);
    };
  }, [svgContent]);

  // Starfield Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.8 + 0.4,
      alpha: Math.random() * 0.6 + 0.2,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: -Math.random() * 0.35 - 0.1,
      color: Math.random() > 0.4 ? '#FFE8B0' : '#00D2D3'
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.x += s.speedX;
        s.y += s.speedY;
        if (s.y < -10) s.y = canvas.height + 10;
        if (s.x < -10) s.x = canvas.width + 10;
        if (s.x > canvas.width + 10) s.x = -10;

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Cursor Tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (stageState !== 'idle') return;
      const head = document.getElementById('limb-head');
      if (!head || !stageRef.current) return;

      const rect = stageRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.38;

      const deltaX = (e.clientX - centerX) / window.innerWidth;
      const deltaY = (e.clientY - centerY) / window.innerHeight;

      const rot = deltaX * 14;
      const tx = deltaX * 8;
      const ty = deltaY * 8;

      head.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [stageState]);

  const handleMascotClick = () => {
    if (stageState === 'idle') {
      playSfx('hop');
      setIsJumping(true);
      setTimeout(() => setIsJumping(false), 500);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0A0F18] flex items-center font-sans text-white select-none">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-[1]" />
      <div className="absolute inset-0 pointer-events-none z-[2] shadow-[inset_0_0_160px_rgba(0,0,0,0.85)]" />

      {/* Mode Badge */}
      <div className="absolute top-6 right-7 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(0,210,211,0.1)] border border-[rgba(0,210,211,0.3)] text-[#00D2D3] text-[11px] font-bold tracking-wider uppercase z-50 backdrop-blur-md">
        <div className="w-2 h-2 rounded-full bg-[#00D2D3] shadow-[0_0_8px_#00D2D3] animate-pulse" />
        <span>Pure Articulated SVG Rig</span>
      </div>

      {/* Brand Reveal (Left) */}
      <div
        className={`absolute left-[6.5vw] top-[48%] max-w-[480px] z-10 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          brandRevealed
            ? 'opacity-100 pointer-events-auto translate-y-[-50%] translate-x-0'
            : 'opacity-0 pointer-events-none translate-y-[-50%] translate-x-[-20px]'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(253,184,39,0.12)] border border-[rgba(253,184,39,0.35)] text-xs font-bold tracking-wider uppercase text-[#FDB827] mb-5 shadow-[0_0_20px_rgba(253,184,39,0.2)]">
          ⚡ Pathfinder Phoenix Edition
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none bg-gradient-to-br from-white via-[#FFE8B0] to-[#FFB347] bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(255,179,71,0.3)] mb-2">
          PREP404
        </h1>
        <div className="flex items-center gap-3 text-xl md:text-2xl font-extrabold tracking-wider text-[#00D2D3] uppercase mb-5 drop-shadow-[0_0_20px_rgba(0,210,211,0.45)]">
          <div className="w-7 h-1 rounded bg-gradient-to-r from-[#FF6B1A] to-[#00D2D3]" />
          Failure Not Found
        </div>
        <p className="text-sm md:text-base leading-relaxed text-[#94A3B8] mb-6 max-w-[440px]">
          Guiding your path to Bangladesh's top private universities with syllabus-exact practice, 1v1 battle rooms, and smart analytics.
        </p>
        <div className="flex flex-wrap gap-2">
          {['🎯 NSU', '🏛️ BRACU', '⚡ IUB', '💎 AIUB', '🔥 100% Exam Match'].map(pill => (
            <span
              key={pill}
              className="px-3.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-bold text-slate-200 tracking-wide backdrop-blur-md hover:border-[#00D2D3] hover:shadow-[0_0_15px_rgba(0,210,211,0.3)] hover:-translate-y-0.5 transition-all"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Mascot Stage */}
      <div
        ref={stageRef}
        onClick={handleMascotClick}
        className={`absolute w-[clamp(340px,36vw,440px)] h-[clamp(390px,42vw,500px)] z-20 cursor-pointer transition-all duration-[1600ms] ease-[cubic-bezier(0.25,1,0.5,1)] state-${stageState} ${
          isJumping ? 'mascot-jump' : ''
        }`}
      >
        {/* Speech Bubble */}
        <div
          className={`absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-slate-900 font-extrabold text-lg px-5 py-2.5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_25px_rgba(253,184,39,0.4)] whitespace-nowrap z-30 transition-all duration-300 ${
            speechVisible
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-75 translate-y-3 pointer-events-none'
          }`}
        >
          Hello! 👋
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white" />
        </div>

        {/* Hero Aura */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(253,184,39,0.5)_0%,rgba(255,107,26,0.25)_50%,transparent_75%)] pointer-events-none z-10 transition-all duration-700 ${
            auraActive ? 'opacity-100 scale-125' : 'opacity-0 scale-50'
          }`}
        />

        {/* Inlined Articulated SVG */}
        <div
          className="w-full h-full drop-shadow-[0_15px_35px_rgba(0,0,0,0.65)]"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      </div>

      {/* Control Buttons */}
      <div className="absolute bottom-6 right-7 flex items-center gap-3 z-50">
        <button
          onClick={() => {
            initAudio();
            runSequence();
          }}
          className="bg-slate-900/80 border border-white/15 text-slate-300 px-4 py-2 rounded-full text-xs font-semibold hover:bg-white/15 hover:text-white hover:border-[#FDB827] hover:shadow-[0_0_15px_rgba(253,184,39,0.3)] transition-all flex items-center gap-1.5 backdrop-blur-md"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16" />
          </svg>
          Replay
        </button>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="bg-slate-900/80 border border-white/15 text-slate-300 px-4 py-2 rounded-full text-xs font-semibold hover:bg-white/15 hover:text-white hover:border-[#FDB827] transition-all flex items-center gap-1.5 backdrop-blur-md"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </div>

      {/* Embedded Animation Styles */}
      <style jsx global>{`
        .limb {
          transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
        }

        /* Walk */
        .state-walk #limb-legs {
          animation: svgWalkLegs 0.45s infinite alternate ease-in-out;
        }
        @keyframes svgWalkLegs {
          0% { transform: rotate(-16deg) translateY(0); }
          100% { transform: rotate(16deg) translateY(-5px); }
        }

        .state-walk #limb-torso {
          animation: svgWalkTorso 0.225s infinite alternate ease-in-out;
        }
        @keyframes svgWalkTorso {
          0% { transform: translateY(0); }
          100% { transform: translateY(-12px); }
        }

        .state-walk #limb-head {
          animation: svgWalkHead 0.225s infinite alternate ease-in-out;
        }
        @keyframes svgWalkHead {
          0% { transform: translateY(0) rotate(1deg); }
          100% { transform: translateY(-8px) rotate(-1.5deg); }
        }

        .state-walk #limb-wing-front {
          animation: svgWalkArm 0.45s infinite alternate ease-in-out;
        }
        @keyframes svgWalkArm {
          0% { transform: rotate(-12deg); }
          100% { transform: rotate(14deg); }
        }

        .state-walk #limb-tail {
          animation: svgWalkTail 0.45s infinite alternate ease-in-out;
        }
        @keyframes svgWalkTail {
          0% { transform: rotate(-8deg); }
          100% { transform: rotate(8deg); }
        }

        .state-walk #ground-shadow {
          animation: svgShadowStep 0.225s infinite alternate ease-in-out;
        }
        @keyframes svgShadowStep {
          0% { transform: scaleX(1.15) scaleY(1); opacity: 0.55; }
          100% { transform: scaleX(0.85) scaleY(0.85); opacity: 0.35; }
        }

        /* Wave */
        .state-wave #limb-legs {
          transform: rotate(0deg) translateY(0);
        }
        .state-wave #limb-head {
          transform: rotate(8deg) translateY(-4px);
        }
        .state-wave #limb-wing-front {
          animation: svgWaveArm 0.35s infinite alternate ease-in-out;
        }
        @keyframes svgWaveArm {
          0% { transform: rotate(-35deg) translateY(-8px); }
          100% { transform: rotate(-55deg) translateY(-14px); }
        }
        .state-wave #limb-torso {
          transform: translateY(-2px);
        }

        /* Fold Chest */
        .state-fold #limb-wing-front {
          transform: rotate(32deg) translate(-32px, 8px) scale(0.95) !important;
          transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }
        .state-fold #limb-torso {
          transform: scale(1.06) !important;
          transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }
        .state-fold #limb-head {
          transform: rotate(-3deg) translateY(2px) !important;
          transition: transform 0.6s ease-out !important;
        }
        .state-fold #limb-legs {
          transform: rotate(0deg) !important;
        }

        /* Living Idle */
        .state-idle #limb-wing-front {
          transform: rotate(32deg) translate(-32px, 8px) scale(0.95);
        }
        .state-idle #limb-torso {
          animation: svgBreathe 3.4s infinite ease-in-out;
        }
        @keyframes svgBreathe {
          0%, 100% { transform: scaleY(1) scaleX(1); }
          50% { transform: scaleY(1.035) scaleX(1.015); }
        }

        .state-idle #limb-tail {
          animation: svgTailDrift 2.8s infinite ease-in-out;
        }
        @keyframes svgTailDrift {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(4deg); }
        }

        .state-idle #limb-wing-back {
          animation: svgWingDrift 3.2s infinite ease-in-out;
        }
        @keyframes svgWingDrift {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(3deg); }
        }

        /* Click Hop */
        .mascot-jump {
          animation: svgHop 0.5s ease-out forwards;
        }
        @keyframes svgHop {
          0% { transform: translateY(0); }
          40% { transform: translateY(-35px) scale(1.05); }
          75% { transform: translateY(5px) scale(0.98); }
          100% { transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
