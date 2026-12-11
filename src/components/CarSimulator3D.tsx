import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  X,
  Camera,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Volume2,
  VolumeX,
  Gamepad2
} from 'lucide-react';
import { Translation, Language } from '../locales.ts';

interface CarSimulator3DProps {
  initialBac: number;
  lang: Language;
  t: Translation;
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function CarSimulator3D({
  initialBac,
  lang,
  t,
  onClose,
  soundEnabled,
  onToggleSound
}: CarSimulator3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  // Simulation State
  const [currentBac, setCurrentBac] = useState<number>(initialBac);
  const [speed, setSpeed] = useState<number>(0);
  const [isIgnitionUnlocked, setIsIgnitionUnlocked] = useState<boolean>(initialBac < 0.05);
  const [drunkBypass, setDrunkBypass] = useState<boolean>(false);
  const [cameraMode, setCameraMode] = useState<'chase' | 'cockpit'>('chase');
  const [isBlowing, setIsBlowing] = useState<boolean>(false);
  const [blowCountdown, setBlowCountdown] = useState<number>(0);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 1024;
    }
    return false;
  });

  // Failed retest while moving: hazards on, ease onto the right shoulder, stop.
  const [pullOver, setPullOver] = useState<'none' | 'pulling' | 'stopped'>('none');
  const [statusOpen, setStatusOpen] = useState<boolean>(false);
  const pullOverRef = useRef<'none' | 'pulling' | 'stopped'>('none');
  const setPullOverPhase = (phase: 'none' | 'pulling' | 'stopped') => {
    pullOverRef.current = phase;
    setPullOver(phase);
  };

  const cameraModeRef = useRef<'chase' | 'cockpit'>('chase');
  const currentBacRef = useRef<number>(initialBac);
  const drunkBypassRef = useRef<boolean>(false);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    currentBacRef.current = currentBac;
  }, [currentBac]);

  useEffect(() => {
    drunkBypassRef.current = drunkBypass;
  }, [drunkBypass]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Raw real-time inputs
  const rawInputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false
  });

  // Delayed input buffer for 350ms drunk input lag
  const inputQueueRef = useRef<
    Array<{
      time: number;
      state: { forward: boolean; backward: boolean; left: boolean; right: boolean; brake: boolean };
    }>
  >([]);

  const effectiveInputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false
  });

  const physicsRef = useRef({
    speed: 0,
    maxSpeed: 38,
    acceleration: 14,
    braking: 28,
    friction: 6,
    steerAngle: 0,
    maxSteer: 0.55,
    carX: 0,
    carZ: 0,
    carHeading: 0,
    isUnlocked: initialBac < 0.05
  });

  const partsRef = useRef<{
    carGroup?: THREE.Group;
    steeringWheel?: THREE.Mesh;
    frontLeftWheel?: THREE.Group;
    frontRightWheel?: THREE.Group;
    rearLeftWheel?: THREE.Group;
    rearRightWheel?: THREE.Group;
    sensorLedRing?: THREE.Mesh;
    taillightMesh?: THREE.Mesh;
    hazardMaterial?: THREE.MeshBasicMaterial;
    screenContext?: CanvasRenderingContext2D;
    screenTexture?: THREE.CanvasTexture;
  }>({});

  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = () => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playClick = () => {
    if (!soundEnabledRef.current) return;
    initAudio();
    if (!audioCtxRef.current) return;
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, audioCtxRef.current.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, audioCtxRef.current.currentTime + 0.04);
    gain.gain.setValueAtTime(0.3, audioCtxRef.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtxRef.current.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    osc.start();
    osc.stop(audioCtxRef.current.currentTime + 0.05);
  };

  // Soft relay tick of the hazard flasher
  const playIndicatorTick = () => {
    if (!soundEnabledRef.current) return;
    initAudio();
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1500, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.012);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.025);
  };

  // Realistic failed crank ("tık-tık-tık-cıvvv") + relay trip
  const playLockoutSound = () => {
    if (!soundEnabledRef.current) return;
    initAudio();
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    // 3 rapid solenoid dead clicks ("tık-tık-tık")
    [0, 0.09, 0.18].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1800, now + offset);
      osc.frequency.exponentialRampToValueAtTime(160, now + offset + 0.035);
      gain.gain.setValueAtTime(0.24, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.045);
    });

    // Brief dying starter whine ("cıvvv") cut off by relay
    const whine = ctx.createOscillator();
    const whineGain = ctx.createGain();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(220, now + 0.24);
    whine.frequency.exponentialRampToValueAtTime(55, now + 0.45);
    whineGain.gain.setValueAtTime(0.14, now + 0.24);
    whineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    whine.connect(whineGain);
    whineGain.connect(ctx.destination);
    whine.start(now + 0.24);
    whine.stop(now + 0.48);

    // Urgent double lockout alert beep
    [0.52, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now + offset);
      osc.frequency.linearRampToValueAtTime(210, now + offset + 0.1);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.14);
    });
  };

  // Realistic rhythmic starter crank -> engine catch & idle rumble
  const playEngineRev = () => {
    if (!soundEnabledRef.current) return;
    initAudio();
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    // 3 compression crank pulses
    [0, 0.17, 0.34].forEach((offset) => {
      const crankOsc = ctx.createOscillator();
      const crankGain = ctx.createGain();
      crankOsc.type = 'sawtooth';
      crankOsc.frequency.setValueAtTime(62, now + offset);
      crankOsc.frequency.linearRampToValueAtTime(98, now + offset + 0.08);
      crankOsc.frequency.linearRampToValueAtTime(58, now + offset + 0.14);
      crankGain.gain.setValueAtTime(0.15, now + offset);
      crankGain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.15);
      crankOsc.connect(crankGain);
      crankGain.connect(ctx.destination);
      crankOsc.start(now + offset);
      crankOsc.stop(now + offset + 0.16);
    });

    // Engine fires up ("vroom") -> settles to idle
    const revOsc = ctx.createOscillator();
    const revGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, now + 0.48);

    revOsc.type = 'sawtooth';
    revOsc.frequency.setValueAtTime(75, now + 0.48);
    revOsc.frequency.linearRampToValueAtTime(165, now + 0.72);
    revOsc.frequency.exponentialRampToValueAtTime(68, now + 1.4);

    revGain.gain.setValueAtTime(0.01, now + 0.48);
    revGain.gain.linearRampToValueAtTime(0.22, now + 0.65);
    revGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    revOsc.connect(filter);
    filter.connect(revGain);
    revGain.connect(ctx.destination);
    revOsc.start(now + 0.48);
    revOsc.stop(now + 1.5);
  };

  const pushRawInput = (patch: Partial<typeof rawInputRef.current>) => {
    Object.assign(rawInputRef.current, patch);
    const delayMs = drunkBypassRef.current && currentBacRef.current >= 0.05 ? 360 : 0;
    const snapshot = { ...rawInputRef.current };
    if (delayMs === 0) {
      effectiveInputRef.current = snapshot;
    } else {
      inputQueueRef.current.push({
        time: performance.now() + delayMs,
        state: snapshot
      });
    }
  };

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) {
        if (!physicsRef.current.isUnlocked && !drunkBypassRef.current) {
          playLockoutSound();
        }
        pushRawInput({ forward: true });
      }
      if (['ArrowDown', 'KeyS'].includes(e.code)) pushRawInput({ backward: true });
      if (['ArrowLeft', 'KeyA'].includes(e.code)) pushRawInput({ left: true });
      if (['ArrowRight', 'KeyD'].includes(e.code)) pushRawInput({ right: true });
      if (['Space'].includes(e.code)) {
        e.preventDefault();
        pushRawInput({ brake: true });
      }
      if (['KeyC'].includes(e.code)) {
        setCameraMode((prev) => (prev === 'chase' ? 'cockpit' : 'chase'));
        playClick();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) pushRawInput({ forward: false });
      if (['ArrowDown', 'KeyS'].includes(e.code)) pushRawInput({ backward: false });
      if (['ArrowLeft', 'KeyA'].includes(e.code)) pushRawInput({ left: false });
      if (['ArrowRight', 'KeyD'].includes(e.code)) pushRawInput({ right: false });
      if (['Space'].includes(e.code)) pushRawInput({ brake: false });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const updateCockpitScreen = (unlocked: boolean, bac: number, spd: number, bypass: boolean) => {
    const ctx = partsRef.current.screenContext;
    const tex = partsRef.current.screenTexture;
    if (!ctx || !tex) return;

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, 256, 128);

    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText('ALCOHOLICAR INTERLOCK MK-1', 12, 24);

    ctx.font = '10px monospace';
    const phase = pullOverRef.current;
    ctx.fillStyle = bypass ? '#ef4444' : unlocked ? '#10b981' : '#d63a33';
    ctx.fillText(
      bypass
        ? 'MODE: IMPAIRED BYPASS!'
        : unlocked
        ? 'STATUS: UNLOCKED'
        : phase === 'pulling'
        ? 'HAZARDS ON: PULLING OVER'
        : phase === 'stopped'
        ? 'HAZARDS ON: STOPPED ON SHOULDER'
        : 'STATUS: RELAY CUT OFF',
      12,
      44
    );

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`BAC: ${bac.toFixed(3)}%`, 12, 70);

    ctx.fillStyle = '#71717a';
    ctx.font = '10px monospace';
    ctx.fillText(`SPEED: ${Math.round(spd * 3.6)} KM/H`, 12, 92);

    ctx.fillStyle = bypass ? '#b91c1c' : unlocked ? '#059669' : '#dc2626';
    ctx.fillRect(12, 102, 232, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(
      bypass ? 'WARNING: +360MS STEERING LAG' : unlocked ? 'STARTER RELAY CLOSED · SAFE' : 'STARTER MOTOR IS DISABLED',
      16,
      112
    );

    tex.needsUpdate = true;
  };

  const trigger3dTest = (targetBac: number) => {
    if (isBlowing) return;
    setIsBlowing(true);
    setBlowCountdown(3);
    setDrunkBypass(false);
    playClick();

    let count = 3;
    const countTimer = setInterval(() => {
      count -= 1;
      setBlowCountdown(count);
      playClick();
      if (count <= 0) {
        clearInterval(countTimer);
        setIsBlowing(false);
        setCurrentBac(targetBac);

        const safe = targetBac < 0.05;
        setIsIgnitionUnlocked(safe);
        physicsRef.current.isUnlocked = safe;
        effectiveInputRef.current = { ...rawInputRef.current };
        inputQueueRef.current = [];

        if (safe) {
          setPullOverPhase('none');
          playEngineRev();
          if (partsRef.current.sensorLedRing) {
            (partsRef.current.sensorLedRing.material as THREE.MeshStandardMaterial).color.set('#10b981');
            (partsRef.current.sensorLedRing.material as THREE.MeshStandardMaterial).emissive.set('#059669');
          }
        } else {
          playLockoutSound();
          // Moving: no sudden stop. Hazards on, ease onto the shoulder.
          if (physicsRef.current.speed > 1.5) setPullOverPhase('pulling');
          setStatusOpen(false);
          if (partsRef.current.sensorLedRing) {
            (partsRef.current.sensorLedRing.material as THREE.MeshStandardMaterial).color.set('#d63a33');
            (partsRef.current.sensorLedRing.material as THREE.MeshStandardMaterial).emissive.set('#d63a33');
          }
        }
      }
    }, 650);
  };

  const toggleDrunkBypass = () => {
    const next = !drunkBypass;
    setDrunkBypass(next);
    drunkBypassRef.current = next;
    physicsRef.current.isUnlocked = next || currentBac < 0.05;
    inputQueueRef.current = [];
    if (next) setPullOverPhase('none');
    else if (currentBac >= 0.05 && physicsRef.current.speed > 1.5) setPullOverPhase('pulling');
    if (next) {
      playEngineRev();
    } else {
      playLockoutSound();
    }
  };

  // Setup Three.js Scene ONCE (uses cameraModeRef so switching camera has 0ms lag!)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07090e');
    scene.fog = new THREE.FogExp2('#07090e', 0.015);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 600);

    const hemiLight = new THREE.HemisphereLight('#60a5fa', '#18181b', 0.45);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.2);
    dirLight.position.set(30, 45, 20);
    dirLight.castShadow = !isSoftwareGl;
    if (dirLight.shadow) {
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 5;
      dirLight.shadow.camera.far = 120;
      dirLight.shadow.camera.left = -30;
      dirLight.shadow.camera.right = 30;
      dirLight.shadow.camera.top = 30;
      dirLight.shadow.camera.bottom = -30;
      dirLight.shadow.bias = -0.0005;
    }
    scene.add(dirLight);

    const groundGeo = new THREE.PlaneGeometry(800, 800);
    const groundMat = new THREE.MeshStandardMaterial({ color: '#0e1117', roughness: 0.85, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const roadLength = 700;
    const roadWidth = 16;
    const roadGeo = new THREE.PlaneGeometry(roadWidth, roadLength);
    const roadMat = new THREE.MeshStandardMaterial({ color: '#12141a', roughness: 0.65, metalness: 0.2 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.02;
    road.receiveShadow = true;
    scene.add(road);

    const dashGroup = new THREE.Group();
    const roadStripeGeo = new THREE.PlaneGeometry(0.3, 5);
    const roadStripeMat = new THREE.MeshBasicMaterial({ color: '#e5e5e5' });
    for (let z = -roadLength / 2; z < roadLength / 2; z += 10) {
      const dash = new THREE.Mesh(roadStripeGeo, roadStripeMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.03, z);
      dashGroup.add(dash);
    }
    scene.add(dashGroup);

    const borderGeo = new THREE.PlaneGeometry(0.25, roadLength);
    const borderMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const leftBorder = new THREE.Mesh(borderGeo, borderMat);
    leftBorder.rotation.x = -Math.PI / 2;
    leftBorder.position.set(-roadWidth / 2 + 0.8, 0.03, 0);
    scene.add(leftBorder);

    const rightBorder = new THREE.Mesh(borderGeo, borderMat);
    rightBorder.rotation.x = -Math.PI / 2;
    rightBorder.position.set(roadWidth / 2 - 0.8, 0.03, 0);
    scene.add(rightBorder);

    const lampGeo = new THREE.CylinderGeometry(0.08, 0.12, 8, 8);
    const lampMat = new THREE.MeshStandardMaterial({ color: '#27272a', metalness: 0.8, roughness: 0.3 });
    const lampArmGeo = new THREE.BoxGeometry(2.5, 0.1, 0.1);
    const lampHeadGeo = new THREE.BoxGeometry(0.8, 0.15, 0.4);
    const lampHeadMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });

    for (let z = -roadLength / 2 + 20; z < roadLength / 2; z += 40) {
      [-roadWidth / 2 - 2, roadWidth / 2 + 2].forEach((xSide) => {
        const lamp = new THREE.Group();
        const pole = new THREE.Mesh(lampGeo, lampMat);
        pole.position.y = 4;
        lamp.add(pole);

        const arm = new THREE.Mesh(lampArmGeo, lampMat);
        arm.position.set(xSide < 0 ? 1 : -1, 7.8, 0);
        lamp.add(arm);

        const lightHead = new THREE.Mesh(lampHeadGeo, lampHeadMat);
        lightHead.position.set(xSide < 0 ? 2 : -2, 7.7, 0);
        lamp.add(lightHead);

        lamp.position.set(xSide, 0, z);
        scene.add(lamp);
      });
    }

    const buildingMat = new THREE.MeshStandardMaterial({ color: '#090b10', roughness: 0.9 });
    for (let i = 0; i < 40; i++) {
      const h = 20 + Math.random() * 45;
      const w = 15 + Math.random() * 25;
      const bGeo = new THREE.BoxGeometry(w, h, w);
      const bMesh = new THREE.Mesh(bGeo, buildingMat);
      const side = (i % 2 === 0 ? 1 : -1) * (50 + Math.random() * 80);
      const zPos = -300 + Math.random() * 600;
      bMesh.position.set(side, h / 2, zPos);
      scene.add(bMesh);
    }

    const car = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(2.0, 0.55, 4.4);
    const carPaintMat = new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.85, roughness: 0.2 });
    const bodyMesh = new THREE.Mesh(bodyGeo, carPaintMat);
    bodyMesh.position.y = 0.55;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    car.add(bodyMesh);

    const splitterGeo = new THREE.BoxGeometry(2.05, 0.1, 0.8);
    const splitterMat = new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.5, roughness: 0.5 });
    const splitter = new THREE.Mesh(splitterGeo, splitterMat);
    splitter.position.set(0, 0.32, -2.1);
    splitter.castShadow = true;
    car.add(splitter);

    const cabinGeo = new THREE.BoxGeometry(1.65, 0.55, 2.2);
    const cabinMat = new THREE.MeshStandardMaterial({ color: '#09090b', metalness: 0.8, roughness: 0.15 });
    const cabinMesh = new THREE.Mesh(cabinGeo, cabinMat);
    cabinMesh.position.set(0, 1.05, 0.1);
    cabinMesh.castShadow = true;
    car.add(cabinMesh);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#1e293b',
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.75
    });
    const windshieldGeo = new THREE.BoxGeometry(1.58, 0.5, 0.05);
    const windshield = new THREE.Mesh(windshieldGeo, glassMat);
    windshield.position.set(0, 1.05, -0.98);
    windshield.rotation.x = -0.35;
    car.add(windshield);

    const dashGeo = new THREE.BoxGeometry(1.5, 0.25, 0.45);
    const dashMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.8 });
    const dashMesh = new THREE.Mesh(dashGeo, dashMat);
    dashMesh.position.set(0, 0.92, -0.65);
    car.add(dashMesh);

    const wheelTorusGeo = new THREE.TorusGeometry(0.18, 0.025, 12, 24);
    const wheelTorusMat = new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.4 });
    const steeringWheel = new THREE.Mesh(wheelTorusGeo, wheelTorusMat);
    steeringWheel.position.set(-0.35, 0.98, -0.4);
    steeringWheel.rotation.x = 0.35;
    car.add(steeringWheel);
    partsRef.current.steeringWheel = steeringWheel;

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256;
    screenCanvas.height = 128;
    const screenCtx = screenCanvas.getContext('2d')!;
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    partsRef.current.screenContext = screenCtx;
    partsRef.current.screenTexture = screenTex;

    const screenGeo = new THREE.PlaneGeometry(0.38, 0.2);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.96, -0.48);
    screenMesh.rotation.x = -0.2;
    car.add(screenMesh);

    const alcDeviceGeo = new THREE.BoxGeometry(0.16, 0.1, 0.06);
    const alcDeviceMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.5, metalness: 0.5 });
    const alcDevice = new THREE.Mesh(alcDeviceGeo, alcDeviceMat);
    alcDevice.position.set(0.24, 0.95, -0.47);
    alcDevice.rotation.x = -0.15;
    car.add(alcDevice);

    const ledRingGeo = new THREE.TorusGeometry(0.025, 0.007, 8, 16);
    const ledRingMat = new THREE.MeshStandardMaterial({
      color: initialBac < 0.05 ? '#10b981' : '#d63a33',
      emissive: initialBac < 0.05 ? '#059669' : '#d63a33',
      emissiveIntensity: 1.5
    });
    const ledRing = new THREE.Mesh(ledRingGeo, ledRingMat);
    ledRing.position.set(0.24, 0.95, -0.43);
    ledRing.rotation.x = -0.15;
    car.add(ledRing);
    partsRef.current.sensorLedRing = ledRing;

    const createWheel = () => {
      const wGroup = new THREE.Group();
      const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 20);
      const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.9 });
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wGroup.add(tire);

      const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.29, 12);
      const rimMat = new THREE.MeshStandardMaterial({ color: '#a1a1aa', metalness: 0.9, roughness: 0.2 });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.z = Math.PI / 2;
      wGroup.add(rim);

      const calGeo = new THREE.BoxGeometry(0.08, 0.16, 0.14);
      const calMat = new THREE.MeshStandardMaterial({ color: '#d63a33', metalness: 0.5, roughness: 0.3 });
      const caliper = new THREE.Mesh(calGeo, calMat);
      caliper.position.set(0, 0.12, 0);
      wGroup.add(caliper);

      return wGroup;
    };

    const flWheel = createWheel();
    flWheel.position.set(-1.08, 0.36, -1.35);
    car.add(flWheel);
    partsRef.current.frontLeftWheel = flWheel;

    const frWheel = createWheel();
    frWheel.position.set(1.08, 0.36, -1.35);
    car.add(frWheel);
    partsRef.current.frontRightWheel = frWheel;

    const rlWheel = createWheel();
    rlWheel.position.set(-1.08, 0.36, 1.35);
    car.add(rlWheel);
    partsRef.current.rearLeftWheel = rlWheel;

    const rrWheel = createWheel();
    rrWheel.position.set(1.08, 0.36, 1.35);
    car.add(rrWheel);
    partsRef.current.rearRightWheel = rrWheel;

    const headlightMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
    const hlGeo = new THREE.BoxGeometry(0.35, 0.12, 0.1);
    const leftHl = new THREE.Mesh(hlGeo, headlightMat);
    leftHl.position.set(-0.75, 0.55, -2.18);
    car.add(leftHl);
    const rightHl = new THREE.Mesh(hlGeo, headlightMat);
    rightHl.position.set(0.75, 0.55, -2.18);
    car.add(rightHl);

    const spotLeft = new THREE.SpotLight('#fef08a', 2.5, 60, Math.PI / 7, 0.4);
    spotLeft.position.set(-0.75, 0.6, -2.2);
    spotLeft.target.position.set(-0.75, 0, -20);
    car.add(spotLeft);
    car.add(spotLeft.target);

    const spotRight = new THREE.SpotLight('#fef08a', 2.5, 60, Math.PI / 7, 0.4);
    spotRight.position.set(0.75, 0.6, -2.2);
    spotRight.target.position.set(0.75, 0, -20);
    car.add(spotRight);
    car.add(spotRight.target);

    const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const tailGeo = new THREE.BoxGeometry(1.85, 0.08, 0.05);
    const tailMesh = new THREE.Mesh(tailGeo, tailMat);
    tailMesh.position.set(0, 0.65, 2.2);
    car.add(tailMesh);
    partsRef.current.taillightMesh = tailMesh;

    // Hazard lamps at the four corners, sharing one material so they blink together
    const hazardMat = new THREE.MeshBasicMaterial({ color: '#3a2a0c' });
    const hazardGeo = new THREE.BoxGeometry(0.2, 0.1, 0.06);
    [
      [-0.98, 0.55, -2.2],
      [0.98, 0.55, -2.2],
      [-0.98, 0.65, 2.22],
      [0.98, 0.65, 2.22]
    ].forEach(([x, y, z]) => {
      const lamp = new THREE.Mesh(hazardGeo, hazardMat);
      lamp.position.set(x, y, z);
      car.add(lamp);
    });
    partsRef.current.hazardMaterial = hazardMat;

    const contactShadowGeo = new THREE.PlaneGeometry(2.4, 4.8);
    const contactShadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.55 });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.03;
    car.add(contactShadow);

    scene.add(car);
    partsRef.current.carGroup = car;

    updateCockpitScreen(initialBac < 0.05, initialBac, 0, false);

    const clock = new THREE.Clock();
    let frameId = 0;
    let totalTime = 0;
    const shoulderX = roadWidth / 2 - 2.6; // right lane edge, wheels clear of the line
    let hazardLit = false;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      totalTime += delta;

      // Flush delayed drunk-input queue
      const now = performance.now();
      while (inputQueueRef.current.length > 0 && inputQueueRef.current[0].time <= now) {
        effectiveInputRef.current = inputQueueRef.current.shift()!.state;
      }

      const p = physicsRef.current;
      const inp = effectiveInputRef.current;
      const isDrunkActive = drunkBypassRef.current && currentBacRef.current >= 0.05;

      if (p.isUnlocked) {
        if (inp.forward) {
          p.speed = Math.min(p.speed + p.acceleration * delta, p.maxSpeed);
        } else if (inp.backward) {
          p.speed = Math.max(p.speed - p.braking * 0.5 * delta, -p.maxSpeed * 0.3);
        } else {
          if (p.speed > 0) p.speed = Math.max(0, p.speed - p.friction * delta);
          else if (p.speed < 0) p.speed = Math.min(0, p.speed + p.friction * delta);
        }

        if (inp.brake) {
          if (p.speed > 0) p.speed = Math.max(0, p.speed - p.braking * delta);
          else if (p.speed < 0) p.speed = Math.min(0, p.speed + p.braking * delta);
        }
      } else if (pullOverRef.current === 'pulling') {
        // Controlled stop: gentle braking, firmer once the car is on the shoulder
        const onShoulder = Math.abs(shoulderX - p.carX) < 0.4;
        const decel = onShoulder ? 7 : 4.5;
        if (p.speed > 0) p.speed = Math.max(0, p.speed - decel * delta);
        else if (p.speed < 0) p.speed = Math.min(0, p.speed + decel * delta);
        if (inp.brake && p.speed > 0) p.speed = Math.max(0, p.speed - p.braking * 0.5 * delta);
        if (Math.abs(p.speed) <= 0.05) {
          p.speed = 0;
          setPullOverPhase('stopped');
        }
      } else {
        if (p.speed > 0) p.speed = Math.max(0, p.speed - p.braking * delta);
      }

      let targetSteer = inp.left ? p.maxSteer : inp.right ? -p.maxSteer : 0;
      if (pullOverRef.current === 'pulling') {
        // Steer toward the right shoulder: pick the heading that gives a calm sideways drift
        const err = shoulderX - p.carX;
        const vx = THREE.MathUtils.clamp(err * 0.9, -3, 3);
        const desiredHeading = p.speed > 1 ? -Math.asin(THREE.MathUtils.clamp(vx / p.speed, -0.3, 0.3)) : 0;
        targetSteer = THREE.MathUtils.clamp((desiredHeading - p.carHeading) * 4, -p.maxSteer, p.maxSteer);
      }
      p.steerAngle = THREE.MathUtils.damp(p.steerAngle, targetSteer, isDrunkActive ? 3.5 : 8, delta);

      // Subtle drunk lateral drift when moving
      const driftBias = isDrunkActive && Math.abs(p.speed) > 1 ? Math.sin(totalTime * 1.3) * 0.14 : 0;

      if (Math.abs(p.speed) > 0.1) {
        const turnMult = p.speed > 0 ? 1 : -1;
        p.carHeading += ((p.steerAngle + driftBias) * (p.speed / p.maxSpeed) * 1.5 * delta) * turnMult;
      }

      p.carX -= Math.sin(p.carHeading) * p.speed * delta;
      p.carZ -= Math.cos(p.carHeading) * p.speed * delta;

      if (p.carZ < -roadLength / 2) p.carZ = roadLength / 2;
      if (p.carZ > roadLength / 2) p.carZ = -roadLength / 2;
      p.carX = Math.max(-roadWidth / 2 + 1.2, Math.min(roadWidth / 2 - 1.2, p.carX));

      if (car) {
        car.position.set(p.carX, 0, p.carZ);
        car.rotation.y = p.carHeading;

        if (partsRef.current.frontLeftWheel && partsRef.current.frontRightWheel) {
          partsRef.current.frontLeftWheel.rotation.y = p.steerAngle;
          partsRef.current.frontRightWheel.rotation.y = p.steerAngle;
        }

        const wheelRollDelta = (p.speed / 0.36) * delta;
        if (partsRef.current.frontLeftWheel) partsRef.current.frontLeftWheel.children[0].rotation.x += wheelRollDelta;
        if (partsRef.current.frontRightWheel) partsRef.current.frontRightWheel.children[0].rotation.x += wheelRollDelta;
        if (partsRef.current.rearLeftWheel) partsRef.current.rearLeftWheel.children[0].rotation.x += wheelRollDelta;
        if (partsRef.current.rearRightWheel) partsRef.current.rearRightWheel.children[0].rotation.x += wheelRollDelta;

        if (partsRef.current.steeringWheel) {
          partsRef.current.steeringWheel.rotation.z = -p.steerAngle * 2.5;
        }

        if (partsRef.current.taillightMesh) {
          (partsRef.current.taillightMesh.material as THREE.MeshBasicMaterial).color.set(
            inp.brake || pullOverRef.current === 'pulling' ? '#ff2222' : '#7f1d1d'
          );
        }

        // Hazard flasher: about 1.25 blinks per second while pulling over or stopped
        const lit = pullOverRef.current !== 'none' && Math.floor(totalTime / 0.4) % 2 === 0;
        if (lit !== hazardLit) {
          hazardLit = lit;
          partsRef.current.hazardMaterial?.color.set(lit ? '#ffb000' : '#3a2a0c');
          if (pullOverRef.current !== 'none') playIndicatorTick();
        }
      }

      // Camera positioning + Drunk Camera Sway
      const swayRoll = isDrunkActive ? Math.sin(totalTime * 1.8) * 0.085 : 0;
      const swayX = isDrunkActive ? Math.cos(totalTime * 1.4) * 0.35 : 0;

      if (cameraModeRef.current === 'chase') {
        const idealOffset = new THREE.Vector3(
          Math.sin(p.carHeading) * 7.5 + swayX,
          3.2 + (isDrunkActive ? Math.sin(totalTime * 2.3) * 0.15 : 0),
          Math.cos(p.carHeading) * 7.5
        );
        camera.position.lerp(
          new THREE.Vector3(p.carX + idealOffset.x, idealOffset.y, p.carZ + idealOffset.z),
          0.12
        );
        camera.lookAt(p.carX, 1.2, p.carZ);
        camera.rotation.z += swayRoll;
      } else {
        const cockpitPos = new THREE.Vector3(
          p.carX - Math.sin(p.carHeading) * 0.35 - Math.cos(p.carHeading) * 0.35,
          1.15,
          p.carZ - Math.cos(p.carHeading) * 0.35 + Math.sin(p.carHeading) * 0.35
        );
        camera.position.copy(cockpitPos);
        const lookTarget = new THREE.Vector3(
          p.carX - Math.sin(p.carHeading) * 15 + swayX * 2,
          1.0 + (isDrunkActive ? Math.sin(totalTime * 2.1) * 0.25 : 0),
          p.carZ - Math.cos(p.carHeading) * 15
        );
        camera.lookAt(lookTarget);
        camera.rotation.z += swayRoll * 1.25;
      }

      if (Math.random() < 0.25) {
        updateCockpitScreen(p.isUnlocked, currentBacRef.current, p.speed, isDrunkActive);
      }

      setSpeed(p.speed);
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      groundGeo.dispose();
      groundMat.dispose();
    };
  }, []);

  const resetCarPosition = () => {
    physicsRef.current.carX = 0;
    physicsRef.current.carZ = 0;
    physicsRef.current.carHeading = 0;
    physicsRef.current.speed = 0;
    setPullOverPhase('none');
    playClick();
  };

  const isImpairedShaderActive = drunkBypass && currentBac >= 0.05;

  const localized3D = {
    tr: {
      touchLabel: 'Dokunmatik',
      bypassBtn: 'AlcoholiCar Olmasaydı? (Sarhoş Sürüşü Gör)',
      reLockBtn: 'AlcoholiCar Kilidini Geri Aç (Güvenli Mod)',
      shaderBanner: 'FARKINDALIK MODU AKTİF: Tünel Görüşü · Renk Kayması · +360ms Refleks Gecikmesi',
      lockedDesc: 'AlcoholiCar marş rölesi AÇIK (kesik). Gaz pedalı tepkisiz.',
      bypassStatusLong: 'Bypass & Algı Kaybı Aktif',
      bypassStatus: 'Bypass Aktif',
      starterOpen: 'Marş Açık',
      starterLocked: 'Marş Kilitli',
      terminalLocked: 'Terminal 50 Kilitli',
      hudTitle: 'Sürüş Verileri',
      awarenessTitle: 'Farkındalık modu',
      pullingShort: 'Kenara çekiliyor',
      stoppedShort: 'Kenarda durdu',
      details: 'Ayrıntı',
      close: 'Kapat',
      analyzing: 'Nefes Örneği Analiz Ediliyor...',
      seconds: 'sn',
      pullingTitle: 'Dörtlüler açık, araç kenara çekiliyor',
      pullingDesc: 'Ölçüm sınırın üzerinde. Simülasyonda araç ani fren yapmadan yavaşlıyor ve sağ banket tarafına yanaşıyor. Durduktan sonra marş kilitli kalıyor.',
      stoppedTitle: 'Araç kenarda durdu',
      stoppedDesc: 'Dörtlüler yanıyor. Yeniden sürmek için sınırın altında bir test gerekiyor.',
      gas: 'GAZ',
      rev: 'GERİ',
      brake: 'FREN'
    },
    en: {
      touchLabel: 'Touch HUD',
      bypassBtn: 'What if Bypassed? (Feel Drunk Driving)',
      reLockBtn: 'Re-Engage AlcoholiCar Lockout',
      shaderBanner: 'AWARENESS MODE: Tunnel Vision · Chromatic Shift · +360ms Steering Lag',
      lockedDesc: 'AlcoholiCar starter relay is OPEN. Gas pedal is unresponsive.',
      bypassStatusLong: 'Bypass & Impairment Active',
      bypassStatus: 'Bypass Active',
      starterOpen: 'Starter Open',
      starterLocked: 'Starter Locked',
      terminalLocked: 'Terminal 50 Locked',
      hudTitle: 'Drive Data',
      awarenessTitle: 'Awareness mode',
      pullingShort: 'Pulling over',
      stoppedShort: 'Stopped',
      details: 'Details',
      close: 'Close',
      analyzing: 'Analyzing Breath Sample...',
      seconds: 's',
      pullingTitle: 'Hazard lights on, pulling over',
      pullingDesc: 'The reading is over the limit. In this simulation the car slows down without a sudden stop and moves onto the right shoulder. Once stopped, the starter stays locked.',
      stoppedTitle: 'Stopped on the shoulder',
      stoppedDesc: 'Hazard lights are on. A test under the limit is needed to drive again.',
      gas: 'GAS',
      rev: 'REV',
      brake: 'BRAKE'
    },
    de: {
      touchLabel: 'Touch',
      bypassBtn: 'Ohne Sperre? (Alkoholfahrt testen)',
      reLockBtn: 'AlcoholiCar Zündsperre aktivieren',
      shaderBanner: 'WARNEFFEKT AKTIV: Tunnelblick · Farbverschiebung · +360ms Verzögerung',
      lockedDesc: 'Das Starterrelais ist OFFEN. Gaspedal reagiert nicht.',
      bypassStatusLong: 'Bypass & Beeinträchtigung aktiv',
      bypassStatus: 'Bypass aktiv',
      starterOpen: 'Anlasser frei',
      starterLocked: 'Anlasser gesperrt',
      terminalLocked: 'Klemme 50 gesperrt',
      hudTitle: 'Fahrdaten',
      awarenessTitle: 'Warneffekt aktiv',
      pullingShort: 'Fährt rechts ran',
      stoppedShort: 'Angehalten',
      details: 'Details',
      close: 'Schließen',
      analyzing: 'Atemprobe wird analysiert...',
      seconds: 's',
      pullingTitle: 'Warnblinker an, Fahrzeug fährt rechts ran',
      pullingDesc: 'Der Messwert liegt über dem Limit. In der Simulation bremst das Auto ohne Vollbremsung ab und fährt auf den rechten Seitenstreifen. Danach bleibt der Anlasser gesperrt.',
      stoppedTitle: 'Auf dem Seitenstreifen angehalten',
      stoppedDesc: 'Die Warnblinker sind an. Zum Weiterfahren ist ein Test unter dem Limit nötig.',
      gas: 'GAS',
      rev: 'RÜCK',
      brake: 'BREMSE'
    }
  }[lang];

  return (
    <div className="fixed inset-0 z-50 bg-[#111215] flex flex-col font-sans text-[#e4e5e9] animate-fadeIn">
      
      {/* 3D Top Header Bar */}
      <div className="h-14 border-b border-white/[0.08] bg-black px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="font-semibold text-sm text-white truncate font-display">
              <span className="sm:hidden">{t.simulator.experience3dBtn}</span>
              <span className="hidden sm:inline">{t.simulator.sim3dModalTitle}</span>
            </div>
            <div className="text-[11px] text-zinc-400 hidden lg:block truncate">
              {t.simulator.sim3dModalSubtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowTouchPad(!showTouchPad)}
            className={`glass-surface h-9 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors duration-300 ${
              showTouchPad ? 'text-white' : 'text-zinc-400 hover:text-white'
            }`}
            aria-pressed={showTouchPad}
            title={localized3D.touchLabel}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{localized3D.touchLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="glass-surface w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-white"
            title={soundEnabled ? 'Audio On' : 'Audio Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setCameraMode((prev) => (prev === 'chase' ? 'cockpit' : 'chase'));
              playClick();
            }}
            className="glass-surface h-9 px-3 rounded-full text-zinc-200 hover:text-white text-xs font-medium flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {cameraMode === 'chase' ? t.simulator.sim3dCockpit : t.simulator.sim3dChase}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="glass-surface w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-white"
            title={t.simulator.sim3dClose}
            aria-label={t.simulator.sim3dClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Area */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <div
          ref={mountRef}
          className={`w-full h-full cursor-grab active:cursor-grabbing transition-all ${
            isImpairedShaderActive ? 'drunk-vision-canvas' : ''
          }`}
        />

        {/* Drunk Driving Post-Processing Overlay */}
        {isImpairedShaderActive && (
          <>
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 28%, rgba(17, 18, 21, 0.58) 68%, rgba(0, 0, 0, 0.94) 100%)'
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 mix-blend-screen opacity-40"
              style={{
                boxShadow: 'inset 10px 0 36px rgba(214, 58, 51, 0.55), inset -10px 0 36px rgba(183, 28, 28, 0.5)'
              }}
            />
          </>
        )}

        {/* In-Cockpit / On-HUD Diagnostic Overlay */}
        <div className="glass-surface absolute top-3 left-3 sm:top-4 sm:left-4 px-3.5 py-3 rounded-[18px] text-xs space-y-2 pointer-events-none w-[38%] max-w-[240px] sm:max-w-xs sm:w-auto">
          <div className="hidden sm:flex items-center justify-between gap-2 border-b border-white/10 pb-1.5 text-[11px] text-zinc-400">
            <span>{localized3D.hudTitle}</span>
            <span className={isImpairedShaderActive ? 'text-[#d63a33] font-semibold' : isIgnitionUnlocked ? 'text-[#22c55e] font-semibold' : 'text-[#d63a33] font-semibold'}>
              {isImpairedShaderActive ? localized3D.bypassStatus : isIgnitionUnlocked ? localized3D.starterOpen : localized3D.starterLocked}
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-zinc-400 text-xs">{t.simulator.sim3dSpeed}</span>
            <span className="text-xl sm:text-2xl font-display font-bold text-white tabular-nums">
              {Math.round(speed * 3.6)} <span className="text-xs font-normal text-zinc-400">km/h</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-zinc-300 text-xs">
            <span>BAC</span>
            <span className={`font-semibold tabular-nums ${currentBac >= 0.05 ? 'text-[#d63a33]' : 'text-[#22c55e]'}`}>
              {currentBac.toFixed(3)}%
            </span>
          </div>

          <div className="text-[11px] text-zinc-400 border-t border-white/10 pt-1.5 hidden sm:block">
            {t.simulator.sim3dControlsHint}
          </div>
        </div>

        {/* Status: a small glass label; tap it for the details and the action */}
        {(isImpairedShaderActive || (!isIgnitionUnlocked && !drunkBypass)) && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex flex-col items-end gap-2 max-w-[54%] sm:max-w-sm">
            <button
              type="button"
              onClick={() => setStatusOpen((o) => !o)}
              aria-expanded={statusOpen}
              className="glass-surface max-w-full h-9 pl-3 pr-3.5 rounded-full flex items-center gap-2 text-xs font-medium text-white"
            >
              <span className="w-2 h-2 rounded-full bg-[#d63a33] shrink-0" aria-hidden="true" />
              <span className="truncate sm:hidden">
                {isImpairedShaderActive
                  ? localized3D.awarenessTitle
                  : pullOver === 'pulling'
                  ? localized3D.pullingShort
                  : pullOver === 'stopped'
                  ? localized3D.stoppedShort
                  : localized3D.starterLocked}
              </span>
              <span className="truncate hidden sm:inline">
                {isImpairedShaderActive
                  ? localized3D.awarenessTitle
                  : pullOver === 'pulling'
                  ? localized3D.pullingTitle
                  : pullOver === 'stopped'
                  ? localized3D.stoppedTitle
                  : t.simulator.sim3dEngineLocked}
              </span>
              <span className="text-zinc-400 shrink-0">{statusOpen ? localized3D.close : localized3D.details}</span>
            </button>
            {statusOpen && (
              <div className="w-[min(20rem,calc(100vw-1.5rem))] p-4 rounded-[18px] bg-[#161617]/95 border border-white/[0.08] text-xs space-y-3">
                <p className="text-zinc-300 leading-relaxed">
                  {isImpairedShaderActive
                    ? localized3D.shaderBanner
                    : pullOver === 'pulling'
                    ? localized3D.pullingDesc
                    : pullOver === 'stopped'
                    ? localized3D.stoppedDesc
                    : localized3D.lockedDesc}
                </p>
                {isImpairedShaderActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      toggleDrunkBypass();
                      setStatusOpen(false);
                    }}
                    className="w-full py-2.5 px-3 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors duration-300"
                  >
                    {localized3D.reLockBtn}
                  </button>
                ) : (
                  pullOver !== 'pulling' && (
                    <button
                      type="button"
                      onClick={() => {
                        toggleDrunkBypass();
                        setStatusOpen(false);
                      }}
                      className="w-full py-2.5 px-3 rounded-full tactile-btn-accent text-white text-xs font-semibold"
                    >
                      {localized3D.bypassBtn}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        )}

        {/* Blowing Animation Modal */}
        {isBlowing && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center pointer-events-none z-30">
            <div className="px-8 py-6 rounded-[24px] bg-[#161617]/95 border border-white/[0.08] text-center space-y-2 max-w-xs">
              <div className="text-zinc-300 text-sm">{localized3D.analyzing}</div>
              <div className="text-4xl font-display font-semibold text-white tabular-nums">{blowCountdown} {localized3D.seconds}</div>
            </div>
          </div>
        )}

        {/* On-Screen Touch Controls */}
        {showTouchPad && (
          <>
            <div className="absolute bottom-24 left-3 sm:left-5 flex gap-2 z-20 touch-none select-none">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  pushRawInput({ left: true });
                }}
                onPointerUp={() => pushRawInput({ left: false })}
                onPointerLeave={() => pushRawInput({ left: false })}
                onPointerCancel={() => pushRawInput({ left: false })}
                className="w-14 h-14 tactile-btn-metal text-white flex items-center justify-center touch-none select-none"
                aria-label="Steer Left"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  pushRawInput({ right: true });
                }}
                onPointerUp={() => pushRawInput({ right: false })}
                onPointerLeave={() => pushRawInput({ right: false })}
                onPointerCancel={() => pushRawInput({ right: false })}
                className="w-14 h-14 tactile-btn-metal text-white flex items-center justify-center touch-none select-none"
                aria-label="Steer Right"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            <div className="absolute bottom-24 right-3 sm:right-5 flex gap-2 z-20 touch-none select-none">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  pushRawInput({ backward: true });
                }}
                onPointerUp={() => pushRawInput({ backward: false })}
                onPointerLeave={() => pushRawInput({ backward: false })}
                onPointerCancel={() => pushRawInput({ backward: false })}
                className="w-12 h-14 tactile-btn-metal text-zinc-200 flex flex-col items-center justify-center font-semibold text-[11px] touch-none select-none"
              >
                <ArrowDown className="w-4 h-4" />
                <span>{localized3D.rev}</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  pushRawInput({ brake: true });
                }}
                onPointerUp={() => pushRawInput({ brake: false })}
                onPointerLeave={() => pushRawInput({ brake: false })}
                onPointerCancel={() => pushRawInput({ brake: false })}
                className="w-14 h-14 tactile-btn-metal text-white flex flex-col items-center justify-center font-semibold text-[11px] touch-none select-none"
              >
                <span>{localized3D.brake}</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (!physicsRef.current.isUnlocked && !drunkBypassRef.current) {
                    playLockoutSound();
                  }
                  pushRawInput({ forward: true });
                }}
                onPointerUp={() => pushRawInput({ forward: false })}
                onPointerLeave={() => pushRawInput({ forward: false })}
                onPointerCancel={() => pushRawInput({ forward: false })}
                className="w-16 h-14 tactile-btn-accent text-white flex flex-col items-center justify-center font-semibold text-[11px] touch-none select-none"
              >
                <ArrowUp className="w-5 h-5" />
                <span>{localized3D.gas}</span>
              </button>
            </div>
          </>
        )}

        {/* Bottom Control Dock */}
        <div className="glass-surface absolute bottom-3 left-1/2 -translate-x-1/2 w-[96%] max-w-3xl pl-2 sm:pl-4 pr-2 py-2 rounded-[22px] sm:rounded-full text-xs flex flex-wrap items-center justify-between gap-x-1 gap-y-2 sm:gap-2 z-20">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-zinc-400 text-xs mr-1 hidden sm:inline">Test BAC:</span>
            <button
              type="button"
              onClick={() => trigger3dTest(0.00)}
              disabled={isBlowing}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs tabular-nums font-medium transition-colors duration-300 ${
                currentBac === 0.00 ? 'bg-white/[0.14] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              0.00%
            </button>
            <button
              type="button"
              onClick={() => trigger3dTest(0.04)}
              disabled={isBlowing}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs tabular-nums font-medium transition-colors duration-300 ${
                currentBac === 0.04 ? 'bg-white/[0.14] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              0.04%
            </button>
            <button
              type="button"
              onClick={() => trigger3dTest(0.08)}
              disabled={isBlowing}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs tabular-nums font-medium transition-colors duration-300 ${
                currentBac >= 0.05 ? 'bg-white/[0.14] text-[#e5484d]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              0.08%+
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={resetCarPosition}
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors duration-300"
              title={t.simulator.sim3dRestartEngine}
              aria-label={t.simulator.sim3dRestartEngine}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-black font-semibold text-xs transition-colors duration-300 whitespace-nowrap"
            >
              {t.simulator.sim3dClose}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
