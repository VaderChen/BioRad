import type { Config, Face, V, Stem } from "./model";
type Leaf = Face & { trace: NonNullable<Face["trace"]> };
type Connect = (
	parent: number,
	length: number,
	cross: number,
	area?: number,
	blade?: number,
) => number;
// Stable numeric IDs are serialized in existing project files. Group order is independent.
export const groups = [
	["Reference", "基準", "基準", "기준"],
	["Plant arrangements", "植物葉序", "葉序", "잎차례"],
	["Branches and veins", "分枝與葉脈", "分枝と葉脈", "가지와 잎맥"],
	["Insect wings", "昆蟲翅面", "昆虫の翅", "곤충 날개"],
];
export const catalog = [
	{ id: -1, key: "panel", label: 5, group: 0 },
	{ id: 0, key: "spiral-tree", label: 4, group: 2 },
	{ id: 1, key: "rosette", label: 41, group: 1 },
	{ id: 2, key: "fan", label: 42, group: 1 },
	{ id: 3, key: "fractal", label: 47, group: 2 },
	{ id: 4, key: "spiral-aloe", label: 50, group: 1 },
	{ id: 5, key: "fern", label: 51, group: 2 },
	{ id: 6, key: "radial-needles", label: 52, group: 1 },
	{ id: 7, key: "ginkgo", label: 53, group: 2 },
	{ id: 8, key: "elytron", label: 59, group: 3 },
	{ id: 9, key: "butterfly", label: 60, group: 3 },
];
export const forms: string[] = [];
for (const form of catalog) if (form.id >= 0) forms[form.id] = form.key;
const golden = Math.PI * (3 - Math.sqrt(5));
const along = (p: V, u: V, d: number): V => [
	p[0] + d * u[0],
	p[1] + d * u[1],
	p[2] + d * u[2],
];
const cross = (u: V, v: V): V => [
	u[1] * v[2] - u[2] * v[1],
	u[2] * v[0] - u[0] * v[2],
	u[0] * v[1] - u[1] * v[0],
];
export function botany(
	p: Config,
	stems: Stem[],
	faces: Face[],
	connect: Connect,
	attach: (f: Leaf, parent: number) => void,
) {
	const zero: V = [0, 0, 0];
	function limb(parent: number, start: V, end: V, r: number) {
		stems.push([start, end, r]);
		return connect(
			parent,
			Math.hypot(...along(end, start, -1)),
			Math.PI * r * r,
		);
	}
	if (p.form === 4 || p.form === 6) {
		const needle = p.form === 6;
		const count = p.levels * (needle ? 12 : 6);
		const radius = needle ? 0.04 : 0.05;
		const rise = needle ? 0.1 : 0.005 * count;
		stems.push([[0, -0.01, 0], [0, rise + 0.01, 0], radius]);
		for (let i = 0; i < count; i++) {
			const f = (i + 0.5) / count,
				phi = i * golden;
			const slope = needle ? Math.asin(0.93 * (2 * f - 1)) : 0.15 + 1.17 * f;
			const radial: V = [Math.cos(phi), 0, Math.sin(phi)];
			const u: V = [
				Math.cos(phi) * Math.cos(slope),
				Math.sin(slope),
				Math.sin(phi) * Math.cos(slope),
			];
			const v: V = [-Math.sin(phi), 0, Math.cos(phi)];
			const joint = along([0, rise * f, 0], radial, radius - 0.001);
			const trace = { i, j: 0, side: 0, steps: count, phi, slope, joint };
			if (needle) {
				const b = p.needleDiameter / 2000,
					a = p.size / 200;
				// The non-emitting collar joins the angled needle to the cylindrical hub.
				const parent = limb(-1, joint, along(joint, u, 0.012), b);
				let node = parent;
				for (let k = 0; k < 16; k++)
					node = connect(
						node,
						k ? a / 8 : a / 16,
						Math.PI * b * b,
						2 * Math.PI * b * (a / 8) + (k === 15 ? Math.PI * b * b : 0),
						faces.length,
					);
				faces.push({
					needle: true,
					trace,
					c: along(joint, u, a + 0.012),
					a,
					b,
					u,
					v,
					n: cross(u, v),
				});
			} else {
				const a = (p.size / 200) * (1 - 0.48 * f);
				attach(
					{
						trace,
						c: along(joint, u, a + 0.009),
						a,
						b: 0.42 * a,
						u,
						v,
						n: cross(u, v),
					},
					-1,
				);
			}
		}
		return;
	}
	stems.push([[0, -0.006, 0], [0, 0.006, 0], 0.037]);
	if (p.form === 5) {
		const pairs = p.levels + 2;
		let last = zero,
			parent = -1;
		for (let i = 0; i < pairs; i++) {
			const f = i / (pairs - 1);
			const node: V = [0, 0.12 + 0.11 * i, 0];
			parent = limb(parent, last, node, 0.009 - 0.005 * f);
			last = node;
			const steps = Math.round(8 - 5 * f * f);
			for (const side of [-1, 1]) {
				const phi = side,
					slope = 0.34;
				const dir: V = [side * Math.cos(slope), Math.sin(slope), 0];
				let from = node,
					branch = parent;
				for (let j = 1; j <= steps; j++) {
					const joint = along(from, dir, 0.038);
					branch = limb(branch, from, joint, 0.003 - (0.0016 * j) / steps);
					from = joint;
					for (const k of j === steps ? [0] : [-1, 1]) {
						const theta = slope + 1.12 * k;
						const u: V = [side * Math.cos(theta), Math.sin(theta), 0];
						const v: V = [-side * Math.sin(theta), Math.cos(theta), 0];
						const a = (p.size / 1000) * (1 - (0.4 * j) / steps);
						const trace = { i, j, side: k, steps, phi, slope: theta, joint };
						attach(
							{
								trace,
								c: along(joint, u, a + 0.006),
								u,
								v,
								n: cross(u, v),
								a,
								b: 0.31 * a,
							},
							branch,
						);
					}
				}
			}
		}
		return;
	}
	if (p.form === 9) {
		const rows = 2 * p.levels;
		const slope = (p.tilt * Math.PI) / 180;
		const u: V = [0, -Math.cos(slope), Math.sin(slope)],
			v: V = [1, 0, 0];
		let from = zero,
			parent = -1;
		for (let i = 0; i < rows; i++) {
			const y = 0.15 + 0.055 * i,
				f = (i + 0.5) / rows;
			const node: V = [0, y, 0];
			parent = limb(parent, from, node, 0.007);
			from = node;
			const steps = Math.round(
				1 +
					3 * Math.sin(Math.PI * f) ** 0.45 +
					2 * f -
					2 * Math.exp(-((f - 0.47) ** 2) / 0.012),
			);
			for (const side of [-1, 1]) {
				let previous = node,
					branch = parent;
				for (let j = 1; j <= steps; j++) {
					const joint: V = [side * (0.053 * j - 0.015 + 0.012 * (i % 2)), y, 0];
					branch = limb(branch, previous, joint, 0.0025);
					previous = joint;
					const a = p.size / 400,
						b = 0.46 * a;
					attach(
						{
							trace: { i, j, side, steps, phi: 0, slope, joint },
							c: along(joint, u, a + 0.009),
							u,
							v,
							n: cross(u, v),
							a,
							b,
						},
						branch,
					);
				}
			}
		}
		return;
	}
	if (p.form !== 7) throw RangeError("Unknown geometry");
	const center: V = [0, 0.13, 0],
		root = limb(-1, zero, center, 0.009);
	const arc = 2.32;
	function vein(parent: number, from: V, j: number, i: number) {
		const steps = 2 ** j,
			phi = ((i + 0.5) / steps - 0.5) * arc;
		const u: V = [Math.sin(phi), Math.cos(phi), 0],
			v: V = [Math.cos(phi), -Math.sin(phi), 0];
		const joint = along(center, u, 0.04 * j);
		const end = limb(parent, from, joint, 0.009 * 2 ** (-j / 2));
		if (j < p.depth) {
			vein(end, joint, j + 1, 2 * i);
			vein(end, joint, j + 1, 2 * i + 1);
		} else {
			const a = p.size / 200,
				b = Math.min(0.39 * a, (0.47 * (0.04 * j + a) * arc) / steps);
			const trace = { i, j, side: 0, steps, phi, slope: 0, joint };
			attach(
				{ trace, c: along(joint, u, a + 0.009), u, v, n: cross(u, v), a, b },
				end,
			);
		}
	}
	vein(root, center, 1, 0);
	vein(root, center, 1, 1);
}
