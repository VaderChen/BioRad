const assert = require("node:assert/strict");
const fs = require("node:fs");
const { frame, rack, part, search, solve } = require("./trellis.cjs");
const { verify } = require("./array-report.cjs");
const { ref } = require("./zones.cjs");
const { spec: s } = require("./elytron.json");
const file = __dirname + "/trellis.json";
const write = process.argv.includes("--write");
function generate() {
	const get = (uniform) => {
		const path = process.argv[uniform ? 4 : 3];
		return path ? JSON.parse(fs.readFileSync(path)) : search(500000, uniform);
	};
	const { best, ...stats } = get(false);
	const { best: control, ...controlStats } = get(true);
	const selected = Object.fromEntries(
		Object.entries({ ...best, uniform: control.peak }).map(([k, x]) => [
			k,
			x.t,
		]),
	);
	return { stats, controlStats, selected };
}
const { stats, controlStats, selected } = write ? generate() : require(file);
function close(a, b, t = 1e-8) {
	assert(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), a + " ≠ " + b);
}
function check(t, extra = {}) {
	const z = solve(t, 64, extra),
		fine = solve(t, 128, extra);
	assert(z && fine, JSON.stringify({ t, extra }));
	verify(z);
	verify(fine);
	assert(z.total <= ref.total && z.rackMass.usage <= 1 && z.part.usage <= 0.95);
	close(
		z.mass.panels,
		z.n * Object.values(z.part.masses).reduce((a, b) => a + b),
	);
	const { radius, wall, length, post, skin, layer, cord, pitch, rails } = rack;
	const height = z.n * layer;
	const rackKg =
		s.density *
		Math.PI *
		rails *
		(wall * (2 * radius - wall) * length +
			height *
				(skin * (2 * post - skin) + (cord ** 2 * (length / pitch - 1)) / 2));
	close(z.mass.hardware, 0.12 + rack.fasteners + rackKg + (extra.add ?? 0));
	assert(
		z.part.tension <= rack.limit &&
			z.part.sheetSag + z.part.sag + z.part.shift + 2 * t.design.R <=
				rack.layer,
	);
	assert(z.results[0].headroom >= 3000);
	for (const [i, x] of z.results.entries()) {
		close(x.watts, fine.results[i].watts, 1e-4);
		assert(x.speed <= 35 && x.capUse <= 0.78 && x.wickUse <= 0.78);
		close(x.tc - x.returnK, 8);
		close(
			x.drop,
			x.wick +
				x.branch +
				x.vapor +
				x.liquid +
				(require("./array.cjs").sat(343.15).liquid *
					0.00980665 *
					(z.width + z.height)) /
					2,
		);
	}
	return {
		n: z.n,
		total: z.total,
		mass: z.mass,
		part: z.part,
		rackMass: z.rackMass,
		usage: z.usage,
		gain: z.gain,
		watts: z.results.map((x) => x.watts),
		capUse: z.results.map((x) => x.capUse),
		headroom: z.results[0].headroom,
	};
}
const rows = Object.fromEntries(
	Object.entries(selected).map(([k, t]) => [k, check(t)]),
);
rows.matched = check({
	...selected.peak,
	design: { ...selected.peak.design, root: selected.peak.design.tip },
});
rows.stressed = check(selected.margin, { minor: 3, add: 0.05 });
rows.shaded = check(selected.peak, { shade: 0.08 });
assert(
	selected.uniform.design.root === selected.uniform.design.tip &&
		selected.uniform.design.h === 2e-6,
);
assert(part({ ...selected.peak.design, tip: 0.5e-6 }).usage > 1);
assert(frame(60, { ...rack, skin: 15e-6 }).usage > 1);
assert(!solve(selected.peak, 8, { add: 0.3 }));
const data = { stats, controlStats, selected, rows };
if (write) fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
else {
	const compare = (a, b) => {
		if (typeof a === "number") return close(a, b);
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k in a) compare(a[k], b[k]);
	};
	compare(rows, require(file).rows);
}
console.log("托架體積、葉脈質量、承壓、毛細、熱平衡及網格檢查通過");
