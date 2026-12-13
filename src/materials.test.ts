import { test, expect } from "vitest";
import { simulate, defaults, fiberEstimate, geometry } from "./model";
import { metals } from "./materials";
import { study } from "./benchmark";
test("single-metal conduction and mass change while the isothermal reference stays fixed", () => {
	for (const tree of [true, false]) {
		const results = metals.map((m, metal) => {
			const p = { ...defaults, tree, metal };
			const r = simulate(p, 64);
			const { network: n } = r;
			expect(n.residual).toBeLessThan(1e-6);
			expect(n.watts).toBeGreaterThan(0);
			expect(n.watts).toBeLessThan(r.power);
			expect(n.temperatureK.every((t) => t >= 2.725 && t <= p.temp)).toBe(true);
			expect(n.capacity).toBeCloseTo((n.mass - 0.05 * r.area) * m.cp, 7);
			expect(geometry(p).links.reduce((s, l) => s + l.area, 0)).toBeCloseTo(
				r.area,
				9,
			);
			expect(study(0, 96, metal).spec.name).toBe(m.name);
			return r;
		});
		expect(results[1].power).toBe(results[0].power);
		expect(results[1].network.watts).toBeGreaterThan(results[0].network.watts);
		expect(results[0].network.watts).toBeGreaterThan(results[2].network.watts);
	}
});
test("fiber ends replace their footprints and are not double counted", () => {
	const r = fiberEstimate(1, 0);
	expect(r.extraArea).toBeCloseTo(Math.PI / 2, 10);
	expect(r.extraMass).toBeCloseTo(0.02120575, 7);
	expect(() =>
		fiberEstimate(1, 0, { density: 25, length: 1000, diameter: 200 }),
	).toThrow();
});
