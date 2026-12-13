import { expect, test } from "vitest";
import { examplePump, returnPower } from "./returnPower";
test("被動回流的耗散不重複扣除，主動回流扣除輸入電功並計入總質量", () => {
	for (let i = 0; i < 4; i++) {
		const base = returnPower(i),
			assisted = returnPower(i, examplePump);
		expect(base.watts).toBeCloseTo(base.data.watts, 9);
		expect(base.gain).toBeCloseTo(base.data.gain, 9);
		expect(base.electrical).toBe(0);
		expect(base.data.liquidW).toBeGreaterThan(0);
		expect(assisted.hydraulic).toBeCloseTo(base.data.liquidRate * 2000, 10);
		expect(
			assisted.watts +
				assisted.driveLoss +
				assisted.hydraulic +
				base.data.absorbed,
		).toBeCloseTo(base.data.emitted, 9);
		expect(assisted.mass - base.mass).toBeCloseTo(0.005, 9);
		expect(assisted.gain).toBeLessThan(base.gain);
	}
});
test("理想泵仍需外部功，效率零與非有限輸入被拒絕", () => {
	const ideal = returnPower(0, { ...examplePump, idle: 0, efficiency: 100 });
	expect(ideal.electrical).toBe(ideal.hydraulic);
	expect(ideal.watts).toBeLessThan(ideal.data.watts);
	expect(() => returnPower(0, { ...examplePump, efficiency: 0 })).toThrow();
	expect(() => returnPower(0, { ...examplePump, pressure: NaN })).toThrow();
});

import { cases, solve, spec, structure } from "./benchmark";
import { kelvin, nominalK, root } from "./root";
import { defaults } from "./model";
test("逐度比較同根溫基準、熱收支、毛細裕量及負載單調性", () => {
	expect(defaults.temp).toBe(343.15);
	expect(spec.source).toBe(nominalK);
	for (const c of [53, 54.5, 73, NaN]) {
		expect(() => kelvin(c)).toThrow();
		expect(() => returnPower(0, undefined, c + 273.15)).toThrow();
	}
	for (const [i, env] of cases.entries()) {
		let previous = 0;
		for (let c = root.min; c <= root.max; c++) {
			const source = kelvin(c);
			const r = returnPower(i, undefined, source);
			const pump = returnPower(i, examplePump, source);
			const ref = solve(structure(0.001, 0.001), env, 384, { ...spec, source });
			expect(r.data.id).toBe(env.id);
			expect(r.data.baseline.watts).toBeCloseTo(ref.watts, 6);
			expect(r.gain).toBeCloseTo(r.specific / ref.specific, 6);
			expect(r.watts).toBeGreaterThan(previous);
			expect(r.data.capUse).toBeLessThan(0.78);
			expect(r.data.wall).toBeGreaterThan(source - 13);
			expect(pump.watts + pump.electrical).toBeCloseTo(r.data.watts, 7);
			previous = r.watts;
		}
	}
});
