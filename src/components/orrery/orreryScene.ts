import {
	AdditiveBlending,
	BufferAttribute,
	BufferGeometry,
	CanvasTexture,
	Color,
	DoubleSide,
	Group,
	LineBasicMaterial,
	LineDashedMaterial,
	LineLoop,
	LineSegments,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	NormalBlending,
	PerspectiveCamera,
	Points,
	PointsMaterial,
	RingGeometry,
	Scene,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	SRGBColorSpace,
	Vector3,
	WebGLRenderer,
	type Blending,
	type Material,
} from "three";
import type { OrreryKind, OrreryTheme } from "./types";

export interface OrreryHandle {
	setTheme(theme: OrreryTheme): void;
	setScroll(progress: number): void;
	setHighlight(kind: OrreryKind | null): void;
	setPaused(paused: boolean): void;
	sendBrief(): void;
	dispose(): void;
}

export interface OrreryOptions {
	canvas: HTMLCanvasElement;
	container: HTMLElement;
	labels: Partial<Record<OrreryKind, HTMLElement | null>>;
	leaders: Partial<Record<OrreryKind, SVGLineElement | null>>;
	theme: OrreryTheme;
	compact: boolean;
	onContextLost: () => void;
}

interface Palette {
	orbit: number;
	orbitOpacity: number;
	gridOpacity: number;
	star: number;
	starOpacity: number;
	core: number;
	builder: number;
	reviewer: number;
	gate: number;
	gateOpacity: number;
	commit: number;
	review: number;
	pass: number;
	fail: number;
	brief: number;
	glow: number;
	glowOpacity: number;
	blending: Blending;
}

const PALETTES: Record<OrreryTheme, Palette> = {
	light: {
		orbit: 0x121417,
		orbitOpacity: 0.22,
		gridOpacity: 0.07,
		star: 0x121417,
		starOpacity: 0.3,
		core: 0x121417,
		builder: 0x121417,
		reviewer: 0xe8932a,
		gate: 0x121417,
		gateOpacity: 0.5,
		commit: 0x30343b,
		review: 0xd8780f,
		pass: 0x2a9a5c,
		fail: 0xc2412d,
		brief: 0x121417,
		glow: 0xe8932a,
		glowOpacity: 0.22,
		blending: NormalBlending,
	},
	dark: {
		orbit: 0xede9e0,
		orbitOpacity: 0.17,
		gridOpacity: 0.055,
		star: 0xede9e0,
		starOpacity: 0.75,
		core: 0xfff3da,
		builder: 0xede9e0,
		reviewer: 0xf2b14c,
		gate: 0xede9e0,
		gateOpacity: 0.42,
		commit: 0xdde5ff,
		review: 0xf6b955,
		pass: 0x7fd69b,
		fail: 0xf08a72,
		brief: 0xfff3da,
		glow: 0xf7c97a,
		glowOpacity: 0.6,
		blending: AdditiveBlending,
	},
};

const BUILDER_RADII = [1.15, 1.6, 2.05];
const BUILDER_SPEED = [0.52, 0.4, 0.31];
const BUILDER_TILT = [0.06, -0.08, 0.04];
const REVIEWER_RADIUS = 2.8;
const REVIEWER_SPEED = 0.15;
const GATE_RADIUS = 3.55;
const GATE_SEGMENTS = 192;
const TRAIL = 12;
const TAU = Math.PI * 2;

const STAGE_TO_REVIEW = 0;
const STAGE_REVIEW = 1;
const STAGE_TO_GATE = 2;
const STAGE_MAIN = 3;
const STAGE_BACK = 4;

interface Commit {
	active: boolean;
	stage: number;
	t: number;
	dur: number;
	builder: number;
	pass: boolean;
	spin: number;
	gateAngle: number;
	from: Vector3;
	ctrl: Vector3;
	to: Vector3;
	pos: Vector3;
	color: Color;
	alpha: number;
	trail: Float32Array;
	trailLen: number;
}

interface Pulse {
	sprite: Sprite;
	life: number;
	dur: number;
	from: number;
	to: number;
	peak: number;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function radialTexture(size: number, stops: Array<[number, string]>): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
		for (const [offset, color] of stops) g.addColorStop(offset, color);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

function ringTexture(size: number): CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.strokeStyle = "#fff";
		ctx.lineWidth = size * 0.045;
		ctx.beginPath();
		ctx.arc(size / 2, size / 2, size * 0.42, 0, TAU);
		ctx.stroke();
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

function circlePoints(radius: number, segments: number, matrix?: Matrix4): Float32Array {
	const out = new Float32Array(segments * 3);
	const v = new Vector3();
	for (let i = 0; i < segments; i++) {
		const a = (i / segments) * TAU;
		v.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
		if (matrix) v.applyMatrix4(matrix);
		out[i * 3] = v.x;
		out[i * 3 + 1] = v.y;
		out[i * 3 + 2] = v.z;
	}
	return out;
}

export function createOrrery(options: OrreryOptions): OrreryHandle | null {
	const { canvas, container, labels, leaders, compact } = options;

	let renderer: WebGLRenderer;
	try {
		renderer = new WebGLRenderer({
			canvas,
			antialias: true,
			alpha: true,
			failIfMajorPerformanceCaveat: true,
		});
	} catch {
		return null;
	}

	const maxDpr = compact ? 1.5 : 1.75;
	let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
	renderer.setPixelRatio(dpr);
	renderer.setClearColor(0x000000, 0);

	const scene = new Scene();
	const camera = new PerspectiveCamera(30, 1, 0.1, 100);
	const rig = new Group();
	const system = new Group();
	const stars = new Group();
	scene.add(stars, rig);
	rig.add(system);

	const disposables: Array<{ dispose: () => void }> = [];
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.push(item);
		return item;
	};

	const dotTex = track(radialTexture(64, [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,0.9)"], [1, "rgba(255,255,255,0)"]]));
	const glowTex = track(radialTexture(128, [[0, "rgba(255,255,255,0.9)"], [0.25, "rgba(255,255,255,0.35)"], [1, "rgba(255,255,255,0)"]]));
	const ringTex = track(ringTexture(128));

	const lineMat = (opacity: number) =>
		track(new LineBasicMaterial({ transparent: true, opacity, depthWrite: false }));

	const gridPositions: number[] = [];
	for (const r of [0.75, 1.5, 2.25, 3.0, 4.25]) {
		const pts = circlePoints(r, 160);
		for (let i = 0; i < 160; i++) {
			const j = (i + 1) % 160;
			gridPositions.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2]);
		}
	}
	for (let i = 0; i < 24; i++) {
		const a = (i / 24) * TAU;
		gridPositions.push(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, Math.cos(a) * 4.25, 0, Math.sin(a) * 4.25);
	}
	const gridGeo = track(new BufferGeometry());
	gridGeo.setAttribute("position", new BufferAttribute(new Float32Array(gridPositions), 3));
	const gridMat = lineMat(0.06);
	system.add(new LineSegments(gridGeo, gridMat));

	const builderMatrices = BUILDER_TILT.map((tilt, i) => new Matrix4().makeRotationX(tilt).multiply(new Matrix4().makeRotationZ(tilt * (i - 1))));
	const orbitMat = lineMat(0.2);
	BUILDER_RADII.forEach((r, i) => {
		const geo = track(new BufferGeometry());
		geo.setAttribute("position", new BufferAttribute(circlePoints(r, 160, builderMatrices[i]), 3));
		system.add(new LineLoop(geo, orbitMat));
	});
	const reviewerMatrix = new Matrix4().makeRotationX(-0.05);
	const reviewerOrbitGeo = track(new BufferGeometry());
	reviewerOrbitGeo.setAttribute("position", new BufferAttribute(circlePoints(REVIEWER_RADIUS, 200, reviewerMatrix), 3));
	const reviewerOrbitMat = lineMat(0.2);
	system.add(new LineLoop(reviewerOrbitGeo, reviewerOrbitMat));

	const gateGeo = track(new BufferGeometry());
	gateGeo.setAttribute("position", new BufferAttribute(circlePoints(GATE_RADIUS, 240), 3));
	const gateMat = track(new LineDashedMaterial({ dashSize: 0.09, gapSize: 0.07, transparent: true, opacity: 0.45, depthWrite: false }));
	const gateLine = new LineLoop(gateGeo, gateMat);
	gateLine.computeLineDistances();
	system.add(gateLine);

	const tickPositions: number[] = [];
	for (let i = 0; i < 72; i++) {
		const a = (i / 72) * TAU;
		const outer = i % 6 === 0 ? GATE_RADIUS + 0.26 : GATE_RADIUS + 0.11;
		tickPositions.push(Math.cos(a) * (GATE_RADIUS + 0.04), 0, Math.sin(a) * (GATE_RADIUS + 0.04), Math.cos(a) * outer, 0, Math.sin(a) * outer);
	}
	const tickGeo = track(new BufferGeometry());
	tickGeo.setAttribute("position", new BufferAttribute(new Float32Array(tickPositions), 3));
	const tickMat = lineMat(0.35);
	system.add(new LineSegments(tickGeo, tickMat));

	const litAlpha = new Float32Array(GATE_SEGMENTS);
	const litColors = new Float32Array(GATE_SEGMENTS * 4);
	const litGeo = track(new BufferGeometry());
	litGeo.setAttribute("position", new BufferAttribute(circlePoints(GATE_RADIUS + 0.01, GATE_SEGMENTS), 3));
	const litColorAttr = new BufferAttribute(litColors, 4);
	litGeo.setAttribute("color", litColorAttr);
	const litMat = track(new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
	system.add(new LineLoop(litGeo, litMat));

	const sphereGeo = track(new SphereGeometry(1, 32, 16));
	const coreMat = track(new MeshBasicMaterial({ transparent: true }));
	const core = new Mesh(sphereGeo, coreMat);
	core.scale.setScalar(0.24);
	system.add(core);

	const coreHaloGeo = track(new BufferGeometry());
	coreHaloGeo.setAttribute("position", new BufferAttribute(circlePoints(0.42, 64), 3));
	const coreHaloMat = lineMat(0.4);
	system.add(new LineLoop(coreHaloGeo, coreHaloMat));

	const glowMats: SpriteMaterial[] = [];
	const makeGlow = (scale: number) => {
		const mat = track(new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
		glowMats.push(mat);
		const sprite = new Sprite(mat);
		sprite.scale.setScalar(scale);
		return sprite;
	};
	const coreGlow = makeGlow(2.4);
	system.add(coreGlow);

	const builderMat = track(new MeshBasicMaterial({ transparent: true }));
	const builders = BUILDER_RADII.map(() => {
		const mesh = new Mesh(sphereGeo, builderMat);
		mesh.scale.setScalar(0.075);
		system.add(mesh);
		return mesh;
	});
	const builderPhase = [0.4, 2.6, 4.4];

	const reviewerMat = track(new MeshBasicMaterial({ transparent: true }));
	const reviewer = new Mesh(sphereGeo, reviewerMat);
	reviewer.scale.setScalar(0.15);
	const reviewerRingGeo = track(new RingGeometry(0.22, 0.245, 64));
	const reviewerRingMat = track(new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false }));
	const reviewerRing = new Mesh(reviewerRingGeo, reviewerRingMat);
	reviewerRing.rotation.x = -Math.PI / 2 + 0.45;
	const reviewerGroup = new Group();
	reviewerGroup.add(reviewer, reviewerRing);
	const reviewerGlow = makeGlow(1.3);
	reviewerGroup.add(reviewerGlow);
	system.add(reviewerGroup);
	let reviewerAngle = 5.2;

	const starCount = compact ? 180 : 360;
	const starPos = new Float32Array(starCount * 3);
	for (let i = 0; i < starCount; i++) {
		const u = Math.random() * 2 - 1;
		const theta = Math.random() * TAU;
		const r = 10 + Math.random() * 8;
		const s = Math.sqrt(1 - u * u);
		starPos[i * 3] = r * s * Math.cos(theta);
		starPos[i * 3 + 1] = r * u * 0.7;
		starPos[i * 3 + 2] = r * s * Math.sin(theta) - 4;
	}
	const starGeo = track(new BufferGeometry());
	starGeo.setAttribute("position", new BufferAttribute(starPos, 3));
	const starMat = track(new PointsMaterial({ size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false, map: dotTex }));
	stars.add(new Points(starGeo, starMat));

	const poolSize = compact ? 30 : 48;
	const commits: Commit[] = Array.from({ length: poolSize }, () => ({
		active: false,
		stage: 0,
		t: 0,
		dur: 1,
		builder: 0,
		pass: true,
		spin: 0,
		gateAngle: 0,
		from: new Vector3(),
		ctrl: new Vector3(),
		to: new Vector3(),
		pos: new Vector3(),
		color: new Color(),
		alpha: 0,
		trail: new Float32Array(TRAIL * 3),
		trailLen: 0,
	}));
	const commitPos = new Float32Array(poolSize * 3);
	const commitCol = new Float32Array(poolSize * 4);
	const commitGeo = track(new BufferGeometry());
	const commitPosAttr = new BufferAttribute(commitPos, 3);
	const commitColAttr = new BufferAttribute(commitCol, 4);
	commitGeo.setAttribute("position", commitPosAttr);
	commitGeo.setAttribute("color", commitColAttr);
	const commitMat = track(new PointsMaterial({ size: 0.24, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, map: dotTex }));
	const commitPoints = new Points(commitGeo, commitMat);
	commitPoints.frustumCulled = false;
	system.add(commitPoints);

	const trailPos = new Float32Array(poolSize * (TRAIL - 1) * 2 * 3);
	const trailCol = new Float32Array(poolSize * (TRAIL - 1) * 2 * 4);
	const trailGeo = track(new BufferGeometry());
	const trailPosAttr = new BufferAttribute(trailPos, 3);
	const trailColAttr = new BufferAttribute(trailCol, 4);
	trailGeo.setAttribute("position", trailPosAttr);
	trailGeo.setAttribute("color", trailColAttr);
	const trailMat = track(new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
	const trailLines = new LineSegments(trailGeo, trailMat);
	trailLines.frustumCulled = false;
	system.add(trailLines);

	const pulses: Pulse[] = Array.from({ length: 12 }, () => {
		const mat = track(new SpriteMaterial({ map: ringTex, transparent: true, depthWrite: false, opacity: 0 }));
		const sprite = new Sprite(mat);
		sprite.visible = false;
		system.add(sprite);
		return { sprite, life: 0, dur: 1, from: 0.1, to: 0.6, peak: 1 };
	});

	const waveGeo = track(new RingGeometry(0.97, 1, 128));
	const waveMats: MeshBasicMaterial[] = [];
	const waves = Array.from({ length: 3 }, () => {
		const mat = track(new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false, opacity: 0 }));
		waveMats.push(mat);
		const mesh = new Mesh(waveGeo, mat);
		mesh.rotation.x = -Math.PI / 2;
		mesh.visible = false;
		system.add(mesh);
		return { mesh, life: 0, active: false };
	});

	let palette = PALETTES[options.theme];
	const tmpColor = new Color();
	const colors = {
		commit: new Color(),
		review: new Color(),
		pass: new Color(),
		fail: new Color(),
	};

	const applyTheme = (theme: OrreryTheme) => {
		palette = PALETTES[theme];
		const lineColor = new Color(palette.orbit);
		gridMat.color.copy(lineColor);
		gridMat.opacity = palette.gridOpacity;
		orbitMat.color.copy(lineColor);
		orbitMat.opacity = palette.orbitOpacity;
		reviewerOrbitMat.color.set(palette.reviewer);
		reviewerOrbitMat.opacity = palette.orbitOpacity * 1.3;
		gateMat.color.set(palette.gate);
		gateMat.opacity = palette.gateOpacity;
		tickMat.color.set(palette.gate);
		tickMat.opacity = palette.gateOpacity * 0.8;
		coreHaloMat.color.set(palette.core);
		coreHaloMat.opacity = palette.orbitOpacity * 1.8;
		coreMat.color.set(palette.core);
		builderMat.color.set(palette.builder);
		reviewerMat.color.set(palette.reviewer);
		reviewerRingMat.color.set(palette.reviewer);
		starMat.color.set(palette.star);
		starMat.opacity = palette.starOpacity;
		for (const mat of glowMats) {
			mat.color.set(palette.glow);
			mat.opacity = palette.glowOpacity;
			mat.blending = palette.blending;
			mat.needsUpdate = true;
		}
		coreGlow.material.color.set(theme === "dark" ? palette.core : palette.glow);
		colors.commit.set(palette.commit);
		colors.review.set(palette.review);
		colors.pass.set(palette.pass);
		colors.fail.set(palette.fail);
		const blendTargets: Material[] = [commitMat, trailMat, litMat, starMat];
		for (const mat of blendTargets) {
			mat.blending = palette.blending;
			mat.needsUpdate = true;
		}
		for (const p of pulses) {
			p.sprite.material.blending = palette.blending;
			p.sprite.material.needsUpdate = true;
		}
		for (const mat of waveMats) {
			mat.color.set(palette.brief);
			mat.blending = palette.blending;
			mat.needsUpdate = true;
		}
	};
	applyTheme(options.theme);

	const builderPos = (i: number, out: Vector3) =>
		out.set(Math.cos(builderPhase[i]) * BUILDER_RADII[i], 0, Math.sin(builderPhase[i]) * BUILDER_RADII[i]).applyMatrix4(builderMatrices[i]);
	const reviewerPos = (out: Vector3) =>
		out.set(Math.cos(reviewerAngle) * REVIEWER_RADIUS, 0, Math.sin(reviewerAngle) * REVIEWER_RADIUS).applyMatrix4(reviewerMatrix);
	const gatePoint = (angle: number, out: Vector3) => out.set(Math.cos(angle) * GATE_RADIUS, 0, Math.sin(angle) * GATE_RADIUS);

	const emitPulse = (at: Vector3, color: Color, from: number, to: number, dur: number, peak = 1) => {
		const p = pulses.find((x) => x.life <= 0);
		if (!p) return;
		p.sprite.position.copy(at);
		p.sprite.material.color.copy(color);
		p.sprite.visible = true;
		p.life = dur;
		p.dur = dur;
		p.from = from;
		p.to = to;
		p.peak = peak;
	};

	const depositLight = (angle: number, amount: number) => {
		const norm = ((angle % TAU) + TAU) % TAU;
		const center = (norm / TAU) * GATE_SEGMENTS;
		for (let k = -4; k <= 4; k++) {
			const idx = (Math.round(center) + k + GATE_SEGMENTS) % GATE_SEGMENTS;
			litAlpha[idx] = Math.min(1.4, litAlpha[idx] + amount * Math.exp(-(k * k) / 6));
		}
	};

	const tmpA = new Vector3();
	const tmpB = new Vector3();

	const spawnCommit = (builder: number) => {
		const c = commits.find((x) => !x.active);
		if (!c) return;
		c.active = true;
		c.stage = STAGE_TO_REVIEW;
		c.t = 0;
		c.dur = 1.5 + Math.random() * 0.7;
		c.builder = builder;
		c.pass = Math.random() > 0.18;
		builderPos(builder, c.from);
		c.pos.copy(c.from);
		c.alpha = 0;
		c.trailLen = 0;
		c.color.copy(colors.commit);
	};

	const bezier = (c: Commit, k: number) => {
		const u = 1 - k;
		c.pos.set(
			u * u * c.from.x + 2 * u * k * c.ctrl.x + k * k * c.to.x,
			u * u * c.from.y + 2 * u * k * c.ctrl.y + k * k * c.to.y,
			u * u * c.from.z + 2 * u * k * c.ctrl.z + k * k * c.to.z,
		);
	};

	const setCtrl = (c: Commit, lift: number) => {
		c.ctrl.copy(c.from).add(c.to).multiplyScalar(0.5);
		c.ctrl.y += lift;
	};

	const updateCommit = (c: Commit, dt: number) => {
		c.t += dt / c.dur;
		const k = Math.min(1, c.t);
		switch (c.stage) {
			case STAGE_TO_REVIEW: {
				reviewerPos(c.to);
				setCtrl(c, 0.85);
				bezier(c, easeInOut(k));
				c.alpha = Math.min(1, c.t * 5);
				c.color.copy(colors.commit).lerp(colors.review, k * k);
				if (c.t >= 1) {
					c.stage = STAGE_REVIEW;
					c.t = 0;
					c.dur = 0.45 + Math.random() * 0.4;
					c.spin = Math.random() * TAU;
					emitPulse(c.to, colors.review, 0.18, 0.75, 0.7, 0.9);
				}
				break;
			}
			case STAGE_REVIEW: {
				reviewerPos(tmpA);
				c.spin += dt * 7;
				c.pos.set(tmpA.x + Math.cos(c.spin) * 0.3, tmpA.y + Math.sin(c.spin * 0.5) * 0.04, tmpA.z + Math.sin(c.spin) * 0.3);
				c.color.copy(colors.review);
				if (c.t >= 1) {
					c.t = 0;
					c.from.copy(c.pos);
					if (c.pass) {
						c.stage = STAGE_TO_GATE;
						c.dur = 0.9 + Math.random() * 0.3;
						c.gateAngle = Math.atan2(tmpA.z, tmpA.x) + 0.18;
					} else {
						c.stage = STAGE_BACK;
						c.dur = 1.3;
					}
				}
				break;
			}
			case STAGE_TO_GATE: {
				gatePoint(c.gateAngle, c.to);
				setCtrl(c, 0.45);
				bezier(c, easeInOut(k));
				c.color.copy(colors.review).lerp(colors.pass, k);
				if (c.t >= 1) {
					c.stage = STAGE_MAIN;
					c.t = 0;
					c.dur = 1.7;
					emitPulse(c.to, colors.pass, 0.15, 0.9, 0.8, 1);
					depositLight(c.gateAngle, 1.1);
				}
				break;
			}
			case STAGE_MAIN: {
				const a = c.gateAngle + easeOut(k) * 0.95;
				gatePoint(a, c.pos);
				depositLight(a, dt * 3.2);
				c.color.copy(colors.pass);
				c.alpha = 1 - k;
				if (c.t >= 1) c.active = false;
				break;
			}
			case STAGE_BACK: {
				builderPos(c.builder, c.to);
				setCtrl(c, -0.55);
				bezier(c, easeInOut(k));
				c.color.copy(colors.fail);
				c.alpha = k > 0.85 ? (1 - k) / 0.15 : 1;
				if (c.t >= 1) {
					emitPulse(c.to, colors.fail, 0.1, 0.5, 0.6, 0.8);
					c.active = false;
				}
				break;
			}
		}

		if (c.trailLen < TRAIL) c.trailLen++;
		c.trail.copyWithin(3, 0, (TRAIL - 1) * 3);
		c.trail[0] = c.pos.x;
		c.trail[1] = c.pos.y;
		c.trail[2] = c.pos.z;
	};

	const writeBuffers = () => {
		const isDark = palette.blending === AdditiveBlending;
		let seg = 0;
		for (let i = 0; i < poolSize; i++) {
			const c = commits[i];
			commitPos[i * 3] = c.pos.x;
			commitPos[i * 3 + 1] = c.pos.y;
			commitPos[i * 3 + 2] = c.pos.z;
			commitCol[i * 4] = c.color.r;
			commitCol[i * 4 + 1] = c.color.g;
			commitCol[i * 4 + 2] = c.color.b;
			commitCol[i * 4 + 3] = c.active ? c.alpha : 0;
			for (let s = 0; s < TRAIL - 1; s++) {
				const base = seg * 6;
				const cbase = seg * 8;
				const visible = c.active && s + 1 < c.trailLen;
				const a0 = visible ? c.alpha * (1 - s / (TRAIL - 1)) * (isDark ? 0.9 : 0.75) : 0;
				const a1 = visible ? c.alpha * (1 - (s + 1) / (TRAIL - 1)) * (isDark ? 0.9 : 0.75) : 0;
				trailPos[base] = c.trail[s * 3];
				trailPos[base + 1] = c.trail[s * 3 + 1];
				trailPos[base + 2] = c.trail[s * 3 + 2];
				trailPos[base + 3] = c.trail[(s + 1) * 3];
				trailPos[base + 4] = c.trail[(s + 1) * 3 + 1];
				trailPos[base + 5] = c.trail[(s + 1) * 3 + 2];
				trailCol[cbase] = c.color.r;
				trailCol[cbase + 1] = c.color.g;
				trailCol[cbase + 2] = c.color.b;
				trailCol[cbase + 3] = a0;
				trailCol[cbase + 4] = c.color.r;
				trailCol[cbase + 5] = c.color.g;
				trailCol[cbase + 6] = c.color.b;
				trailCol[cbase + 7] = a1;
				seg++;
			}
		}
		commitPosAttr.needsUpdate = true;
		commitColAttr.needsUpdate = true;
		trailPosAttr.needsUpdate = true;
		trailColAttr.needsUpdate = true;

		for (let i = 0; i < GATE_SEGMENTS; i++) {
			litColors[i * 4] = colors.pass.r;
			litColors[i * 4 + 1] = colors.pass.g;
			litColors[i * 4 + 2] = colors.pass.b;
			litColors[i * 4 + 3] = Math.min(1, litAlpha[i]);
		}
		litColorAttr.needsUpdate = true;
	};

	const highlight = { brief: 0, builders: 0, reviewer: 0, gate: 0 };
	let highlightTarget: OrreryKind | null = null;
	let dim = 0;

	let briefTimer = 1.2;
	let spawnTimer = 0.3;
	let scrollTarget = 0;
	let scroll = 0;
	const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
	let width = 1;
	let height = 1;
	const timers = new Set<number>();

	const sendBrief = () => {
		const wave = waves.find((w) => !w.active);
		if (wave) {
			wave.active = true;
			wave.life = 0;
			wave.mesh.visible = true;
		}
		emitPulse(tmpB.set(0, 0, 0), tmpColor.set(palette.brief), 0.3, 1.1, 0.9, 0.9);
		BUILDER_RADII.forEach((r, i) => {
			const id = window.setTimeout(() => {
				timers.delete(id);
				spawnCommit(i);
			}, 260 + r * 220);
			timers.add(id);
		});
	};

	const step = (dt: number) => {
		for (let i = 0; i < builders.length; i++) {
			builderPhase[i] += dt * BUILDER_SPEED[i];
			builderPos(i, builders[i].position);
		}
		reviewerAngle += dt * REVIEWER_SPEED;
		reviewerPos(reviewerGroup.position);
		reviewerRing.rotation.z += dt * 0.6;
		system.rotation.y += dt * 0.035;

		spawnTimer -= dt;
		if (spawnTimer <= 0) {
			spawnCommit(Math.floor(Math.random() * builders.length));
			spawnTimer = (compact ? 0.75 : 0.5) + Math.random() * 0.5;
		}
		briefTimer -= dt;
		if (briefTimer <= 0) {
			sendBrief();
			briefTimer = 7 + Math.random() * 3;
		}

		for (const c of commits) if (c.active) updateCommit(c, dt);

		const decay = Math.exp(-dt * 1.4);
		for (let i = 0; i < GATE_SEGMENTS; i++) litAlpha[i] *= decay;

		for (const p of pulses) {
			if (p.life <= 0) continue;
			p.life -= dt;
			const k = 1 - Math.max(0, p.life) / p.dur;
			p.sprite.scale.setScalar(p.from + (p.to - p.from) * easeOut(k));
			p.sprite.material.opacity = p.peak * (1 - k) ** 1.4;
			if (p.life <= 0) p.sprite.visible = false;
		}

		for (const w of waves) {
			if (!w.active) continue;
			w.life += dt;
			const k = Math.min(1, w.life / 1.6);
			w.mesh.scale.setScalar(0.35 + easeOut(k) * 2.0);
			(w.mesh.material as MeshBasicMaterial).opacity = (1 - k) * (palette.blending === AdditiveBlending ? 0.5 : 0.35);
			if (k >= 1) {
				w.active = false;
				w.mesh.visible = false;
			}
		}
	};

	const ease = (current: number, target: number, rate: number, dt: number) => current + (target - current) * (1 - Math.exp(-rate * dt));

	const frame = (dt: number) => {
		const anyTarget = highlightTarget !== null;
		dim = ease(dim, anyTarget ? 1 : 0, 8, dt);
		for (const key of Object.keys(highlight) as OrreryKind[]) {
			highlight[key] = ease(highlight[key], highlightTarget === key ? 1 : 0, 8, dt);
		}
		const fade = (k: OrreryKind) => 1 - 0.65 * dim * (1 - highlight[k]);
		core.scale.setScalar(0.24 * (1 + 0.45 * highlight.brief));
		coreMat.opacity = fade("brief");
		coreGlow.material.opacity = palette.glowOpacity * fade("brief") * (1 + highlight.brief);
		for (const b of builders) b.scale.setScalar(0.075 * (1 + 0.9 * highlight.builders));
		builderMat.opacity = fade("builders");
		orbitMat.opacity = palette.orbitOpacity * fade("builders") * (1 + 1.4 * highlight.builders);
		reviewerGroup.scale.setScalar(1 + 0.5 * highlight.reviewer);
		reviewerMat.opacity = fade("reviewer");
		reviewerRingMat.opacity = fade("reviewer");
		reviewerGlow.material.opacity = palette.glowOpacity * fade("reviewer") * (1 + highlight.reviewer);
		reviewerOrbitMat.opacity = palette.orbitOpacity * 1.3 * fade("reviewer") * (1 + 1.2 * highlight.reviewer);
		gateMat.opacity = palette.gateOpacity * fade("gate") * (1 + 0.8 * highlight.gate);
		tickMat.opacity = palette.gateOpacity * 0.8 * fade("gate") * (1 + 0.8 * highlight.gate);

		tilt.x = ease(tilt.x, tilt.tx, 3.5, dt);
		tilt.y = ease(tilt.y, tilt.ty, 3.5, dt);
		scroll = ease(scroll, scrollTarget, 6, dt);
		rig.rotation.x = tilt.x;
		rig.rotation.z = -tilt.y * 0.35;
		stars.rotation.y = tilt.y * 0.25;
		stars.rotation.x = tilt.x * 0.25;
		placeCamera();
	};

	const placeCamera = () => {
		const aspect = width / height;
		camera.aspect = aspect;
		const elevation = 0.5 + scroll * 0.55;
		const vHalf = (camera.fov * Math.PI) / 360;
		const hHalf = Math.atan(Math.tan(vHalf) * aspect);
		const reach = GATE_RADIUS + (compact ? 0.7 : 1.05);
		const fitW = reach / Math.tan(hHalf);
		const fitH = (reach * Math.sin(elevation) + 0.9) / Math.tan(vHalf);
		const distance = Math.max(fitW, fitH) * (1.02 + scroll * 0.18);
		camera.position.set(0, Math.sin(elevation) * distance, Math.cos(elevation) * distance);
		camera.lookAt(0, -0.05, 0);
		camera.updateProjectionMatrix();
	};

	const LABEL_SLOTS: Record<OrreryKind, { x: number; above: boolean }> = {
		brief: { x: -0.2, above: true },
		reviewer: { x: 0.24, above: true },
		builders: { x: -0.26, above: false },
		gate: { x: 0.28, above: false },
	};
	const LABEL_GAP = 22;
	const probe = new Vector3();
	const target = new Vector3();
	const toScreen = (v: Vector3) => {
		v.project(camera);
		v.set(((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height, 0);
		return v;
	};
	const pixelRadius = (world: Vector3, radius: number) =>
		(radius * height) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(world));
	const updateLabels = () => {
		let minX = Infinity;
		let maxX = -Infinity;
		let minY = Infinity;
		let maxY = -Infinity;
		for (let i = 0; i < 32; i++) {
			const a = (i / 32) * TAU;
			toScreen(rig.localToWorld(probe.set(Math.cos(a) * (GATE_RADIUS + 0.3), 0, Math.sin(a) * (GATE_RADIUS + 0.3))));
			minX = Math.min(minX, probe.x);
			maxX = Math.max(maxX, probe.x);
			minY = Math.min(minY, probe.y);
			maxY = Math.max(maxY, probe.y);
		}
		const cx = (minX + maxX) / 2;
		const span = maxX - minX;
		for (const key of Object.keys(LABEL_SLOTS) as OrreryKind[]) {
			const el = labels[key];
			const line = leaders[key];
			if (!el) continue;
			const slot = LABEL_SLOTS[key];
			const half = el.offsetWidth / 2;
			const x = Math.max(half + 4, Math.min(width - half - 4, cx + slot.x * span));
			const y = slot.above ? minY - LABEL_GAP : maxY + LABEL_GAP;
			el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, ${slot.above ? "-100%" : "0"})`;
			const opacity = String((0.85 + 0.15 * highlight[key]) * (1 - 0.7 * dim * (1 - highlight[key])));
			el.style.opacity = opacity;
			if (!line) continue;
			let inset = 3;
			if (key === "brief") inset += pixelRadius(core.getWorldPosition(target), core.scale.x);
			else if (key === "reviewer") inset += pixelRadius(reviewer.getWorldPosition(target), 0.25 * reviewerGroup.scale.x);
			else if (key === "builders") rig.localToWorld(target.set(Math.cos(2.45) * BUILDER_RADII[2], 0, Math.sin(2.45) * BUILDER_RADII[2]));
			else rig.localToWorld(target.set(Math.cos(0.75) * GATE_RADIUS, 0, Math.sin(0.75) * GATE_RADIUS));
			toScreen(target);
			const ly = slot.above ? y + 4 : y - 4;
			const dx = target.x - x;
			const dy = target.y - ly;
			const len = Math.hypot(dx, dy) || 1;
			const k = Math.max(0, len - inset) / len;
			line.setAttribute("x1", x.toFixed(1));
			line.setAttribute("y1", ly.toFixed(1));
			line.setAttribute("x2", (x + dx * k).toFixed(1));
			line.setAttribute("y2", (ly + dy * k).toFixed(1));
			line.style.opacity = opacity;
		}
	};

	const render = () => {
		writeBuffers();
		renderer.render(scene, camera);
		updateLabels();
	};

	const resize = () => {
		const rect = container.getBoundingClientRect();
		width = Math.max(1, rect.width);
		height = Math.max(1, rect.height);
		renderer.setSize(width, height, false);
		placeCamera();
	};

	let raf = 0;
	let running = false;
	let visible = true;
	let last = 0;
	let sampleCount = 0;
	let sampleTime = 0;
	let warmup = 1;
	let downgrades = 0;

	const tick = (now: number) => {
		raf = requestAnimationFrame(tick);
		const raw = (now - last) / 1000;
		last = now;
		const dt = Math.min(raw, 0.05);
		step(dt);
		frame(dt);
		render();

		if (warmup > 0) {
			warmup -= raw;
		} else if (downgrades < 2) {
			sampleTime += raw;
			sampleCount++;
			if (sampleCount >= 90) {
				const avg = sampleTime / sampleCount;
				if (avg > 1 / 42 && dpr > 1) {
					dpr = Math.max(1, dpr * 0.7);
					renderer.setPixelRatio(dpr);
					resize();
					downgrades++;
				} else {
					downgrades = 2;
				}
				sampleCount = 0;
				sampleTime = 0;
			}
		}
	};

	let paused = false;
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
		const px = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)));
		const py = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)));
		tilt.tx = py * 0.14;
		tilt.ty = px * 0.3;
	};
	const onPointerLeave = () => {
		tilt.tx = 0;
		tilt.ty = 0;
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

	for (let i = 0; i < 240; i++) step(1 / 30);
	resize();
	frame(1);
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
				placeCamera();
				render();
			}
		},
		setHighlight(kind) {
			highlightTarget = kind;
			if (!running) {
				for (const key of Object.keys(highlight) as OrreryKind[]) highlight[key] = key === kind ? 1 : 0;
				dim = kind ? 1 : 0;
				frame(0);
				render();
			}
		},
		setPaused(next) {
			paused = next;
			if (paused) stop();
			else start();
		},
		sendBrief,
		dispose() {
			stop();
			for (const id of timers) window.clearTimeout(id);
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

