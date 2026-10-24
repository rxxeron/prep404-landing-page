'use client';

import React, { useEffect, useRef, useState } from 'react';

export default function Mascot3DBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pCanvasRef = useRef<HTMLCanvasElement>(null);

  const mascotRigRef = useRef<HTMLDivElement>(null);
  const lSwirlsRef = useRef<HTMLDivElement>(null);
  const lBooksRef = useRef<HTMLDivElement>(null);
  const lBodyRef = useRef<HTMLDivElement>(null);
  const lWingLRef = useRef<HTMLDivElement>(null);
  const lWingRRef = useRef<HTMLDivElement>(null);
  const lHeadRef = useRef<HTMLDivElement>(null);
  const lCrestRef = useRef<HTMLDivElement>(null);
  const lCompassRef = useRef<HTMLDivElement>(null);

  const [modeState, setModeState] = useState<string>('idle');
  const [bubbleText, setBubbleText] = useState<string>('');
  const [bubbleVisible, setBubbleVisible] = useState<boolean>(false);
  const [petScore, setPetScore] = useState<number>(0);
  const [petBadgeVisible, setPetBadgeVisible] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTheme, setActiveTheme] = useState<string>('midnight');

  const bubbleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const petBadgeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerBubble = (text: string, duration = 2400) => {
    setBubbleText(text);
    setBubbleVisible(true);
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => {
      setBubbleVisible(false);
    }, duration);
  };

  // Sound Synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playSfx = (type: 'chirp' | 'squawk' | 'purr' | 'flame' | 'flap' | 'song') => {
    if (!soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'chirp') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'squawk') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.linearRampToValueAtTime(880, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.22);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'purr') {
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const gain = ctx.createGain();
      mod.frequency.setValueAtTime(22, now);
      modGain.gain.setValueAtTime(40, now);
      osc.frequency.setValueAtTime(360, now);
      mod.connect(osc.frequency);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      mod.start(now);
      osc.start(now);
      mod.stop(now + 0.26);
      osc.stop(now + 0.26);
    } else if (type === 'flap') {
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.linearRampToValueAtTime(160, now + 0.15);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (type === 'flame') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.35);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.37);
    } else if (type === 'song') {
      [659.25, 880.0, 987.77, 1318.5].forEach((freq, idx) => {
        const t = now + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    }
  };

  const actionRef = useRef<{
    triggerPoke?: () => void;
    triggerCurious?: () => void;
    triggerFlap?: () => void;
    triggerFlame?: () => void;
    triggerSing?: () => void;
    triggerSleep?: () => void;
    resetView?: () => void;
  }>({});

  useEffect(() => {
    let active = true;
    let animId: number;

    // Background Particle System
    const pCanvas = pCanvasRef.current;
    if (pCanvas) {
      const pCtx = pCanvas.getContext('2d');
      let pWidth = (pCanvas.width = window.innerWidth);
      let pHeight = (pCanvas.height = window.innerHeight);

      const particles: any[] = [];
      for (let i = 0; i < 80; i++) {
        particles.push({
          x: Math.random() * pWidth,
          y: Math.random() * pHeight,
          r: Math.random() * 2.2 + 0.8,
          vy: -(Math.random() * 0.8 + 0.3),
          vx: (Math.random() - 0.5) * 0.4,
          alpha: Math.random() * 0.7 + 0.3,
          color: Math.random() > 0.4 ? '#FDB827' : '#00D2D3'
        });
      }

      const renderParticles = () => {
        if (!active || !pCtx) return;
        pCtx.clearRect(0, 0, pWidth, pHeight);
        for (let p of particles) {
          p.y += p.vy;
          p.x += p.vx;
          if (p.y < -10) {
            p.y = pHeight + 10;
            p.x = Math.random() * pWidth;
          }
          pCtx.beginPath();
          pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          pCtx.fillStyle = p.color;
          pCtx.globalAlpha = p.alpha;
          pCtx.fill();
        }
        requestAnimationFrame(renderParticles);
      };
      renderParticles();
    }

    // Kinematic Rig State
    const sim = {
      mode: 'idle',
      timer: 0,
      jumpY: 0,
      jumpVy: 0,
      pettingStrength: 0,
      mouse: { x: 0, y: 0, normX: 0, normY: 0, active: false },
      lastPointer: { x: 0, y: 0 },
      head: { targetYaw: 0, targetPitch: 0, targetRoll: 0, curYaw: 0, curPitch: 0, curRoll: 0 },
      crestSpring: { pos: 0, vel: 0 },
      wingL: { angle: 0, targetAngle: 0 },
      wingR: { angle: 0, targetAngle: 0 },
      dragOffset: { x: 0, y: 0 },
      rigScale: 0.72
    };

    const updateScale = () => {
      const vh = window.innerHeight;
      const targetHeight = Math.min(vh * 0.82, 850);
      sim.rigScale = targetHeight / 1054;
    };
    updateScale();
    window.addEventListener('resize', updateScale);

    let isDragging = false;
    let dragStart = { x: 0, y: 0 };

    const onMouseMove = (e: MouseEvent) => {
      sim.mouse.x = e.clientX;
      sim.mouse.y = e.clientY;
      sim.mouse.normX = (e.clientX / window.innerWidth) * 2 - 1;
      sim.mouse.normY = (e.clientY / window.innerHeight) * 2 - 1;
      sim.mouse.active = true;

      // Petting
      if (lHeadRef.current && lBodyRef.current) {
        const headRect = lHeadRef.current.getBoundingClientRect();
        const bodyRect = lBodyRef.current.getBoundingClientRect();
        const inHead = e.clientX >= headRect.left && e.clientX <= headRect.right && e.clientY >= headRect.top && e.clientY <= headRect.bottom;
        const inBody = e.clientX >= bodyRect.left && e.clientX <= bodyRect.right && e.clientY >= bodyRect.top && e.clientY <= bodyRect.bottom;

        if (inHead || inBody) {
          const dx = e.clientX - sim.lastPointer.x;
          const dy = e.clientY - sim.lastPointer.y;
          if (Math.sqrt(dx * dx + dy * dy) > 6) {
            sim.pettingStrength = Math.min(1.0, sim.pettingStrength + 0.08);
            if (sim.pettingStrength > 0.4 && sim.mode !== 'pet') {
              sim.mode = 'pet';
              setModeState('pet');
              triggerBubble('❤️ *Warm phoenix purr*');
              playSfx('purr');
            }
            setPetScore(prev => prev + 1);
            setPetBadgeVisible(true);
            if (petBadgeTimerRef.current) clearTimeout(petBadgeTimerRef.current);
            petBadgeTimerRef.current = setTimeout(() => setPetBadgeVisible(false), 1200);
          }
        }
      }
      sim.lastPointer = { x: e.clientX, y: e.clientY };

      if (isDragging) {
        sim.dragOffset.x += (e.clientX - dragStart.x) * 0.15;
        sim.dragOffset.y += (e.clientY - dragStart.y) * 0.15;
        dragStart = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragStart = { x: e.clientX, y: e.clientY };
      if (mascotRigRef.current) {
        const rect = mascotRigRef.current.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          actionRef.current.triggerPoke?.();
        }
      }
    };

    const onMouseUp = () => { isDragging = false; };
    const onMouseLeave = () => { sim.mouse.active = false; isDragging = false; };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mouseleave', onMouseLeave);

    // Register Actions
    actionRef.current.triggerPoke = () => {
      sim.mode = 'poke';
      sim.timer = 0;
      sim.jumpVy = 22;
      sim.crestSpring.vel -= 14;
      sim.wingL.targetAngle = -35;
      sim.wingR.targetAngle = 35;
      setModeState('poke');
      triggerBubble('⚡ *Chirp! Surprised jump!*');
      playSfx('squawk');
    };

    actionRef.current.triggerCurious = () => {
      sim.mode = 'curious';
      sim.timer = 0;
      setModeState('curious');
      triggerBubble('🐣 *Inquisitive head tilt*');
      playSfx('chirp');
    };

    actionRef.current.triggerFlap = () => {
      sim.mode = 'flap';
      sim.timer = 0;
      setModeState('flap');
      triggerBubble('🪶 *Majestic feather flutter!*');
      playSfx('flap');
    };

    actionRef.current.triggerFlame = () => {
      sim.mode = 'flame';
      sim.timer = 0;
      setModeState('flame');
      triggerBubble('🔥 *Phoenix flame surge!*');
      playSfx('flame');
    };

    actionRef.current.triggerSing = () => {
      sim.mode = 'sing';
      sim.timer = 0;
      setModeState('sing');
      triggerBubble('🎶 *Melodic Phoenix Song*');
      playSfx('song');
    };

    actionRef.current.triggerSleep = () => {
      if (sim.mode === 'sleep') {
        sim.mode = 'idle';
        setModeState('idle');
        triggerBubble('✨ *Yawn! Waking up refreshed*');
        playSfx('chirp');
      } else {
        sim.mode = 'sleep';
        setModeState('sleep');
        triggerBubble('😴 *Peaceful phoenix nap...*');
      }
    };

    actionRef.current.resetView = () => {
      sim.dragOffset = { x: 0, y: 0 };
    };

    // Main 2.5D Skeletal Animation Loop
    let lastTime = performance.now();
    const renderLoop = (now: number) => {
      if (!active) return;
      animId = requestAnimationFrame(renderLoop);
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const time = now / 1000;

      sim.timer += delta;

      // Breathing
      const breathPhase = time * 2.4;
      const breathScaleY = 1.0 + Math.sin(breathPhase) * 0.025;
      const breathScaleX = 1.0 - Math.sin(breathPhase) * 0.012;

      // Head 3D Euler Angles
      if (sim.mouse.active && sim.mode !== 'sleep') {
        sim.head.targetYaw = Math.max(-28, Math.min(28, sim.mouse.normX * 26));
        sim.head.targetPitch = Math.max(-18, Math.min(18, -sim.mouse.normY * 16));
        sim.head.targetRoll = sim.mouse.normX * -8;
      } else if (sim.mode === 'sleep') {
        sim.head.targetPitch = 22;
        sim.head.targetYaw = 6;
        sim.head.targetRoll = 4;
      } else {
        sim.head.targetYaw = Math.sin(time * 0.7) * 8;
        sim.head.targetPitch = Math.cos(time * 0.9) * 5;
        sim.head.targetRoll = Math.sin(time * 0.5) * 3;
      }

      sim.head.curYaw += (sim.head.targetYaw - sim.head.curYaw) * 0.09;
      sim.head.curPitch += (sim.head.targetPitch - sim.head.curPitch) * 0.09;
      sim.head.curRoll += (sim.head.targetRoll - sim.head.curRoll) * 0.09;

      // Crest Spring Physics
      const headAccel = (sim.head.targetYaw - sim.head.curYaw) * 0.8;
      const crestForce = -0.2 * sim.crestSpring.pos - 0.78 * sim.crestSpring.vel - headAccel;
      sim.crestSpring.vel += crestForce * delta * 60;
      sim.crestSpring.pos += sim.crestSpring.vel * delta * 60;

      // Behaviors
      let extraHeadRoll = 0;
      let extraHeadPitch = 0;
      if (sim.mode === 'curious') {
        extraHeadRoll = 24;
        extraHeadPitch = -6;
        if (sim.timer > 2.8) { sim.mode = 'idle'; setModeState('idle'); }
      } else if (sim.mode === 'flap') {
        const flapCycle = Math.sin(sim.timer * 22);
        sim.wingL.targetAngle = flapCycle * 32;
        sim.wingR.targetAngle = -flapCycle * 32;
        if (sim.timer > 2.2) {
          sim.wingL.targetAngle = 0;
          sim.wingR.targetAngle = 0;
          sim.mode = 'idle';
          setModeState('idle');
        }
      } else if (sim.mode === 'flame') {
        if (lSwirlsRef.current) {
          lSwirlsRef.current.style.transform = `scale(${1.0 + Math.sin(sim.timer * 18) * 0.12}) rotate(${sim.timer * 15}deg)`;
        }
        if (sim.timer > 3.0) {
          if (lSwirlsRef.current) lSwirlsRef.current.style.transform = '';
          sim.mode = 'idle';
          setModeState('idle');
        }
      } else if (sim.mode === 'sing') {
        extraHeadPitch = -12 + Math.sin(sim.timer * 12) * 6;
        if (sim.timer > 2.6) { sim.mode = 'idle'; setModeState('idle'); }
      } else if (sim.mode === 'pet') {
        sim.pettingStrength = Math.max(0, sim.pettingStrength - delta * 0.4);
        extraHeadRoll = Math.sin(time * 10) * 4;
        if (sim.pettingStrength <= 0.05) { sim.mode = 'idle'; setModeState('idle'); }
      } else if (sim.mode === 'poke') {
        if (sim.jumpY === 0 && sim.timer > 1.2) { sim.mode = 'idle'; setModeState('idle'); }
      }

      sim.wingL.angle += (sim.wingL.targetAngle - sim.wingL.angle) * 0.14;
      sim.wingR.angle += (sim.wingR.targetAngle - sim.wingR.angle) * 0.14;

      // Jump Physics
      if (sim.jumpVy !== 0 || sim.jumpY > 0) {
        sim.jumpY += sim.jumpVy;
        sim.jumpVy -= 1.2;
        if (sim.jumpY <= 0) {
          sim.jumpY = 0;
          sim.jumpVy = 0;
          sim.crestSpring.vel += 8;
        }
      }

      // Apply Layer Transforms
      if (mascotRigRef.current) {
        mascotRigRef.current.style.transform = `scale(${sim.rigScale}) translateY(${-sim.jumpY}px) rotateY(${sim.dragOffset.x}deg) rotateX(${-sim.dragOffset.y}deg)`;
      }
      if (lBodyRef.current) {
        lBodyRef.current.style.transform = `scale(${breathScaleX}, ${breathScaleY})`;
      }
      if (lHeadRef.current) {
        const p = sim.head.curPitch + extraHeadPitch;
        const y = sim.head.curYaw;
        const r = sim.head.curRoll + extraHeadRoll;
        lHeadRef.current.style.transform = `rotateX(${p}deg) rotateY(${y}deg) rotateZ(${r}deg) translateZ(40px)`;
      }
      if (lCrestRef.current) {
        const p = sim.head.curPitch + extraHeadPitch;
        const y = sim.head.curYaw;
        const r = sim.head.curRoll + extraHeadRoll + sim.crestSpring.pos * 0.7;
        lCrestRef.current.style.transform = `rotateX(${p * 0.85}deg) rotateY(${y * 0.85}deg) rotateZ(${r}deg) translateZ(55px)`;
      }
      if (lWingLRef.current) {
        const wingBreath = Math.sin(breathPhase) * 2.5;
        lWingLRef.current.style.transform = `rotateZ(${sim.wingL.angle + wingBreath}deg) rotateY(${sim.head.curYaw * 0.25}deg) translateZ(20px)`;
      }
      if (lWingRRef.current) {
        const wingBreath = Math.sin(breathPhase) * 2.5;
        lWingRRef.current.style.transform = `rotateZ(${sim.wingR.angle - wingBreath}deg) rotateY(${sim.head.curYaw * 0.25}deg) translateZ(20px)`;
      }
      if (lBooksRef.current) {
        lBooksRef.current.style.transform = `translate3d(${sim.mouse.normX * 8}px, ${sim.mouse.normY * 4}px, 0px)`;
      }
      if (lCompassRef.current) {
        const compassBob = Math.sin(time * 2.0) * 14;
        const compassSpin = time * 24;
        lCompassRef.current.style.transform = `translate3d(${sim.mouse.normX * 16}px, ${compassBob + sim.mouse.normY * 12}px, 60px) rotateY(${compassSpin}deg)`;
      }
      if (lSwirlsRef.current && sim.mode !== 'flame') {
        lSwirlsRef.current.style.transform = `translate3d(${-sim.mouse.normX * 20}px, ${-sim.mouse.normY * 14}px, -40px) scale(${1.0 + Math.sin(time * 1.5) * 0.03})`;
      }
    };

    animId = requestAnimationFrame(renderLoop);

    return () => {
      active = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleThemeChange = (theme: string) => {
    setActiveTheme(theme);
    if (!lSwirlsRef.current) return;
    if (theme === 'midnight') {
      lSwirlsRef.current.style.filter = 'drop-shadow(0 0 25px rgba(253, 184, 39, 0.45))';
    } else if (theme === 'inferno') {
      lSwirlsRef.current.style.filter = 'drop-shadow(0 0 35px rgba(238, 56, 56, 0.65))';
    } else if (theme === 'twilight') {
      lSwirlsRef.current.style.filter = 'drop-shadow(0 0 30px rgba(108, 92, 231, 0.55))';
    } else if (theme === 'golden') {
      lSwirlsRef.current.style.filter = 'drop-shadow(0 0 35px rgba(253, 184, 39, 0.7))';
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#0A0F18] text-white select-none font-sans"
    >
      {/* Background Particle Canvas */}
      <canvas ref={pCanvasRef} className="absolute inset-0 pointer-events-none z-[1]" />

      {/* Radial Vignette */}
      <div className="absolute inset-0 pointer-events-none z-[2] bg-[radial-gradient(circle_at_50%_48%,transparent_35%,rgba(10,15,24,0.65)_75%,rgba(10,15,24,0.96)_100%)]" />

      {/* Mascot Floating Thought Bubble */}
      <div
        className={`absolute z-[15] top-[26%] left-1/2 -translate-x-1/2 bg-[#162133]/95 border border-[#FDB827] rounded-xl px-4 py-2 text-white text-sm font-semibold shadow-2xl backdrop-blur-md pointer-events-none transition-all duration-300 ${
          bubbleVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        {bubbleText || '✨ *Warm phoenix trill*'}
      </div>

      {/* Affection Petting Counter Badge */}
      <div
        className={`absolute z-[15] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#FF6B1A]/30 border border-[#FF8E2B] backdrop-blur-md px-5 py-2 rounded-full text-[#FFEAA7] text-sm font-bold flex items-center gap-2 pointer-events-none transition-all duration-300 ${
          petBadgeVisible ? 'opacity-100 -translate-y-16 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        ❤️ Affection +<span>{petScore}</span>
      </div>

      {/* Header HUD */}
      <header className="absolute top-5 left-6 right-6 flex justify-between items-center z-10 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="bg-[#FDB827]/15 border border-[#FDB827] px-3.5 py-1.5 rounded-full flex items-center gap-2 backdrop-blur-md shadow-[0_4px_20px_rgba(253,184,39,0.2)]">
            <span className="w-2 h-2 rounded-full bg-[#2ED573] animate-pulse" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-white">Pathfinder Phoenix</span>
          </div>
          <div className="text-[11px] font-bold text-[#00D2D3] bg-[#00D2D3]/15 border border-[#00D2D3]/40 px-2.5 py-1 rounded-full uppercase tracking-wider">
            {modeState} MODE
          </div>
        </div>

        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            onClick={() => setSoundEnabled(v => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold backdrop-blur-md border border-white/15 transition-all flex items-center gap-1.5 ${
              soundEnabled ? 'bg-[#FDB827]/20 border-[#FDB827] text-[#FDB827]' : 'bg-[#0E1420]/80 text-white/70'
            }`}
          >
            {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
          </button>
          <button
            onClick={() => actionRef.current.resetView?.()}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold backdrop-blur-md bg-[#0E1420]/80 border border-white/15 text-white hover:border-[#FDB827] transition-all"
          >
            🎯 Reset
          </button>
          <button
            onClick={handleFullscreen}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold backdrop-blur-md bg-[#0E1420]/80 border border-white/15 text-white hover:border-[#FDB827] transition-all"
          >
            ⛶ Fullscreen
          </button>
        </div>
      </header>

      {/* Hero Typography */}
      <div className="absolute top-[10%] left-1/2 -translate-x-1/2 text-center pointer-events-none z-[5] w-full max-w-3xl px-4">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-[#FDB827] to-[#FF6B1A] bg-clip-text text-transparent drop-shadow-md">
          Pathfinder Phoenix
        </h1>
        <p className="text-xs md:text-sm font-bold text-slate-400 tracking-widest uppercase mt-1">
          Living 2.5D Skeletal Rig • 3D Parallax & Physics
        </p>
      </div>

      {/* 3D Perspective Puppet Stage */}
      <div className="absolute inset-0 flex justify-center items-center overflow-hidden z-[1] [perspective:1200px]">
        <div
          ref={mascotRigRef}
          className="relative w-[701px] h-[1054px] [transform-style:preserve-3d] [transform-origin:350px_850px] cursor-pointer"
        >
          {/* 1. Aura Swirls */}
          <div
            ref={lSwirlsRef}
            className="absolute -left-[400px] -top-[50px] w-[1507px] h-[1157px] z-[1] opacity-85 mix-blend-screen pointer-events-none drop-shadow-[0_0_25px_rgba(253,184,39,0.45)]"
          >
            <img src="/rig_parts/layer_swirls.png" alt="Aura Swirls" className="w-full h-full block" draggable={false} />
          </div>

          {/* 2. Books Pedestal */}
          <div
            ref={lBooksRef}
            className="absolute left-0 top-[802px] w-[692px] h-[252px] z-[2] [transform-origin:346px_126px] pointer-events-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.85)]"
          >
            <img src="/rig_parts/layer_books.png" alt="Books Pedestal" className="w-full h-full block" draggable={false} />
          </div>

          {/* 3. Left Wing */}
          <div
            ref={lWingLRef}
            className="absolute left-[63px] top-[412px] w-[231px] h-[351px] z-[3] [transform-origin:200px_45px] pointer-events-none drop-shadow-[-8px_12px_25px_rgba(0,0,0,0.5)]"
          >
            <img src="/rig_parts/layer_wing_left.png" alt="Left Wing" className="w-full h-full block" draggable={false} />
          </div>

          {/* 4. Right Wing */}
          <div
            ref={lWingRRef}
            className="absolute left-[448px] top-[408px] w-[253px] h-[355px] z-[4] [transform-origin:30px_45px] pointer-events-none drop-shadow-[8px_12px_25px_rgba(0,0,0,0.5)]"
          >
            <img src="/rig_parts/layer_wing_right.png" alt="Right Wing" className="w-full h-full block" draggable={false} />
          </div>

          {/* 5. Body Torso */}
          <div
            ref={lBodyRef}
            className="absolute left-[187px] top-[407px] w-[346px] h-[437px] z-[5] [transform-origin:173px_420px] pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.65)]"
          >
            <img src="/rig_parts/layer_body.png" alt="Body Torso" className="w-full h-full block" draggable={false} />
          </div>

          {/* 6. Head & Face */}
          <div
            ref={lHeadRef}
            className="absolute left-[170px] top-[181px] w-[490px] h-[289px] z-[6] [transform-origin:200px_255px] pointer-events-none drop-shadow-[0_10px_25px_rgba(0,0,0,0.5)]"
          >
            <img src="/rig_parts/layer_head.png" alt="Head & Face" className="w-full h-full block" draggable={false} />
          </div>

          {/* 7. Crest Feathers */}
          <div
            ref={lCrestRef}
            className="absolute left-[213px] top-0 w-[397px] h-[231px] z-[7] [transform-origin:145px_220px] pointer-events-none drop-shadow-[0_-5px_20px_rgba(255,107,26,0.45)]"
          >
            <img src="/rig_parts/layer_crest.png" alt="Crest Plumes" className="w-full h-full block" draggable={false} />
          </div>

          {/* 8. Floating Compass */}
          <div
            ref={lCompassRef}
            className="absolute left-[510px] top-[280px] w-[260px] h-[260px] z-[8] [transform-origin:130px_130px] pointer-events-none drop-shadow-[0_0_30px_rgba(0,210,211,0.7)]"
          >
            <img src="/rig_parts/layer_compass.png" alt="Pathfinder Compass" className="w-full h-full block" draggable={false} />
          </div>
        </div>
      </div>

      {/* Bottom Interactive Dock */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-10 w-[94%] max-w-4xl pointer-events-auto">
        <div className="text-xs text-slate-400 bg-[#0E1420]/75 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-3 flex-wrap justify-center">
          <span>👀 <b>Track:</b> Move cursor to direct head & gaze</span>
          <span>👆 <b>Poke:</b> Click body to startle / jump</span>
          <span>💆 <b>Pet:</b> Rub head/chest to cuddle</span>
          <span>🔄 <b>Rotate:</b> Drag to tilt in 3D</span>
        </div>

        <div className="flex gap-2 bg-[#0E1420]/85 p-2 rounded-2xl border border-[#FDB827]/25 backdrop-blur-xl shadow-2xl flex-wrap justify-center">
          <button
            onClick={() => actionRef.current.triggerPoke?.()}
            className="bg-gradient-to-r from-[#FF6B1A] to-[#FDB827] text-black font-extrabold px-3.5 py-2 rounded-xl text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all"
          >
            ⚡ Poke / Startle
          </button>
          <button
            onClick={() => actionRef.current.triggerCurious?.()}
            className="bg-white/10 hover:bg-[#FDB827]/20 border border-white/15 hover:border-[#FDB827] text-white font-bold px-3 py-2 rounded-xl text-xs transition-all"
          >
            🐣 Curious Tilt
          </button>
          <button
            onClick={() => actionRef.current.triggerFlap?.()}
            className="bg-white/10 hover:bg-[#FDB827]/20 border border-white/15 hover:border-[#FDB827] text-white font-bold px-3 py-2 rounded-xl text-xs transition-all"
          >
            🪶 Wing Flutter
          </button>
          <button
            onClick={() => actionRef.current.triggerFlame?.()}
            className="bg-white/10 hover:bg-[#FDB827]/20 border border-white/15 hover:border-[#FDB827] text-white font-bold px-3 py-2 rounded-xl text-xs transition-all"
          >
            🔥 Flame Surge
          </button>
          <button
            onClick={() => actionRef.current.triggerSing?.()}
            className="bg-white/10 hover:bg-[#FDB827]/20 border border-white/15 hover:border-[#FDB827] text-white font-bold px-3 py-2 rounded-xl text-xs transition-all"
          >
            🎶 Phoenix Song
          </button>
          <button
            onClick={() => actionRef.current.triggerSleep?.()}
            className="bg-white/10 hover:bg-[#FDB827]/20 border border-white/15 hover:border-[#FDB827] text-white font-bold px-3 py-2 rounded-xl text-xs transition-all"
          >
            😴 Nap / Sleep
          </button>
        </div>
      </div>

      {/* Lighting Theme Picker */}
      <div className="hidden md:flex absolute bottom-6 right-6 gap-2 z-10">
        {[
          { id: 'midnight', bg: 'bg-cyan-500' },
          { id: 'inferno', bg: 'bg-orange-500' },
          { id: 'twilight', bg: 'bg-purple-500' },
          { id: 'golden', bg: 'bg-amber-400' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => handleThemeChange(t.id)}
            className={`w-7 h-7 rounded-full border-2 transition-all ${t.bg} ${
              activeTheme === t.id ? 'scale-110 border-white shadow-[0_0_12px_rgba(255,255,255,0.7)]' : 'border-white/30 opacity-70 hover:opacity-100'
            }`}
            title={`${t.id} lighting theme`}
          />
        ))}
      </div>
    </div>
  );
}
