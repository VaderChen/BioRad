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
