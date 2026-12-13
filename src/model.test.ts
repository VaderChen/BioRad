import { expect, test } from "vitest";
import { simulate, defaults } from "./model";
test("two sided panel and T^4", () => {
	const p = { ...defaults, tree: false, width: 100, height: 50, temp: 300 };
	expect(simulate(p).power).toBeCloseTo(413.37, 1);
	expect(simulate(p).visibility).toBe(1);
	expect(simulate({ ...p, temp: 2.725 }).power).toBe(0);
});
test("shadowing, balance and reproducibility", () => {
	const r = simulate(defaults);
	expect(r.visibility).toBeGreaterThan(0);
	expect(r.visibility).toBeLessThan(1);
	expect(r.power + r.intercepted).toBeCloseTo(r.gross);
	expect(simulate(defaults)).toEqual(r);
});
import { geometry, add, hitsFin, thickness, type Face, type V } from "./model";
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const support = (x: number, y: number) =>
	x >= 2 * y ? x : y + (x * x) / (4 * y);
const radius = (f: Face, d: V) =>
	support(Math.abs(f.a * dot(f.u, d)), Math.abs(f.b * dot(f.v, d))) +
	(thickness / 2) * Math.abs(dot(f.n, d));
test("finite lenticular rim and face intersections", () => {
	const f = geometry(defaults).faces[0];
	expect(hitsFin(add(f.c, f.u, 1), f.u.map((x) => -x) as V, f)).toBe(true);
	expect(
		hitsFin(add(add(f.c, f.u, 1), f.n, 0.002), f.u.map((x) => -x) as V, f),
	).toBe(false);
	expect(hitsFin(add(f.c, f.n, -1), f.n, f)).toBe(true);
});
test("fin separation and continuous root connections", {
	timeout: 180000,
}, () => {
	for (const form of [9, 4, 5, 7, 0, 1, 2, 3])
		for (
			let levels = form === 3 || form === 7 ? 2 : 3;
			levels <= (form === 3 || form === 7 ? 5 : 8);
			levels++
		)
			for (const angle of Array.from(
				{
					length:
						form === 9 ? 35 : form >= 4 ? 1 : form === 3 ? 10 : form ? 36 : 31,
				},
				(_, i) => (form ? i : i + 43),
			))
				for (let size = 10; size <= 20; size++) {
					const { faces, stems } = geometry({
						...defaults,
						levels,
						form,
						depth: levels,
						shrink: 63 + angle,
						tilt: 16 + angle,
						angle,
						inclination: angle,
						size,
					});
					for (const [i, f] of faces.entries()) {
						const root = add(f.c, f.u, -f.a);
						const pin = stems.find(
							([a, b, r]) =>
								r === 0.0009 &&
								Math.hypot(...add(b, root, -1)) < 0.007 &&
								Math.hypot(...add(a, root, -1)) < 0.003,
						);
						if (!pin) throw Error("Disconnected fin");
						for (const [a, b, r] of stems) {
							if (a === pin[0]) continue;
							const da = add(a, f.c, -1),
								db = add(b, f.c, -1);
							if (Math.min(dot(da, da), dot(db, db)) > (f.a + r + 0.3) ** 2)
								continue;
							const axis = add(b, a, -1);
							const radial = add(da, axis, -dot(da, axis) / dot(axis, axis));
							if (
								![f.u, f.v, f.n, radial, da, db].some((d) => {
									const x = dot(da, d),
										y = dot(db, d);
									return (
										x * y > 0 &&
										Math.min(Math.abs(x), Math.abs(y)) >
											radius(f, d) +
												r *
													Math.sqrt(
														Math.max(
															0,
															dot(d, d) -
																(x - y) ** 2 /
																	dot(add(b, a, -1), add(b, a, -1)),
														),
													)
									);
								})
							)
								throw Error(
									JSON.stringify({ form, levels, angle, size, f, a, b, r }),
								);
						}
						for (const g of faces.slice(0, i)) {
							const delta = add(f.c, g.c, -1);
							if (
								![delta, f.u, f.v, f.n, g.u, g.v, g.n].some(
									(d) => Math.abs(dot(delta, d)) > radius(f, d) + radius(g, d),
								)
							)
								throw Error(
									JSON.stringify({ form, levels, angle, size, f, g }),
								);
						}
					}
				}
});
test("reconstruct phyllotaxis independently from node index, tip angles and length", () => {
	const p = defaults;
	for (const { trace, c, u, v, n, a } of geometry(p).faces) {
		if (!trace) throw Error("Missing branch");
		const { i, j, side } = trace;
		const f = i / (p.levels * 3 - 1),
			M = Math.round(8 - 5 * f ** 1.7);
		const phi = 0.12 + (i * 2 * Math.PI) / ((1 + Math.sqrt(5)) / 2) ** 2;
		const joint = [
			0.026 * Math.sin(0.61 * i),
			0.28 + 0.119 * i,
			0.023 * Math.sin(0.86 * i),
		];
		for (let k = 1; k <= j; k++) {
			const angle = 0.08 + 0.55 * f * f + 0.69 * (k / M) ** 2;
			const horizontal = 0.157 * Math.cos(angle);
			joint[0] += horizontal * Math.cos(phi);
			joint[1] += 0.157 * Math.sin(angle);
			joint[2] += horizontal * Math.sin(phi);
		}
		const radial = 0.08 + 0.55 * f * f + 0.69 * (j / M) ** 2;
		const direction: V = [
			Math.cos(radial) * Math.cos(phi),
			Math.sin(radial),
			Math.cos(radial) * Math.sin(phi),
		];
		expect(dot(u, direction)).toBeCloseTo(
			Math.cos((side * p.angle * Math.PI) / 180),
			11,
		);
		for (const axis of [u, v, n]) expect(dot(axis, axis)).toBeCloseTo(1, 12);
		expect(dot(u, v)).toBeCloseTo(0, 12);
		for (let k = 0; k < 3; k++)
			expect(joint[k] + u[k] * (a + 0.029)).toBeCloseTo(c[k], 11);
	}
});
test("finite fractal terminal coordinates and branch area conservation", () => {
	for (let depth = 2; depth <= 5; depth++) {
		const { faces, links } = geometry({ ...defaults, form: 3, depth });
		expect(faces.length).toBe(2 ** depth);
		for (const [i, f] of faces.entries()) {
			const pos: V = [0, 0.5, 0];
			for (let k = 1; k <= depth; k++) {
				const side = (i >> (depth - k)) & 1 ? 1 : -1;
				const L = 0.5 * 0.67 ** k;
				pos[k % 2 ? 0 : 2] += side * L * Math.cos(0.58);
				pos[1] += L * Math.sin(0.58);
			}
			for (let j = 0; j < 3; j++)
				expect(f.trace?.joint[j]).toBeCloseTo(pos[j], 12);
		}
		for (const [i, l] of links.entries()) {
			const children = links.filter((c) => c.parent === i);
			if (children.length === 2)
				expect(children[0].cross + children[1].cross).toBeCloseTo(l.cross, 12);
		}
	}
});
