import { expect, test } from "vitest";
import { study, structure, solve, spec, cases } from "./benchmark";
test("constant section beam and system mass", () => {
	const p = structure(0.001, 0.001);
	expect(p.mass).toBeCloseTo(1.668, 8);
	const q = spec.acceleration * (spec.density * 0.001 + 2 * spec.coatKgM2);
	expect(p.sag).toBeCloseTo((q * spec.span ** 4 * 12) / (8 * spec.E * 1e-9), 5);
	expect(p.stress).toBeCloseTo((3 * q * spec.span ** 2) / 1e-6, 4);
	expect(structure(0.0002, 0.0002).ok).toBe(false);
});
test("common boundary, grid convergence, energy conservation and enclosure bound", () => {
	for (let i = 0; i < cases.length; i++) {
		const result = study(i);
		expect(result.equal.mass).toBeCloseTo(result.base.mass, 9);
		for (const d of [result.base, result.best, result.equal]) {
			expect(d.watts).toBeLessThan(result.ceiling);
			expect(d.residual).toBeLessThan(1e-6);
			expect(d.tipK).toBeLessThan(spec.source);
			expect(
				Math.abs(solve(d, cases[i], 384).watts / d.watts - 1),
			).toBeLessThan(0.001);
		}
	}
});
