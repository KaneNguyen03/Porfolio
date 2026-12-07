import {
	AdditiveBlending,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CanvasTexture,
	Color,
	CylinderGeometry,
	DirectionalLight,
	EdgesGeometry,
	Group,
	HemisphereLight,
	InstancedMesh,
	LineBasicMaterial,
	LineSegments,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	NeutralToneMapping,
	NormalBlending,
	Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	Points,
	PointsMaterial,
	Raycaster,
	RingGeometry,
	Scene,
	ShaderMaterial,
	SRGBColorSpace,
	Vector2,
	Vector3,
	WebGLRenderer,
	type Blending,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LAYER_COLORS, STACK_LAYERS, type StackLayer, type StackTheme } from "./types";

export interface StackHandle {
	setTheme(theme: StackTheme): void;
	setScroll(progress: number): void;
	setActive(layer: StackLayer | null): void;
	setPaused(paused: boolean): void;
	ping(): void;
	dispose(): void;
}

export interface StackOptions {
	canvas: HTMLCanvasElement;
	container: HTMLElement;
	labels: Partial<Record<StackLayer, HTMLElement | null>>;
	theme: StackTheme;
	compact: boolean;
	onPick: (layer: StackLayer) => void;
	onHover: (layer: StackLayer | null) => void;
	onContextLost: () => void;
}

interface Palette {
	body: number;
	module: number;
	grid: number;
	gridOpacity: number;
	request: number;
	response: number;
	hero: number;
	glowBlend: Blending;
	underglow: number;
	edge: number;
	tint: number;
	hemiSky: number;
	hemiGround: number;
	hemi: number;
	key: number;
	rim: number;
}

const PALETTES: Record<StackTheme, Palette> = {
	dark: {
		body: 0x1b2539,
		module: 0x2c3a52,
		grid: 0x94a3b8,
		gridOpacity: 0.16,
		request: 0x4ade80,
		response: 0x38bdf8,
		hero: 0xf8fafc,
		glowBlend: AdditiveBlending,
		underglow: 0.55,
		edge: 0.55,
		tint: 0,
		hemiSky: 0xc7d2fe,
		hemiGround: 0x0b1120,
		hemi: 1.1,
		key: 2.4,
		rim: 1.6,
	},
	light: {
		body: 0xffffff,
		module: 0xe2e8f0,
		grid: 0x0f172a,
		gridOpacity: 0.1,
		request: 0x16a34a,
		response: 0x0284c7,
		hero: 0x0f172a,
		glowBlend: NormalBlending,
		underglow: 0.28,
		edge: 0.8,
		tint: 0.28,
		hemiSky: 0xffffff,
		hemiGround: 0xcbd5e1,
		hemi: 1.6,
		key: 1.8,
		rim: 0.6,
	},
};

const SLAB = 3;
const SLAB_H = 0.26;
const GAP_OPEN = 1.02;
const GAP_CLOSED = 0.36;
const LANES: Array<[number, number]> = [
	[-0.85, 0.55],
	[0.6, 0.85],
	[0.75, -0.7],
	[-0.55, -0.8],
];
const MAX_PACKETS = 20;

const damp = (current: number, target: number, rate: number, dt: number) =>
	current + (target - current) * (1 - Math.exp(-rate * dt));

function packetTexture(): CanvasTexture {
	const size = 64;
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
		g.addColorStop(0, "rgba(255,255,255,0.85)");
		g.addColorStop(0.3, "rgba(255,255,255,0.35)");
		g.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
		ctx.fillStyle = "#fff";
		ctx.fillRect(26, 26, 12, 12);
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

function glowTexture(): CanvasTexture {
	const size = 128;
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
		g.addColorStop(0, "rgba(255,255,255,1)");
		g.addColorStop(0.45, "rgba(255,255,255,0.35)");
		g.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
	}
	const tex = new CanvasTexture(canvas);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

interface Packet {
	lane: number;
	t: number;
	speed: number;
	down: boolean;
	hero: boolean;
	active: boolean;
	lastLayer: number;
}

interface Slab {
	layer: StackLayer;
	group: Group;
	body: Mesh;
	modules: InstancedMesh;
	edgeMat: LineBasicMaterial;
	moduleMat: MeshStandardMaterial;
	glowMat: MeshBasicMaterial;
	lift: number;
	flash: number;
	dim: number;
}

export function createStack(options: StackOptions): StackHandle | null {
	const { canvas, container, labels, compact } = options;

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
	renderer.toneMapping = NeutralToneMapping;
	renderer.toneMappingExposure = 1;

	const scene = new Scene();
	const camera = new PerspectiveCamera(26, 1, 0.1, 100);
	const rig = new Group();
	scene.add(rig);

	const disposables: Array<{ dispose: () => void }> = [];
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.push(item);
		return item;
	};

	const hemi = new HemisphereLight(0xffffff, 0x000000, 1);
	const key = new DirectionalLight(0xffffff, 1);
	key.position.set(-4, 8, 6);
	const rim = new DirectionalLight(0x93c5fd, 1);
	rim.position.set(5, 3, -6);
	scene.add(hemi, key, rim);

	const bodyGeo = track(new RoundedBoxGeometry(SLAB, SLAB_H, SLAB, 3, 0.07));
	const edgeGeo = track(new EdgesGeometry(new BoxGeometry(SLAB + 0.02, SLAB_H + 0.02, SLAB + 0.02)));
	const glowGeo = track(new PlaneGeometry(SLAB * 1.9, SLAB * 1.9));
	const glowTex = track(glowTexture());
	const bodyMat = track(new MeshStandardMaterial({ roughness: 0.62, metalness: 0.08 }));

	const moduleGeos = {
		panel: track(new BoxGeometry(0.78, 0.05, 0.5)),
		node: track(new BoxGeometry(0.34, 0.2, 0.34)),
		disk: track(new CylinderGeometry(0.3, 0.3, 0.09, 28)),
		rack: track(new BoxGeometry(0.42, 0.34, 0.7)),
	};

	const layout: Record<StackLayer, { geo: BufferGeometry; at: Array<[number, number, number]> }> = {
		interface: {
			geo: moduleGeos.panel,
			at: [
				[-0.85, 0.16, -0.75], [0.05, 0.16, -0.75], [0.95, 0.16, -0.75],
				[-0.85, 0.16, -0.1], [0.5, 0.16, 0.05],
				[-0.85, 0.16, 0.6], [0.05, 0.16, 0.6], [0.95, 0.16, 0.75],
			],
		},
		api: {
			geo: moduleGeos.node,
			at: [[-0.9, 0.23, -0.9], [0.9, 0.23, -0.9], [0, 0.23, 0], [-0.9, 0.23, 0.9], [0.9, 0.23, 0.9]],
		},
		data: {
			geo: moduleGeos.disk,
			at: [
				[-0.6, 0.18, -0.3], [-0.6, 0.3, -0.3], [-0.6, 0.42, -0.3],
				[0.6, 0.18, 0.3], [0.6, 0.3, 0.3], [0.6, 0.42, 0.3],
				[0.75, 0.18, -0.85], [-0.75, 0.18, 0.85],
			],
		},
		cloud: {
			geo: moduleGeos.rack,
			at: [[-0.95, 0.3, -0.55], [-0.4, 0.3, -0.55], [0.15, 0.3, -0.55], [0.7, 0.3, -0.55], [-0.95, 0.3, 0.55], [-0.4, 0.3, 0.55], [0.15, 0.3, 0.55]],
		},
	};

	const apiLinkGeo = (() => {
		const pts = [[-0.9, -0.9], [0, 0], [0.9, -0.9], [0, 0], [-0.9, 0.9], [0, 0], [0.9, 0.9], [0, 0]];
		const arr = new Float32Array(pts.length * 3);
		pts.forEach(([x, z], i) => arr.set([x, 0.15, z], i * 3));
		const g = new BufferGeometry();
		g.setAttribute("position", new BufferAttribute(arr, 3));
		return track(g);
	})();

	const dummy = new Object3D();
	const slabs: Slab[] = STACK_LAYERS.map((layer) => {
		const group = new Group();
		const body = new Mesh(bodyGeo, bodyMat);
		body.userData.layer = layer;
		const edgeMat = track(new LineBasicMaterial({ transparent: true, depthWrite: false }));
		const edges = new LineSegments(edgeGeo, edgeMat);
		const moduleMat = track(new MeshStandardMaterial({ roughness: 0.5, metalness: 0.1, emissiveIntensity: 0.35 }));
		const { geo, at } = layout[layer];
		const modules = new InstancedMesh(geo, moduleMat, at.length);
		at.forEach(([x, y, z], i) => {
			dummy.position.set(x, y, z);
			dummy.updateMatrix();
			modules.setMatrixAt(i, dummy.matrix);
		});
		modules.userData.layer = layer;
		const glowMat = track(new MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0 }));
		const glow = new Mesh(glowGeo, glowMat);
		glow.rotation.x = -Math.PI / 2;
		glow.position.y = -SLAB_H / 2 - 0.02;
		group.add(glow, body, edges, modules);
		if (layer === "api") group.add(new LineSegments(apiLinkGeo, edgeMat));
		track(modules);
		rig.add(group);
		return { layer, group, body, modules, edgeMat, moduleMat, glowMat, lift: 0, flash: 0, dim: 0 };
	});
	const pickables = slabs.flatMap((s) => [s.body, s.modules]);

	const gridMat = track(
		new ShaderMaterial({
			transparent: true,
			depthWrite: false,
			uniforms: { uColor: { value: new Color() }, uOpacity: { value: 0.15 } },
			vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
			fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
				void main(){
					vec2 p = (vUv - 0.5) * 14.0;
					vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
					float line = 1.0 - min(min(g.x, g.y), 1.0);
					float fade = smoothstep(1.0, 0.15, length(vUv - 0.5) * 2.0);
					gl_FragColor = vec4(uColor, line * fade * uOpacity);
					#include <colorspace_fragment>
				}`,
		}),
	);
	const grid = new Mesh(track(new PlaneGeometry(14, 14)), gridMat);
	grid.rotation.x = -Math.PI / 2;
	rig.add(grid);

	const packetTex = track(packetTexture());
	const packetGeo = track(new BufferGeometry());
	const packetPos = new Float32Array(MAX_PACKETS * 3);
	const packetCol = new Float32Array(MAX_PACKETS * 3);
	packetGeo.setAttribute("position", new BufferAttribute(packetPos, 3));
	packetGeo.setAttribute("color", new BufferAttribute(packetCol, 3));
	const packetMat = track(
		new PointsMaterial({ size: 0.6, map: packetTex, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }),
	);
	const packetPoints = new Points(packetGeo, packetMat);
	packetPoints.frustumCulled = false;
	rig.add(packetPoints);

	const TRAIL = 5;
	const heroGeo = track(new BufferGeometry());
	const heroPos = new Float32Array(TRAIL * 3);
	const heroCol = new Float32Array(TRAIL * 3);
	heroGeo.setAttribute("position", new BufferAttribute(heroPos, 3));
	heroGeo.setAttribute("color", new BufferAttribute(heroCol, 3));
	const heroMat = track(
		new PointsMaterial({ size: 1.15, map: packetTex, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: true }),
	);
	const heroPoints = new Points(heroGeo, heroMat);
	heroPoints.frustumCulled = false;
	heroPoints.renderOrder = 2;
	rig.add(heroPoints);

	const ringMat = track(new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 }));
	const ring = new Mesh(track(new RingGeometry(0.92, 1, 64)), ringMat);
	ring.rotation.x = -Math.PI / 2;
	rig.add(ring);
	let ringT = 1;

	const packets: Packet[] = Array.from({ length: MAX_PACKETS }, () => ({
		lane: 0, t: 0, speed: 0, down: true, hero: false, active: false, lastLayer: -1,
	}));
	const ambientCount = compact ? 5 : 8;
	for (let i = 0; i < ambientCount; i++) {
		Object.assign(packets[i], { lane: i % LANES.length, t: (i * 0.37) % 1, speed: 0.16 + (i % 3) * 0.04, down: i % 2 === 0, active: true });
	}

	let palette = PALETTES[options.theme];
	const layerColors = { light: new Map<StackLayer, Color>(), dark: new Map<StackLayer, Color>() };
	for (const theme of ["light", "dark"] as StackTheme[]) {
		for (const layer of STACK_LAYERS) layerColors[theme].set(layer, new Color(LAYER_COLORS[theme][layer]));
	}
	let currentTheme: StackTheme = options.theme;
	const requestColor = new Color();
	const responseColor = new Color();
	const heroColor = new Color();

	const applyTheme = (theme: StackTheme) => {
		currentTheme = theme;
		palette = PALETTES[theme];
		bodyMat.color.set(palette.body);
		hemi.color.set(palette.hemiSky);
		hemi.groundColor.set(palette.hemiGround);
		hemi.intensity = palette.hemi;
		key.intensity = palette.key;
		rim.intensity = palette.rim;
		gridMat.uniforms.uColor.value.set(palette.grid);
		gridMat.uniforms.uOpacity.value = palette.gridOpacity;
		packetMat.blending = palette.glowBlend;
		packetMat.needsUpdate = true;
		heroMat.blending = palette.glowBlend;
		heroMat.needsUpdate = true;
		requestColor.set(palette.request);
		responseColor.set(palette.response);
		heroColor.set(palette.hero);
		for (const s of slabs) {
			const c = layerColors[theme].get(s.layer) as Color;
			s.edgeMat.color.copy(c);
			s.moduleMat.color.set(palette.module).lerp(c, palette.tint);
			s.moduleMat.emissive.copy(c);
			s.glowMat.color.copy(c);
			s.glowMat.blending = palette.glowBlend;
			s.glowMat.needsUpdate = true;
		}
		ringMat.color.copy(requestColor);
		ringMat.blending = palette.glowBlend;
		ringMat.needsUpdate = true;
	};
	applyTheme(options.theme);

	let width = 1;
	let height = 1;
	let scroll = 0;
	let scrollTarget = 0;
	let activeTarget: StackLayer | null = null;
	let hovered: StackLayer | null = null;
	let time = 0;
	const yaw = { drag: 0, target: 0 };

	const placeCamera = () => {
		const aspect = width / height;
		camera.aspect = aspect;
		const tanV = Math.tan((camera.fov * Math.PI) / 360);
		const halfH = 3.2;
		const halfW = 3.55;
		const shift = 0.8;
		const dist = Math.max(halfH / tanV, halfW / (tanV * aspect));
		const elev = 0.5;
		const az = Math.PI / 4;
		const tx = Math.cos(az) * shift;
		const tz = -Math.sin(az) * shift;
		camera.position.set(tx + Math.sin(az) * Math.cos(elev) * dist, Math.sin(elev) * dist + 0.2, tz + Math.cos(az) * Math.cos(elev) * dist);
		camera.lookAt(tx, 0.2, tz);
		camera.updateProjectionMatrix();
	};

	const gap = () => GAP_CLOSED + (GAP_OPEN - GAP_CLOSED) * (1 - scroll * 0.75);
	const layerY = (i: number) => (1.5 - i) * gap() + 0.35;

	const spawnHero = () => {
		const slot = packets.find((p) => !p.active) ?? packets[MAX_PACKETS - 1];
		Object.assign(slot, { lane: Math.floor(time * 7) % LANES.length, t: 0, speed: 0.55, down: true, hero: true, active: true, lastLayer: -1 });
	};

	const flashCrossings = (p: Packet, y: number) => {
		for (let i = 0; i < slabs.length; i++) {
			const ly = layerY(i);
			const inside = Math.abs(y - ly) < SLAB_H;
			if (inside && p.lastLayer !== i) {
				p.lastLayer = i;
				slabs[i].flash = Math.max(slabs[i].flash, p.hero ? 1 : 0.22);
			}
		}
	};

	const step = (dt: number) => {
		time += dt;
		scroll = damp(scroll, scrollTarget, 6, dt);
		const active = hovered ?? activeTarget;
		const top = layerY(0) + 0.75;
		const bottom = layerY(3) - 0.35;
		let n = 0;
		let h = 0;
		for (const p of packets) {
			if (!p.active) continue;
			p.t += p.speed * dt;
			if (p.t >= 1) {
				if (p.hero && p.down) {
					Object.assign(p, { t: 0, down: false, lastLayer: -1, lane: (p.lane + 2) % LANES.length });
				} else if (p.hero) {
					p.active = false;
					ringT = 0;
					slabs[0].flash = 1;
					continue;
				} else {
					Object.assign(p, { t: p.t - 1, down: !p.down, lane: (p.lane + 1) % LANES.length, lastLayer: -1 });
				}
			}
			const e = p.hero ? p.t * p.t * (3 - 2 * p.t) : p.t;
			const y = p.down ? top + (bottom - top) * e : bottom + (top - bottom) * e;
			const [lx, lz] = LANES[p.lane];
			flashCrossings(p, y);
			if (p.hero && h === 0) {
				const dir = p.down ? -1 : 1;
				for (let k = 0; k < TRAIL; k++) {
					const fade = 1 - k / TRAIL;
					const c = k === 0 ? heroColor : requestColor;
					heroPos.set([lx, y - dir * k * 0.16, lz], k * 3);
					heroCol.set([c.r * fade, c.g * fade, c.b * fade], k * 3);
				}
				h = TRAIL;
				continue;
			}
			packetPos.set([lx, y, lz], n * 3);
			const c = p.down ? requestColor : responseColor;
			packetCol.set([c.r, c.g, c.b], n * 3);
			n++;
		}
		heroGeo.setDrawRange(0, h);
		heroGeo.attributes.position.needsUpdate = true;
		heroGeo.attributes.color.needsUpdate = true;
		packetGeo.setDrawRange(0, n);
		packetGeo.attributes.position.needsUpdate = true;
		packetGeo.attributes.color.needsUpdate = true;

		yaw.drag = damp(yaw.drag, yaw.target, dragging ? 18 : 3, dt);
		if (!dragging) yaw.target = damp(yaw.target, 0, 1.6, dt);
		rig.rotation.y = Math.sin(time * 0.22) * 0.16 + yaw.drag - scroll * 0.5;
		grid.position.y = layerY(3) - 0.55;

		slabs.forEach((s, i) => {
			const isActive = active === s.layer;
			s.lift = damp(s.lift, isActive ? 1 : 0, 9, dt);
			s.dim = damp(s.dim, active && !isActive ? 1 : 0, 7, dt);
			s.flash = Math.max(0, s.flash - dt * 1.6);
			s.group.position.set(s.lift * 0.62, layerY(i) + Math.sin(time * 1.1 + i * 1.3) * 0.035 + s.lift * 0.12, s.lift * 0.18);
			const glow = 0.12 + s.lift * 0.5 + s.flash * 0.6;
			s.edgeMat.opacity = Math.min(1, (palette.edge + s.lift * 0.45 + s.flash * 0.4) * (1 - s.dim * 0.6));
			s.glowMat.opacity = Math.min(1, glow * palette.underglow * (1 - s.dim * 0.7));
			s.moduleMat.emissiveIntensity = (currentTheme === "dark" ? 0.18 : 0.04) + s.lift * 0.35 + s.flash * 0.8;
		});

		if (ringT < 1) {
			ringT = Math.min(1, ringT + dt * 1.4);
			const k = 1 - (1 - ringT) ** 3;
			ring.scale.setScalar(0.6 + k * 1.9);
			ring.position.set(slabs[0].group.position.x, slabs[0].group.position.y + SLAB_H, slabs[0].group.position.z);
			ringMat.opacity = (1 - ringT) * 0.9;
		} else {
			ringMat.opacity = 0;
		}
	};

	const anchor = new Vector3();
	const labelWidth: Partial<Record<StackLayer, number>> = {};
	const updateLabels = () => {
		slabs.forEach((s) => {
			const el = labels[s.layer];
			if (!el) return;
			const lw = labelWidth[s.layer] || (labelWidth[s.layer] = el.offsetWidth);
			anchor.set(SLAB / 2 + 0.12, 0, -SLAB / 2);
			s.group.localToWorld(anchor);
			anchor.project(camera);
			const x = (anchor.x * 0.5 + 0.5) * width;
			const y = (-anchor.y * 0.5 + 0.5) * height;
			el.style.transform = `translate3d(${Math.min(x + 10, width - lw - 10).toFixed(1)}px, ${(y - 8).toFixed(1)}px, 0)`;
			el.style.opacity = String(1 - s.dim * 0.3);
		});
	};

	let ready = false;
	const render = () => {
		if (!ready) return;
		renderer.render(scene, camera);
		updateLabels();
	};

	const resize = () => {
		const rect = container.getBoundingClientRect();
		width = Math.max(1, rect.width);
		height = Math.max(1, rect.height);
		renderer.setSize(width, height, false);
		placeCamera();
		for (const layer of STACK_LAYERS) labelWidth[layer] = labels[layer]?.offsetWidth ?? 0;
	};

	const raycaster = new Raycaster();
	const ndc = new Vector2();
	let pointerDirty = false;
	let dragging = false;
	let downX = 0;
	let downY = 0;
	let downYaw = 0;
	let moved = false;

	const pick = (clientX: number, clientY: number): StackLayer | null => {
		const rect = canvas.getBoundingClientRect();
		ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
		raycaster.setFromCamera(ndc, camera);
		const hit = raycaster.intersectObjects(pickables, false)[0];
		return (hit?.object.userData.layer as StackLayer | undefined) ?? null;
	};

	let lastPointer = { x: 0, y: 0 };
	const updateHover = () => {
		if (!pointerDirty) return;
		pointerDirty = false;
		const next = dragging ? hovered : pick(lastPointer.x, lastPointer.y);
		canvas.style.cursor = dragging ? "grabbing" : next ? "pointer" : "grab";
		if (next !== hovered) {
			hovered = next;
			options.onHover(next);
		}
	};

	const onPointerDown = (e: PointerEvent) => {
		if (!e.isPrimary || e.button !== 0) {
			dragging = false;
			return;
		}
		dragging = true;
		moved = false;
		downX = e.clientX;
		downY = e.clientY;
		downYaw = yaw.target;
	};
	const onPointerMove = (e: PointerEvent) => {
		if (dragging) {
			const dx = e.clientX - downX;
			if (Math.abs(dx) > 6 || Math.abs(e.clientY - downY) > 6) moved = true;
			yaw.target = Math.max(-1.1, Math.min(1.1, downYaw + (dx / Math.max(width, 1)) * 3.2));
		}
		if (e.pointerType === "mouse" && running) {
			lastPointer = { x: e.clientX, y: e.clientY };
			pointerDirty = true;
		}
	};
	const onPointerUp = (e: PointerEvent) => {
		if (!dragging || !e.isPrimary) return;
		dragging = false;
		if (moved) return;
		const layer = pick(e.clientX, e.clientY);
		if (layer) options.onPick(layer);
		else if (running) ping();
	};
	const onPointerCancel = () => {
		dragging = false;
	};
	const onPointerLeave = () => {
		if (hovered) {
			hovered = null;
			options.onHover(null);
		}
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
		updateHover();
		step(dt);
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
		if (!ready || running || paused || !visible || document.hidden) return;
		running = true;
		last = performance.now();
		raf = requestAnimationFrame(tick);
	};
	const stop = () => {
		if (!running) return;
		running = false;
		cancelAnimationFrame(raf);
	};

	function ping() {
		if (running) spawnHero();
	}

	const settle = () => {
		const active = hovered ?? activeTarget;
		for (const s of slabs) {
			s.lift = active === s.layer ? 1 : 0;
			s.dim = active && active !== s.layer ? 1 : 0;
		}
		step(0);
		render();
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

	canvas.addEventListener("pointerdown", onPointerDown);
	window.addEventListener("pointermove", onPointerMove, { passive: true });
	window.addEventListener("pointerup", onPointerUp);
	window.addEventListener("pointercancel", onPointerCancel);
	canvas.addEventListener("pointerleave", onPointerLeave);
	document.addEventListener("visibilitychange", onVisibility);
	canvas.addEventListener("webglcontextlost", onContextLost);

	for (let i = 0; i < 90; i++) step(1 / 30);
	let disposed = false;
	const begin = () => {
		if (disposed) return;
		ready = true;
		resize();
		render();
		start();
	};
	renderer.compileAsync(scene, camera).then(begin, begin);

	return {
		setTheme(theme) {
			applyTheme(theme);
			if (!running) render();
		},
		setScroll(progress) {
			scrollTarget = Math.max(0, Math.min(1, progress));
			if (!running) {
				scroll = scrollTarget;
				settle();
			}
		},
		setActive(layer) {
			activeTarget = layer;
			if (!running) settle();
		},
		setPaused(next) {
			paused = next;
			if (paused) stop();
			else start();
		},
		ping,
		dispose() {
			disposed = true;
			stop();
			io.disconnect();
			ro.disconnect();
			canvas.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerUp);
			window.removeEventListener("pointercancel", onPointerCancel);
			canvas.removeEventListener("pointerleave", onPointerLeave);
			document.removeEventListener("visibilitychange", onVisibility);
			canvas.removeEventListener("webglcontextlost", onContextLost);
			for (const d of disposables) d.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		},
	};
}
