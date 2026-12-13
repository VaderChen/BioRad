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
const radius = (f: Face, d: V) =>
	Math.hypot(f.a * dot(f.u, d), f.b * dot(f.v, d)) +
	(thickness / 2) * Math.abs(dot(f.n, d));
test("finite elliptical rim and face intersections", () => {
	const f = geometry(defaults).faces[0];
	expect(hitsFin(add(f.c, f.u, 1), f.u.map((x) => -x) as V, f)).toBe(true);
	expect(
		hitsFin(add(add(f.c, f.u, 1), f.n, 0.002), f.u.map((x) => -x) as V, f),
	).toBe(false);
	expect(hitsFin(add(f.c, f.n, -1), f.n, f)).toBe(true);
});
test("fin separation and continuous root connections", {
	timeout: 60000,
}, () => {
	for (let levels = 3; levels <= 8; levels++)
		for (const angle of Array.from({ length: 91 }, (_, i) => i))
			for (let size = 10; size <= 20; size++) {
				const { faces, stems } = geometry({ ...defaults, levels, angle, size });
				for (const [i, f] of faces.entries()) {
					const root = add(f.c, f.u, -f.a);
					const pin = stems.find(
						([a, b, r]) =>
							r === 0.0009 &&
							Math.hypot(...add(b, root, -1)) < 0.007 &&
							Math.hypot(...add(a, root, -1)) < 0.003,
					);
					if (!pin) throw Error("Disconnected fin");
					for (const g of faces.slice(0, i)) {
						const delta = add(f.c, g.c, -1);
						if (
							![delta, f.u, f.v, f.n, g.u, g.v, g.n].some(
								(d) => Math.abs(dot(delta, d)) > radius(f, d) + radius(g, d),
							)
						)
							throw Error(JSON.stringify({ levels, angle, size, f, g }));
					}
				}
			}
});
