import {
	AdditiveBlending,
	type Blending,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	Group,
	LineCurve3,
	Mesh,
	MeshBasicMaterial,
	NormalBlending,
	PerspectiveCamera,
	Quaternion,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	SRGBColorSpace,
	TorusGeometry,
	TubeGeometry,
	Vector3,
	WebGLRenderer,
} from "three";

export type MainlineTheme = "light" | "dark";

export interface MainlineHandle {
	setTheme(theme: MainlineTheme): void;
	setScroll(progress: number): void;
	setPaused(paused: boolean): void;
	dispose(): void;
}

export interface MainlineOptions {
	canvas: HTMLCanvasElement;
	container: HTMLElement;
	theme: MainlineTheme;
	compact: boolean;
	onContextLost: () => void;
}

interface Palette {
	main: number;
	branch: number;
	rim: number;
	accent: number;
	bead: number;
	mainAlpha: number;
	branchAlpha: number;
	glowAlpha: number;
	blending: Blending;
}

const PALETTES: Record<MainlineTheme, Palette> = {
	light: {
		main: 0x18181b,
		branch: 0x3f3f46,
		rim: 0xb4b4bb,
		accent: 0x2563eb,
		bead: 0x09090b,
		mainAlpha: 0.9,
		branchAlpha: 0.62,
		glowAlpha: 0.22,
		blending: NormalBlending,
	},
	dark: {
		main: 0xe4e4e7,
		branch: 0xa1a1aa,
		rim: 0x52525b,
		accent: 0x6aa8ff,
		bead: 0xfafafa,
		mainAlpha: 0.92,
		branchAlpha: 0.7,
		glowAlpha: 0.7,
		blending: AdditiveBlending,
	},
};

const MAIN_X0 = -12;
const MAIN_LEN = 24;
const REVIEW_AT = 0.8;
const DRIFT = 0.15;
const PASS_RATE = 0.84;
const SHAPES = [
	{ length: 1.9, height: 0.72 },
	{ length: 2.4, height: 0.98 },
	{ length: 2.9, height: 1.22 },
	{ length: 3.4, height: 1.46 },
];
const TARGET = new Vector3(0.9, 0.72, 0);
const BASE_YAW = -0.5;
const BASE_PITCH = 0.34;
const HALF_W = 2.1;
const HALF_H = 1.45;

const GROW = 0;
const REVIEW = 1;
const MERGE = 2;
const SETTLE = 3;
const FAIL = 4;
const IDLE = 5;

const VERTEX = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
void main() {
	vUv = uv;
	vec4 mv = modelViewMatrix * vec4(position, 1.0);
	vView = mv.xyz;
	vNormal = normalize(normalMatrix * normal);
	gl_Position = projectionMatrix * mv;
}
`;

const FRAGMENT = `
uniform vec3 uColor;
uniform vec3 uRim;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uReveal;
uniform float uTip;
uniform float uTipGlow;
uniform vec4 uPulse;
uniform vec4 uGain;
uniform vec2 uFog;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vView;
float band(float x, float c, float w) { float d = (x - c) / w; return exp(-d * d); }
void main() {
	if (vUv.x > uReveal) discard;
	float facing = abs(dot(normalize(vNormal), normalize(-vView)));
	vec3 col = mix(uRim, uColor, smoothstep(0.05, 0.85, facing));
	float glow = uTipGlow * band(vUv.x, uTip, 0.04);
	glow += uGain.x * band(vUv.x, uPulse.x, 0.012) + uGain.y * band(vUv.x, uPulse.y, 0.012);
	glow += uGain.z * band(vUv.x, uPulse.z, 0.012) + uGain.w * band(vUv.x, uPulse.w, 0.012);
	col = mix(col, uAccent, clamp(glow, 0.0, 1.0));
	float fog = smoothstep(uFog.y, uFog.x, -vView.z);
	gl_FragColor = vec4(col, uAlpha * fog * (1.0 + 0.25 * clamp(glow, 0.0, 1.0)));
	#include <colorspace_fragment>
}
`;

interface Branch {
	group: Group;
	tube: Mesh;
	mat: ShaderMaterial;
	ring: Mesh;
	ringMat: MeshBasicMaterial;
	bead: Mesh;
	beadMat: MeshBasicMaterial;
	glow: Sprite;
	shape: number;
	state: number;
	t: number;
	dur: number;
	u: number;
	alpha: number;
	flash: number;
	pass: boolean;
}

interface Node {
	mesh: Mesh;
	mat: MeshBasicMaterial;
	age: number;
	active: boolean;
}

interface Pulse {
	x: number;
	life: number;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function seeded(seed: number) {
	let s = seed;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function glowTexture(size: number): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
		g.addColorStop(0, "rgba(255,255,255,1)");
		g.addColorStop(0.22, "rgba(255,255,255,0.45)");
		g.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

function arcCurve(length: number, height: number): CatmullRomCurve3 {
	const p = (x: number, y: number) => new Vector3(x * length, y * height, 0);
	return new CatmullRomCurve3(
		[p(0, 0), p(0.1, 0.38), p(0.28, 0.86), p(0.52, 1), p(0.76, 0.78), p(0.92, 0.32), p(1, 0)],
		false,
		"centripetal",
	);
}

export function createMainline(options: MainlineOptions): MainlineHandle | null {
	const { canvas, container, compact } = options;

	let renderer: WebGLRenderer;
	try {
		renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
	} catch {
		return null;
	}

	const maxDpr = compact ? 1.5 : 1.75;
	let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
	renderer.setPixelRatio(dpr);
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const camera = new PerspectiveCamera(30, 1, 0.1, 60);
	const random = seeded(20261205);

	const disposables: Array<{ dispose: () => void }> = [];
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.push(item);
		return item;
	};

	const thickness = compact ? 1.7 : 1;
	const glowTex = track(glowTexture(64));
	const fog = { value: [8, 20] as [number, number] };

	const wireMaterial = (alpha: number) =>
		track(
			new ShaderMaterial({
				vertexShader: VERTEX,
				fragmentShader: FRAGMENT,
				transparent: true,
				depthWrite: false,
				uniforms: {
					uColor: { value: new Color() },
					uRim: { value: new Color() },
					uAccent: { value: new Color() },
					uAlpha: { value: alpha },
					uReveal: { value: 1 },
					uTip: { value: -1 },
					uTipGlow: { value: 0 },
					uPulse: { value: [-1, -1, -1, -1] },
					uGain: { value: [0, 0, 0, 0] },
					uFog: fog,
				},
			}),
		);

	const mainGeo = track(new TubeGeometry(new LineCurve3(new Vector3(MAIN_X0, 0, 0), new Vector3(MAIN_X0 + MAIN_LEN, 0, 0)), 64, 0.024 * thickness, 10, false));
	const mainMat = wireMaterial(1);
	scene.add(new Mesh(mainGeo, mainMat));

	const curves = SHAPES.map((s) => arcCurve(s.length, s.height));
	const branchGeos = curves.map((c) => track(new TubeGeometry(c, 140, 0.013 * thickness, 8, false)));
	const ringGeo = track(new TorusGeometry(0.105, 0.0075 * thickness, 8, 56));
	const sphereGeo = track(new SphereGeometry(1, 24, 12));
	const zAxis = new Vector3(0, 0, 1);
	const ringPose = curves.map((c) => ({
		position: c.getPointAt(REVIEW_AT),
		quaternion: new Quaternion().setFromUnitVectors(zAxis, c.getTangentAt(REVIEW_AT)),
	}));

	const glowMats: SpriteMaterial[] = [];
	const makeGlow = (scale: number) => {
		const mat = track(new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0 }));
		glowMats.push(mat);
		const sprite = new Sprite(mat);
		sprite.scale.setScalar(scale);
		return sprite;
	};

	const slotCount = compact ? 4 : 6;
	const branches: Branch[] = Array.from({ length: slotCount }, () => {
		const mat = wireMaterial(0);
		const tube = new Mesh(branchGeos[0], mat);
		const ringMat = track(new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 }));
		const ring = new Mesh(ringGeo, ringMat);
		const beadMat = track(new MeshBasicMaterial({ transparent: true, opacity: 0 }));
		const bead = new Mesh(sphereGeo, beadMat);
		bead.scale.setScalar(0.055 * Math.sqrt(thickness));
		const glow = makeGlow(0.5);
		const group = new Group();
		group.add(tube, ring, bead, glow);
		group.visible = false;
		scene.add(group);
		return { group, tube, mat, ring, ringMat, bead, beadMat, glow, shape: 0, state: IDLE, t: 0, dur: 1, u: 0, alpha: 0, flash: 0, pass: true };
	});

	const nodes: Node[] = Array.from({ length: 28 }, () => {
		const mat = track(new MeshBasicMaterial({ transparent: true }));
		const mesh = new Mesh(sphereGeo, mat);
		mesh.scale.setScalar(0.042 * Math.sqrt(thickness));
		mesh.visible = false;
		scene.add(mesh);
		return { mesh, mat, age: 0, active: false };
	});

	const pulses: Pulse[] = Array.from({ length: 4 }, () => ({ x: 0, life: 0 }));

	let palette = PALETTES[options.theme];
	const colors = { main: new Color(), branch: new Color(), rim: new Color(), accent: new Color(), bead: new Color() };
	const tmp = new Color();

	const applyTheme = (theme: MainlineTheme) => {
		palette = PALETTES[theme];
		colors.main.set(palette.main);
		colors.branch.set(palette.branch);
		colors.rim.set(palette.rim);
		colors.accent.set(palette.accent);
		colors.bead.set(palette.bead);
		mainMat.uniforms.uColor.value.copy(colors.main);
		mainMat.uniforms.uRim.value.copy(colors.rim);
		mainMat.uniforms.uAccent.value.copy(colors.accent);
		mainMat.uniforms.uAlpha.value = palette.mainAlpha;
		for (const b of branches) {
			b.mat.uniforms.uColor.value.copy(colors.branch);
			b.mat.uniforms.uRim.value.copy(colors.rim);
			b.mat.uniforms.uAccent.value.copy(colors.accent);
		}
		for (const mat of glowMats) {
			mat.color.copy(colors.accent);
			mat.blending = palette.blending;
			mat.needsUpdate = true;
		}
	};
	applyTheme(options.theme);

	const spawn = (b: Branch, x: number) => {
		b.shape = Math.floor(random() * SHAPES.length);
		b.tube.geometry = branchGeos[b.shape];
		b.ring.position.copy(ringPose[b.shape].position);
		b.ring.quaternion.copy(ringPose[b.shape].quaternion);
		b.group.position.set(x, 0, 0);
		b.group.rotation.x = (random() * 2 - 1) * 1.05;
		b.group.visible = true;
		b.state = GROW;
		b.t = 0;
		b.dur = 2.6 + random() * 1.1;
		b.u = 0;
		b.alpha = 1;
		b.flash = 0;
		b.pass = random() < PASS_RATE;
	};

	const emitMerge = (x: number) => {
		const node = nodes.find((n) => !n.active);
		if (node) {
			node.active = true;
			node.age = 0;
			node.mesh.position.set(x, 0, 0);
			node.mesh.visible = true;
		}
		const pulse = pulses.reduce((a, p) => (p.life < a.life ? p : a));
		pulse.x = x;
		pulse.life = 1.8;
	};

	const tipPoint = new Vector3();
	const updateBranch = (b: Branch, dt: number) => {
		if (b.state === IDLE) return;
		b.group.position.x += DRIFT * dt;
		b.t += dt / b.dur;
		const k = Math.min(1, b.t);
		switch (b.state) {
			case GROW:
				b.u = REVIEW_AT * easeInOut(k);
				if (k >= 1) {
					b.state = REVIEW;
					b.t = 0;
					b.dur = 0.55 + random() * 0.35;
				}
				break;
			case REVIEW:
				b.flash = Math.min(1, b.flash + dt * 4);
				if (k >= 1) {
					b.t = 0;
					if (b.pass) {
						b.state = MERGE;
						b.dur = 0.75;
					} else {
						b.state = FAIL;
						b.dur = 1.3;
					}
				}
				break;
			case MERGE:
				b.u = REVIEW_AT + (1 - REVIEW_AT) * easeInOut(k);
				if (k >= 1) {
					b.state = SETTLE;
					b.t = 0;
					b.dur = 6 + random() * 2;
					emitMerge(b.group.position.x + SHAPES[b.shape].length);
				}
				break;
			case SETTLE:
				b.flash = Math.max(0, b.flash - dt * 0.8);
				b.alpha = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
				if (k >= 1) b.state = IDLE;
				break;
			case FAIL:
				b.flash = Math.max(0, b.flash - dt * 2);
				b.alpha = 1 - k;
				if (k >= 1) b.state = IDLE;
				break;
		}
		if (b.state === IDLE) b.group.visible = false;
	};

	const writeBranch = (b: Branch) => {
		if (b.state === IDLE) return;
		const passed = b.state === MERGE || b.state === SETTLE;
		const reviewing = b.state === REVIEW;
		const u = b.mat.uniforms;
		u.uReveal.value = b.u + 0.002;
		u.uTip.value = b.u;
		u.uTipGlow.value = b.state === SETTLE || b.state === FAIL ? 0 : passed ? 0.95 : 0.35;
		u.uAlpha.value = palette.branchAlpha * b.alpha;

		const ringLit = passed || (reviewing && b.pass) ? b.flash : 0;
		tmp.copy(colors.branch).lerp(colors.accent, ringLit);
		b.ringMat.color.copy(tmp);
		b.ringMat.opacity = (0.55 + 0.45 * b.flash) * b.alpha * (b.state === FAIL ? 0.6 : 1);

		const beadVisible = b.state !== SETTLE;
		b.bead.visible = beadVisible;
		b.glow.visible = beadVisible;
		if (beadVisible) {
			curves[b.shape].getPointAt(Math.min(1, b.u), tipPoint);
			b.bead.position.copy(tipPoint);
			b.glow.position.copy(tipPoint);
			b.beadMat.color.copy(passed ? colors.accent : colors.bead);
			b.beadMat.opacity = b.alpha;
			b.glow.material.opacity = palette.glowAlpha * b.alpha * (passed ? 1 : 0.45);
		}
	};

	const pulseUv = mainMat.uniforms.uPulse.value as number[];
	const pulseGain = mainMat.uniforms.uGain.value as number[];
	let spawnTimer = 0.2;
	let clock = 0;

	const step = (dt: number) => {
		clock += dt;
		spawnTimer -= dt;
		if (spawnTimer <= 0) {
			const free = branches.find((b) => b.state === IDLE);
			if (free) spawn(free, -2.7 + random() * 2.4);
			spawnTimer = 1.5 + random() * 1.1;
		}
		for (const b of branches) updateBranch(b, dt);
		for (const n of nodes) {
			if (!n.active) continue;
			n.age += dt;
			n.mesh.position.x += DRIFT * dt;
			if (n.mesh.position.x > 9) {
				n.active = false;
				n.mesh.visible = false;
			}
		}
		pulses.forEach((p, i) => {
			if (p.life > 0) {
				p.life -= dt;
				p.x += dt * 2.4;
			}
			pulseUv[i] = (p.x - MAIN_X0) / MAIN_LEN;
			pulseGain[i] = p.life > 0 ? Math.min(1, p.life / 0.9) : 0;
		});
	};

	const write = () => {
		for (const b of branches) writeBranch(b);
		for (const n of nodes) {
			if (!n.active) continue;
			const k = Math.min(1, n.age / 1.6);
			n.mat.color.copy(colors.accent).lerp(colors.main, k);
			n.mat.opacity = palette.mainAlpha;
		}
	};

	const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
	let scrollTarget = 0;
	let scroll = 0;
	let width = 1;
	let height = 1;

	const placeCamera = () => {
		const aspect = width / height;
		camera.aspect = aspect;
		const vHalf = (camera.fov * Math.PI) / 360;
		const hHalf = Math.atan(Math.tan(vHalf) * aspect);
		const distance = Math.max(HALF_W / Math.tan(hHalf), HALF_H / Math.tan(vHalf)) * (1 + scroll * 0.12);
		const yaw = BASE_YAW + Math.sin(clock * 0.07) * 0.04 + pointer.x * 0.07;
		const pitch = BASE_PITCH + scroll * 0.16 + pointer.y * 0.04;
		camera.position.set(
			TARGET.x + Math.sin(yaw) * Math.cos(pitch) * distance,
			TARGET.y + Math.sin(pitch) * distance,
			TARGET.z + Math.cos(yaw) * Math.cos(pitch) * distance,
		);
		camera.lookAt(TARGET);
		camera.updateProjectionMatrix();
		fog.value[0] = distance - 2.5;
		fog.value[1] = distance + 9;
	};

	const ease = (current: number, target: number, rate: number, dt: number) => current + (target - current) * (1 - Math.exp(-rate * dt));

	const render = () => {
		write();
		placeCamera();
		renderer.render(scene, camera);
	};

	const resize = () => {
		const rect = container.getBoundingClientRect();
		width = Math.max(1, rect.width);
		height = Math.max(1, rect.height);
		renderer.setSize(width, height, false);
	};

	let raf = 0;
	let running = false;
	let visible = true;
	let paused = false;
	let last = 0;
	let warmup = 1;
	let samples = 0;
	let sampleTime = 0;
	let downgrades = 0;

	const tick = (now: number) => {
		raf = requestAnimationFrame(tick);
		const raw = (now - last) / 1000;
		last = now;
		const dt = Math.min(raw, 0.05);
		step(dt);
		pointer.x = ease(pointer.x, pointer.tx, 3, dt);
		pointer.y = ease(pointer.y, pointer.ty, 3, dt);
		scroll = ease(scroll, scrollTarget, 6, dt);
		render();

		if (warmup > 0) {
			warmup -= raw;
		} else if (downgrades < 2) {
			sampleTime += raw;
			samples++;
			if (samples >= 90) {
				if (sampleTime / samples > 1 / 42 && dpr > 1) {
					dpr = Math.max(1, dpr * 0.7);
					renderer.setPixelRatio(dpr);
					resize();
					downgrades++;
				} else {
					downgrades = 2;
				}
				samples = 0;
				sampleTime = 0;
			}
		}
	};

	const start = () => {
		if (running || paused || !visible || document.hidden) return;
		running = true;
		last = performance.now();
		raf = requestAnimationFrame(tick);
	};
	const stop = () => {
		if (!running) return;
		running = false;
		cancelAnimationFrame(raf);
	};

	const onPointerMove = (e: PointerEvent) => {
		if (e.pointerType === "touch" || !running) return;
		const rect = container.getBoundingClientRect();
		pointer.tx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / rect.width));
		pointer.ty = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / rect.height));
	};
	const onPointerLeave = () => {
		pointer.tx = 0;
		pointer.ty = 0;
	};
	const onVisibility = () => (document.hidden ? stop() : start());
	const onContextLost = (e: Event) => {
		e.preventDefault();
		stop();
		options.onContextLost();
	};

	const io = new IntersectionObserver(
		(entries) => {
			visible = entries[0]?.isIntersecting ?? true;
			if (visible) start();
			else stop();
		},
		{ rootMargin: "80px" },
	);
	io.observe(container);
	const ro = new ResizeObserver(() => {
		resize();
		if (!running) render();
	});
	ro.observe(container);

	window.addEventListener("pointermove", onPointerMove, { passive: true });
	document.documentElement.addEventListener("pointerleave", onPointerLeave);
	document.addEventListener("visibilitychange", onVisibility);
	canvas.addEventListener("webglcontextlost", onContextLost);

	for (let i = 0; i < 360; i++) step(1 / 30);
	resize();
	render();
	start();

	return {
		setTheme(theme) {
			applyTheme(theme);
			if (!running) render();
		},
		setScroll(progress) {
			scrollTarget = Math.max(0, Math.min(1, progress));
			if (!running) {
				scroll = scrollTarget;
				render();
			}
		},
		setPaused(next) {
			paused = next;
			if (paused) stop();
			else start();
		},
		dispose() {
			stop();
			io.disconnect();
			ro.disconnect();
			window.removeEventListener("pointermove", onPointerMove);
			document.documentElement.removeEventListener("pointerleave", onPointerLeave);
			document.removeEventListener("visibilitychange", onVisibility);
			canvas.removeEventListener("webglcontextlost", onContextLost);
			for (const d of disposables) d.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		},
	};
}
