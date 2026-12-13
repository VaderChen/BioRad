import { nominalK } from "./root";
import { spec, cases } from "./benchmark";
import { evaluate } from "./elytron";
import { botany } from "./botany";
import { metals } from "./materials";
import { thermal, type Link } from "./thermal";
export const defaults = {
	tree: true,
	form: 0,
	needleDiameter: 4,
	tilt: 28,
	bays: 250,
	rib: 10,
	depthMM: 2,
	depth: 4,
	shrink: 67,
	inclination: 15,
	levels: 5,
	size: 20,
	angle: 55,
	temp: nominalK,
	material: 0,
	metal: 0,
	width: 80,
	height: 60,
};
export type Config = typeof defaults;
export const coatings = [0.9, 0.8, 0.95];
export type V = [number, number, number];
export const add = (a: V, b: V, s = 1): V => [
	a[0] + s * b[0],
	a[1] + s * b[1],
	a[2] + s * b[2],
];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0],
];
export type Face = {
	needle?: boolean;
	trace?: {
		i: number;
		j: number;
		side: number;
		steps: number;
		phi: number;
		slope: number;
		joint: V;
	};
	c: V;
	u: V;
	v: V;
	n: V;
	a: number;
	b: number;
};
export const thickness = 0.002;
export type Stem = [V, V, number];
export function shell(p: Config) {
	return {
		root: 0.0004,
		tip: 0.00001,
		power: 4,
		depth: p.depthMM * 0.001,
		bays: p.bays,
		web: p.rib * 1e-6,
	};
}
export function geometry(p: Config) {
	const links: Link[] = [];
	function connect(
		parent: number,
		length: number,
		cross: number,
		area = 0,
		blade = -1,
	) {
		return links.push({ parent, length, cross, area, blade }) - 1;
	}
	const faces: Face[] = [],
		stems: Stem[] = [];
	function attach(
		candidate: Face & { trace: NonNullable<Face["trace"]> },
		branch: number,
	) {
		const {
			a,
			u,
			trace: { joint },
		} = candidate;
		const offset = p.form === 5 ? 0.006 : p.form >= 4 ? 0.009 : 0.029;
		const sleeve = p.form === 5 ? 0.0015 : 0.0035;
		stems.push(
			[joint, add(joint, u, offset - 0.001), sleeve],
			[add(joint, u, offset - 0.002), add(joint, u, offset + 0.006), 0.0009],
		);
		const socket = connect(branch, offset - 0.001, Math.PI * sleeve ** 2);
		let parent = connect(socket, 0.004, Math.PI * 0.0009 ** 2);
		const integral = (x: number) => x - x ** 3 / 3;
		for (let k = 0; k < 16; k++) {
			const x = -1 + k / 8;
			const patch = 4 * a * candidate.b * (integral(x + 0.125) - integral(x));
			const section =
				2 * candidate.b * thickness * (1 - (k ? x : x + 0.0625) ** 2);
			parent = connect(
				parent,
				k ? a / 8 : a / 16,
				section,
				patch,
				faces.length,
			);
		}
		faces.push(candidate);
	}
	if (!p.tree) {
		// Heat enters along the panel centerline and travels in both directions.
		const dx = p.width / 100 / 64;
		for (let wing = 0; wing < 2; wing++) {
			let parent = -1;
			for (let k = 0; k < 32; k++)
				parent = connect(
					parent,
					k ? dx : dx / 2,
					(p.height / 100) * thickness,
					(2 * dx * p.height) / 100,
					0,
				);
		}

		faces.push({
			c: [0, 1, 0],
			u: [1, 0, 0],
			v: [0, 1, 0],
			n: [0, 0, 1],
			a: p.width / 200,
			b: p.height / 200,
		});
	} else if (p.form === 8) {
		for (const s of [-1, 1])
			faces.push({
				c: [(s * (spec.span + spec.railWidth)) / 2, 0, 0],
				u: [1, 0, 0],
				v: [0, 1, 0],
				n: [0, 0, 1],
				a: spec.span / 2,
				b: spec.width / 2,
			});
	} else if (p.form >= 4) {
		botany(p, stems, faces, connect, attach);
	} else if (p.form === 3) {
		stems.push([[0, -0.035, 0], [0, 0.035, 0], 0.11]);
		const ratio = p.shrink / 100;
		const theta = 0.58;
		const root: V = [0, 0.5, 0];
		stems.push([[0, 0, 0], root, 0.024]);
		// Finite binary grammar. Alternating split planes keep the daughters in 3D.
		function grow(origin: V, parent: number, depth: number, path: number) {
			const r = 0.024 * 2 ** (-depth / 2);
			const length = 0.5 * ratio ** depth;
			for (const side of [-1, 1]) {
				const i = 2 * path + (side > 0 ? 1 : 0);
				const reach = side * Math.cos(theta);
				const direction: V = [
					depth % 2 ? reach : 0,
					Math.sin(theta),
					depth % 2 ? 0 : reach,
				];
				const joint = add(origin, direction, length);
				stems.push([
					add(origin, direction, -0.001),
					add(joint, direction, 0.001),
					r,
				]);
				const branch = connect(parent, length, Math.PI * r * r);
				if (depth < p.depth) {
					grow(joint, branch, depth + 1, i);
					continue;
				}
				const phi = Math.atan2(joint[0], joint[1]);
				const u: V = [Math.sin(phi), Math.cos(phi), 0];
				const v: V = [0, 0, 1];
				const a = p.size / 200;
				attach(
					{
						trace: {
							i,
							j: depth,
							side,
							steps: p.depth,
							phi,
							slope: theta,
							joint,
						},
						c: add(joint, u, a + 0.029),
						u,
						v,
						n: cross(u, v),
						a,
						b: a * 0.39,
					},
					branch,
				);
			}
		}
		grow(root, connect(-1, 0.5, Math.PI * 0.024 ** 2), 1, 0);
	} else if (p.form !== 0) {
		// A common fixed-temperature hub feeds all blades in parallel.
		stems.push([[0, -0.035, 0], [0, 0.035, 0], 0.11]);
		const nodes = p.form === 1 ? p.levels * 2 : p.levels;
		const arc = p.form === 1 ? 2 * Math.PI : Math.PI;
		const slope = (p.inclination * Math.PI) / 180;
		for (let i = 0; i < nodes; i++) {
			const phi = ((i + 0.5) * arc) / nodes - (p.form === 1 ? 0 : Math.PI);
			const radial: V = [Math.cos(phi), 0, Math.sin(phi)];
			const u: V = [
				radial[0] * Math.cos(slope),
				Math.sin(slope),
				radial[2] * Math.cos(slope),
			];
			const v: V = [-Math.sin(phi), 0, Math.cos(phi)];
			const joint = add([0, 0, 0], radial, 0.108);
			const a = p.size / 200;
			attach(
				{
					trace: { i, j: 0, side: 0, steps: 0, phi, slope, joint },
					c: add(joint, u, a + 0.029),
					u,
					v,
					n: cross(u, v),
					a,
					b: a * 0.39,
				},
				-1,
			);
		}
	} else {
		const scale = (v: V, s: number): V => [v[0] * s, v[1] * s, v[2] * s];
		const mix = (a: V, b: V, t: number) =>
			add(scale(a, Math.cos(t)), b, Math.sin(t));
		const vertical: V = [0, 1, 0];
		stems.push([[0, -0.035, 0], [0, 0.035, 0], 0.11]);
		const nodes = p.levels * 3;
		let spine = -1;
		let trunk: V = [0, 0, 0];
		for (let i = 0; i < nodes; i++) {
			const f = i / (nodes - 1);
			const phi = i * Math.PI * (3 - Math.sqrt(5)) + 0.12;
			const radial: V = [Math.cos(phi), 0, Math.sin(phi)];
			const azimuth: V = [-Math.sin(phi), 0, Math.cos(phi)];
			const node: V = [
				0.026 * Math.sin(i * 0.61),
				0.28 + i * 0.119,
				0.023 * Math.sin(i * 0.86),
			];
			const trunkRadius = 0.032 - 0.021 * f;
			stems.push([trunk, node, trunkRadius]);
			spine = connect(
				spine,
				Math.hypot(...add(node, trunk, -1)),
				Math.PI * trunkRadius ** 2,
			);
			let branch = spine;
			trunk = node;
			const steps = Math.round(8 - 5 * f ** 1.7);
			let prev = node;
			for (let j = 1; j <= steps; j++) {
				const q = j / steps;
				const slope = 0.08 + 0.55 * f * f + 0.69 * q * q;
				const axis = mix(radial, vertical, slope);
				const lateral = cross(axis, azimuth);
				const joint = add(prev, axis, 0.157);
				const r = 0.005 + 0.011 * (1 - q) * (1 - 0.4 * f);
				// Socket overlap maintains contact where the rachis bends.
				stems.push([add(prev, axis, -0.002), add(joint, axis, 0.002), r]);
				branch = connect(branch, 0.157, Math.PI * r * r);
				prev = joint;
				if (j === 1 && steps > 4) continue;
				for (const side of j === steps ? [0] : [-1, 1]) {
					const spread = (p.angle * Math.PI) / 180;
					const tilt = 0.24 + 0.16 * Math.sin(i + j * 0.8);
					const across = mix(scale(azimuth, side || 1), lateral, -tilt);
					const u = mix(axis, across, side ? spread : 0);
					const normal = cross(axis, across);
					const tangent = cross(normal, u);
					const v = mix(
						tangent,
						normal,
						0.35 * Math.sin(i * 3 + j + side) + 0.22,
					);
					const a =
						(p.size / 200) *
						(0.77 + 0.23 * Math.sin(q * Math.PI)) *
						(1 - 0.16 * f);
					const candidate = {
						trace: { i, j, side, steps, phi, slope, joint },
						c: add(joint, u, a + 0.029),
						u,
						v,
						n: cross(u, v),
						a,
						b: a * 0.39,
					};
					attach(candidate, branch);
				}
			}
		}
	}
	return {
		faces,
		stems,
		links,
		sandwich:
			p.tree && p.form === 8
				? {
						...shell(p),
						span: spec.span,
						width: spec.width,
						railDepth: spec.railDepth,
						railWidth: spec.railWidth,
					}
				: undefined,
	};
}
// Intersect the curved wall and both end caps of a finite support cylinder.
export function cylinder([base, end, r]: Stem) {
	const axis = add(end, base, -1),
		length = Math.sqrt(dot(axis, axis));
	const unit = axis.map((x) => x / length) as V;
	return (o: V, d: V) => {
		const m = add(o, base, -1),
			z = dot(m, unit),
			q = dot(d, unit);
		const A = 1 - q * q,
			B = dot(m, d) - z * q,
			C = dot(m, m) - z * z - r * r;
		const disc = B * B - A * C;
		if (disc < 0) return false;
		if (A > 1e-12) {
			const t = (-B - Math.sqrt(disc)) / A;
			if (t > 0 && z + t * q >= 0 && z + t * q <= length) return true;
		}
		if (Math.abs(q) < 1e-12) return false;
		const t = ((q > 0 ? 0 : length) - z) / q;
		return t > 0 && (A * t + 2 * B) * t + C <= 0;
	};
}
// Clip the forward ray to the thickness slab, then minimize the normalized
// squared radius on that interval. This also catches hits on the thin rim.
export function hitsFin(o: V, d: V, f: Face) {
	const m = add(o, f.c, -1),
		h = thickness / 2,
		z = dot(m, f.n),
		dz = dot(d, f.n);
	let lo = 0,
		hi = Infinity;
	if (Math.abs(dz) < 1e-12) {
		if (Math.abs(z) > h) return false;
	} else {
		const a = (-h - z) / dz,
			b = (h - z) / dz;
		lo = Math.max(0, Math.min(a, b));
		hi = Math.max(a, b);
		if (hi < lo) return false;
	}
	const x = dot(m, f.u) / f.a,
		y = dot(m, f.v) / f.b;
	const vx = dot(d, f.u) / f.a,
		vy = dot(d, f.v) / f.b;
	// Lenticular blade bounded by two parabolas, x² ± y ≤ 1.
	for (const sign of [-1, 1]) {
		const A = vx * vx,
			B = 2 * x * vx + sign * vy,
			C = x * x + sign * y - 1;
		if (A < 1e-20) {
			if (Math.abs(B) < 1e-12) {
				if (C > 0) return false;
			} else if (B > 0) hi = Math.min(hi, -C / B);
			else lo = Math.max(lo, -C / B);
		} else {
			const disc = B * B - 4 * A * C;
			if (disc < 0) return false;
			const root = Math.sqrt(disc);
			lo = Math.max(lo, (-B - root) / (2 * A));
			hi = Math.min(hi, (-B + root) / (2 * A));
		}
		if (lo > hi) return false;
	}
	return true;
}
export function simulate(p: Config, samples = 256, seed = 42) {
	const { faces, stems, links } = geometry(p);
	if (p.tree && p.form === 8) {
		const material = metals[p.metal];
		const screen = evaluate(shell(p), cases[0], 384, 0, {
			...spec,
			...material,
			source: p.temp,
			epsilon: coatings[p.material],
		});
		const area = 4 * spec.width * spec.span;
		const power =
			coatings[p.material] *
			area *
			spec.sigma *
			(p.temp ** 4 - spec.space ** 4);
		return {
			screen,
			area,
			power,
			effective: area,
			visibility: 1,
			gross: power,
			intercepted: 0,
			clearCounts: [] as number[],
			rays: 0,
			network: {
				...screen,
				input: screen.watts,
				capacity: material.cp * (screen.mass - area * spec.coatKgM2),
				minK: Math.min(...screen.temperatureK),
				leafWatts: [screen.watts / 2, screen.watts / 2],
			},
		};
	}
	const supports = stems.map(cylinder);
	const needles = faces.map((f) =>
		f.needle ? cylinder([add(f.c, f.u, -f.a), add(f.c, f.u, f.a), f.b]) : null,
	);
	let volume = 0;
	const rand = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	const clearCounts: number[] = [];
	let area = 0,
		effective = 0;
	for (const face of faces) {
		const { c, u, v, n, a, b } = face;
		const surface = face.needle
			? Math.PI * b * (4 * a + b)
			: 2 * a * b * (p.tree ? 8 / 3 : 4);
		volume += face.needle ? 2 * a * Math.PI * b * b : (surface * thickness) / 2;
		area += surface;
		let clear = 0;
		if (p.tree)
			for (let i = 0; i < samples; i++) {
				if (face.needle) {
					const az = 2 * Math.PI * rand();
					const radial = add(add([0, 0, 0], v, Math.cos(az)), n, Math.sin(az));
					const cap = rand() < b / (4 * a + b);
					const origin = cap
						? add(add(c, u, a), radial, b * Math.sqrt(rand()))
						: add(add(c, u, a * (2 * rand() - 1)), radial, b);
					const s = Math.sqrt(rand()),
						phi = 2 * Math.PI * rand();
					const d = add(
						add(
							add([0, 0, 0], cap ? u : radial, Math.sqrt(1 - s * s)),
							cap ? v : u,
							s * Math.cos(phi),
						),
						cap ? n : cross(u, radial),
						s * Math.sin(phi),
					);
					if (
						!needles.some((hit, j) => faces[j] !== face && hit?.(origin, d)) &&
						!supports.some((hit) => hit(origin, d))
					)
						clear++;
					continue;
				}
				let x = 0,
					y = 0;
				do {
					x = 2 * rand() - 1;
					y = 2 * rand() - 1;
				} while (x * x + Math.abs(y) > 1);
				const start = add(add(c, u, a * x), v, b * y);
				const s = Math.sqrt(rand()),
					az = 2 * Math.PI * rand();
				const side = rand() < 0.5 ? -1 : 1,
					origin = add(start, n, (side * thickness) / 2);
				const d = add(
					add(
						add([0, 0, 0], n, side * Math.sqrt(1 - s * s)),
						u,
						s * Math.cos(az),
					),
					v,
					s * Math.sin(az),
				);
				const blocked = faces.some(
					(other) => other !== face && hitsFin(origin, d, other),
				);
				if (!blocked && !supports.some((hit) => hit(origin, d))) clear++;
			}
		clearCounts.push(clear);
		effective += surface * (p.tree ? clear / samples : 1);
	}
	const flux =
		coatings[p.material] * 5.670374419e-8 * (p.temp ** 4 - 2.725 ** 4);
	return {
		screen: undefined,
		network: thermal(
			links,
			p.temp,
			p.metal,
			coatings[p.material],
			volume +
				stems.reduce(
					(v, [a, b, r]) => v + Math.PI * r * r * Math.hypot(...add(a, b, -1)),
					0,
				),
			area,
			clearCounts.map((n) => (p.tree ? n / samples : 1)),
		),
		area,
		effective,
		visibility: effective / area,
		power: flux * effective,
		gross: flux * area,
		intercepted: flux * (area - effective),
		clearCounts,
		rays: p.tree ? faces.length * samples : 0,
	};
}

export const fiberDefaults = { density: 25, length: 1000, diameter: 20 };
export function fiberEstimate(
	area: number,
	metal: number,
	config = fiberDefaults,
) {
	const { density, length, diameter } = config;
	if (
		![area, density, length, diameter].every(Number.isFinite) ||
		area < 0 ||
		density < 0 ||
		length <= 0 ||
		diameter <= 0 ||
		diameter * Math.sqrt(density) >= 1000
	)
		throw RangeError("Invalid fiber spacing");
	const radius = diameter * 5e-7,
		L = length * 1e-6;
	const count = area * density * 1e6;
	const extraArea = 2 * Math.PI * radius * L * count;
	return {
		densityPerMM2: density,
		lengthUm: length,
		diameterUm: diameter,
		pitchUm: density ? 1000 / Math.sqrt(density) : null,
		count,
		extraArea,
		totalArea: area + extraArea,
		extraMass: metals[metal].density * Math.PI * radius ** 2 * L * count,
	};
}
