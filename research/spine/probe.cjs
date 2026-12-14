if (require.main === module) process.chdir(__dirname);
const { run } = require("./model.cjs");
const fs = require("node:fs");
function product(d) {
	return Object.entries(d).reduce(
		(a, [k, vals]) => a.flatMap((o) => vals.map((v) => ({ ...o, [k]: v }))),
		[{}],
	);
}
const inputs = product({
	a: [0.97, 1.03],
	wc: [0.95, 1.05],
	h: [0.95, 1.05],
	k: [0.9, 1],
	film: [0.9, 1],
	minor: [0, 0.25],
	shade: [0, 0.01],
});
function probe(
	t,
	name,
	m,
	foils = [100],
	cases = inputs,
	add = 0.012,
	inspect,
) {
	const grid = cases.map((x, j) =>
		run(
			t,
			name,
			m,
			{ ...x, add },
			undefined,
			foils,
			inspect ? (...args) => inspect(j, ...args) : null,
		),
	);
	const ok = grid.filter(Boolean),
		failed = grid.map((r, i) => (r ? null : i)).filter((x) => x !== null);
	const min = (k) => Math.min(...ok.map(k)),
		max = (k) => Math.max(...ok.map(k));
	const worst = Object.fromEntries(
		foils.map((f) => {
			const g = min((r) => r.ratios[f]);
			return [f, { gain: g, id: grid.findIndex((v) => v?.ratios[f] === g) }];
		}),
	);
	const bounds = {
		worst,
		failed,
		total: max((x) => x.total),
		usage: max((x) => x.usage),
		temperature: min((x) => x.returnK),
		pressure: max((x) => x.pressure),
		headroom: min((x) => x.headroom),
		cap: max((x) => x.cap),
		gap: min((x) => x.clearance),
		shell: max((x) => x.pressure / x.allowance),
	};
	return { grid, bounds };
}
module.exports = { probe, inputs };
if (require.main === module) {
	const path = process.argv[2],
		m = +process.argv[3],
		v = require("./" + path + ".json");
	const a = probe(v.best.t, v.name, m, [100, 50, 10], inputs, +process.argv[4]);
	console.log(path, a.bounds);
	fs.writeFileSync(path + "-probe-" + m + ".json", JSON.stringify(a));
}
