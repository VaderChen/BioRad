import { expect, test } from "vitest";
import { cases, solve, structure, study } from "./benchmark";
import { conductionLimit, evaluate, mechanical, section } from "./elytron";
import { defaults, geometry, simulate, shell, add, type V } from "./model";
import { words } from "./i18n";

const wing = shell(defaults);
test("both skins have the same solution as an equal-area solid bar under symmetric loading", () => {
	const constant = { ...wing, tip: wing.root };
	const h = section(constant, 0).area;
	const result = evaluate(constant, cases[0], 384);
	expect(result.delta).toBeLessThan(1e-8);
	expect(result.mass).toBeCloseTo(structure(h, h).mass, 9);
	expect(result.watts).toBeCloseTo(
		solve(structure(h, h), cases[0], 384).watts,
		6,
	);
	expect(() => mechanical({ ...wing, depth: wing.root })).toThrow();
	expect(mechanical({ ...wing, bays: 40, depth: 0.006 }).ok).toBe(false);
});
test("contact loss, thermal bound, mesh convergence, energy and structural screens", () => {
	const nominal = simulate({ ...defaults, form: 8, temp: 350 });
	expect(nominal.screen?.ok).toBe(true);
	const baseline = study(0);
	expect(baseline.target).toBeCloseTo(50 * baseline.base.specific);
	expect(baseline.stages.map((s) => s.gain)).toEqual([50, 100, 150, 200]);
	for (const x of baseline.stages) {
		expect(x.target).toBeCloseTo(x.gain * baseline.base.specific, 8);
		expect(x.target * x.maxMass).toBeCloseTo(baseline.ceiling, 8);
	}
	for (const env of cases) {
		const r = evaluate(wing, env, 768);
		expect(r.ok).toBe(true);
		expect(r.specific).toBeLessThan(conductionLimit().specific);
		expect(r.watts + r.absorbed).toBeCloseTo(r.emitted, 7);
		expect(evaluate(wing, env, 768, 1e-4).watts).toBeLessThan(r.watts);
		expect(
			Math.abs(r.watts / evaluate(wing, env, 1536).watts - 1),
		).toBeLessThan(1e-4);
	}
});
test("needle area, root separation and diverging axes", () => {
	const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
	for (let levels = 3; levels <= 8; levels++) {
		const p = { ...defaults, form: 6, levels, needleDiameter: 6 };
		const { faces } = geometry(p);
		const r = simulate(p, 32);
		expect(r.area).toBeCloseTo(
			faces.length * Math.PI * 0.003 * (0.4 + 0.003),
			10,
		);
		for (const [i, f] of faces.entries())
			for (const g of faces.slice(0, i)) {
				const d = add(
					add(f.c, f.u, -f.a - 0.012),
					add(g.c, g.u, -g.a - 0.012),
					-1,
				);
				if (dot(d, d) < 0.006 ** 2) throw Error("Root collision");
				// Projection on the horizontal line between roots is monotone.
				d[1] = 0;
				if (dot(d, d) < 0.006 ** 2 && Math.abs(f.c[1] - g.c[1]) < 0.006)
					throw Error("Root clearance");
				if (dot(d, f.u) < 0 || dot(d, g.u) > 0) throw Error("Not divergent");
			}
	}
});
test("area and normalized basis of all new radiators", () => {
	for (const form of [4, 5, 6, 7, 9]) {
		const p = { ...defaults, form };
		const { links, faces } = geometry(p);
		const result = simulate(p, 32);
		expect(result.area).toBeCloseTo(
			links.reduce((a, l) => a + l.area, 0),
			9,
		);
		expect(result.network.residual).toBeLessThan(1e-6);
		for (const f of faces) expect(Math.hypot(...f.n)).toBeCloseTo(1, 10);
	}
	for (const lang of words) expect(lang.length).toEqual(71);
});
