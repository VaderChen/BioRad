export const defaults = {
	tree: true,
	levels: 5,
	size: 20,
	angle: 34,
	temp: 380,
	material: 0,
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
export type Face = { c: V; u: V; v: V; n: V; a: number; b: number };
export const thickness = 0.002;
export type Stem = [V, V, number];
export function geometry(p: Config) {
	const faces: Face[] = [],
		stems: Stem[] = [];
	if (!p.tree) {
		faces.push({
			c: [0, 1, 0],
			u: [1, 0, 0],
			v: [0, 1, 0],
			n: [0, 0, 1],
			a: p.width / 200,
			b: p.height / 200,
		});
	} else {
		// Pitch reserves the transverse envelope of two opposing rows, including the root tabs.
		const pitch = 0.44,
			slope = 0.54;
		stems.push([[0, -0.035, 0], [0, 0.035, 0], 0.11]);
		stems.push([[0, 0, 0], [0, 0.25 + pitch * (p.levels - 1), 0], 0.024]);
		for (let i = 0; i < p.levels; i++) {
			const f = i / (p.levels - 1),
				y = 0.22 + pitch * i;
			for (const side of [-1, 1]) {
				const phi = ((i % 2 ? 1 : -1) * p.angle * Math.PI) / 360;
				const x: V = [side * Math.cos(phi), 0, Math.sin(phi)],
					up: V = [0, 1, 0];
				const dir = (t: number) =>
					add(add([0, 0, 0], x, Math.cos(t)), up, Math.sin(t));
				const count = Math.round(7 - 4 * f);
				const base: V = [0, y, 0],
					end = add(base, dir(slope), 0.18 * count);
				stems.push([base, end, 0.011]);
				for (let j = 1; j <= count; j++) {
					for (const k of j === count ? [0] : [-1, 1]) {
						const joint = add(base, dir(slope), 0.18 * j);
						const u = dir(slope + k * 0.86),
							v = dir(slope + k * 0.86 + Math.PI / 2);
						const a = p.size / 200;
						stems.push(
							[joint, add(joint, u, 0.019), 0.004],
							[add(joint, u, 0.018), add(joint, u, 0.026), 0.0009],
						);
						faces.push({
							c: add(joint, u, a + 0.02),
							u,
							v,
							n: cross(u, v),
							a,
							b: a * 0.32,
						});
					}
				}
			}
		}
	}
	return { faces, stems };
}
// Intersect the curved wall and both end caps of a finite support cylinder.
function cylinder([base, end, r]: Stem) {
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
		vy = dot(d, f.v) / f.b,
		v2 = vx * vx + vy * vy;
	const t = v2 ? Math.min(hi, Math.max(lo, -(x * vx + y * vy) / v2)) : lo;
	return (x + t * vx) ** 2 + (y + t * vy) ** 2 <= 1;
}
export function simulate(p: Config, samples = 256) {
	const { faces, stems } = geometry(p);
	const supports = stems.map(cylinder);
	let seed = 42;
	const rand = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	let area = 0,
		effective = 0;
	for (const face of faces) {
		const { c, u, v, n, a, b } = face;
		const surface = 2 * a * b * (p.tree ? Math.PI : 4);
		area += surface;
		let clear = 0;
		if (p.tree)
			for (let i = 0; i < samples; i++) {
				const r = Math.sqrt(rand()),
					theta = 2 * Math.PI * rand();
				const start = add(
					add(c, u, a * r * Math.cos(theta)),
					v,
					b * r * Math.sin(theta),
				);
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
		effective += surface * (p.tree ? clear / samples : 1);
	}
	const flux =
		coatings[p.material] * 5.670374419e-8 * (p.temp ** 4 - 2.725 ** 4);
	return {
		area,
		effective,
		visibility: effective / area,
		power: flux * effective,
		gross: flux * area,
		intercepted: flux * (area - effective),
		rays: p.tree ? faces.length * samples : 0,
	};
}
