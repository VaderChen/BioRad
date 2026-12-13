const assert = require("node:assert/strict");
const fs = require("node:fs");
const { search, evaluate, pump } = require("./return-loop.cjs");
const { tune } = require("./return-tune.cjs");
const { ref } = require("./zones.cjs");
const { verify } = require("./array-report.cjs");
const { sat } = require("./array.cjs");
const file = __dirname + "/return-loop.json";
const write = process.argv.includes("--write");
function generate() {
	const stats = {},
		selected = {};
	for (const [i, key] of ["passive", "active", "uniform"].entries()) {
		const src = process.argv[i + 3];
		const { best, bins, steps, pass } = src
			? JSON.parse(fs.readFileSync(src))
			: search(160000, i === 1, i === 2);
		const tuned = tune(best.peak.t, i === 2);
		stats[key] = { bins, steps, pass, calls: tuned.calls };
		selected[key] = tuned.t;
		if (!i) {
			selected.light = tuned.light;
			selected.margin = best.margin.t;
			selected.specific = best.specific.t;
		}
	}
	return { stats, selected };
}
const { stats, selected } = write ? generate() : require(file);
const close = (a, b, t = 1e-8) =>
	assert(Math.abs(a - b) < t * Math.max(1, Math.abs(b)), a + " ≠ " + b);
function check(t, extra = {}) {
	const z = evaluate(t, 64, extra),
		fine = evaluate(t, 128, extra);
	assert(z && fine, JSON.stringify({ t, extra }));
	verify(z);
	verify(fine);
	assert(
		z.total <= ref.total &&
			z.results[0].headroom >= 3000 &&
			z.rackMass.usage <= 1 &&
			z.part.usage <= 0.95,
	);
	const data = [];
	for (const [i, x] of z.results.entries()) {
		close(z.watts[i], fine.watts[i], 1e-4);
		close(x.tc - x.returnK, t.subcool);
		assert(x.returnK >= 318.15 && x.speed <= 35 && x.capUse <= 0.78);
		const b = x.boost;
		close(x.watts, z.watts[i] + (b?.electrical ?? 0));
		close(
			x.drop,
			x.vapor +
				x.liquid +
				x.branch +
				x.wick +
				(sat(343.15).liquid * 0.00980665 * (z.width + z.height)) / 2,
		);
		if (t.station >= 0) {
			assert(
				b &&
					b.inlet >= pump.entry &&
					b.lift <= pump.limit &&
					b.flow * 60000 <= pump.flow,
			);
			close(z.mass.pumps, 2 * pump.kg + pump.aux);
			const pumped =
				4 * t.widths.slice(0, t.station + 1).reduce((a, b) => a + b);
			close(2 * b.flow, (pumped * x.mdot) / sat(x.returnK).liquid);
			close(b.hydraulic, 2 * b.flow * b.lift);
			close(b.electrical, b.hydraulic / pump.efficiency + 2 * pump.idle);
			close(
				x.cap * x.capUse,
				x.drop - Math.min(b.lift, Math.max(0, b.upstream + b.after - b.bypass)),
			);
			close(
				x.headroom,
				sat(x.tev).pressure - sat(x.returnK + b.rise).pressure - b.residual,
				1e-3,
			);
		} else {
			assert(!b && !z.mass.pumps);
			close(x.cap * x.capUse, x.drop);
		}
		data.push({
			watts: z.watts[i],
			gross: x.watts,
			returnK: x.returnK,
			capUse: x.capUse,
			headroom: x.headroom,
			boost: b ?? null,
		});
	}
	return {
		n: z.n,
		total: z.total,
		mass: z.mass,
		usage: z.usage,
		frame: z.rackMass.usage,
		gain: z.gain,
		data,
	};
}
const rows = Object.fromEntries(
	Object.entries(selected).map(([k, t]) => [k, check(t)]),
);
rows.stress = check(selected.margin, { add: 0.05, minor: 3 });
rows.shaded = check(selected.passive, { shade: 0.08 });
assert(!evaluate({ ...selected.active, station: -1 }, 16));
assert(!evaluate(selected.active, 16, { pump: { entry: 100000 } }));
assert(!evaluate(selected.active, 16, { pump: { kg: 0.1 } }));
assert(!evaluate(selected.passive, 16, { add: 0.01 }));
assert(
	selected.uniform.design.root === selected.uniform.design.tip &&
		selected.uniform.design.h === 2e-6,
);
const report = { stats, selected, pump, rows };
if (write) fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
else {
	function compare(a, b) {
		if (a === b) return;
		if (typeof a === "number") return close(a, b);
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k of Object.keys(a)) compare(a[k], b[k]);
	}
	compare(report, require(file));
}
console.log("回流分段、泵熱、壓力裕量、質量與網格檢查通過");
