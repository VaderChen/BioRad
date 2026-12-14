if (require.main === module) process.chdir(__dirname);
const assert = require("node:assert/strict"),
	fs = require("node:fs");
const { inputs } = require("./probe.cjs"),
	{ corners } = require("../artery.cjs");
const { ref } = require("../zones.cjs");
const { close } = require("../verify-artery.cjs");
const table = [
	[
		"規格",
		"組合",
		"端點",
		"環境",
		"系統質量 kg",
		"導熱率倍率",
		"蒸發換熱倍率",
		"接頭係數",
		"候選遮蔽",
		"直管遮蔽",
		"接觸 W/(m² K)",
		"箔厚倍率",
		"回液半徑倍率",
		"芯厚倍率",
		"淨功率 W",
		"淨比功率 W/kg",
		"100 μm W",
		"50 μm W",
		"10 μm W",
		"對100倍率",
		"對50倍率",
		"對10倍率",
	],
];
assert.equal(inputs.length, 128);
assert.equal(new Set(inputs.map((x) => JSON.stringify(x))).size, 128);
for (const name of ["stretch", "both"]) {
	const read = (m) => require("./verified-" + name + "-" + m + ".json");
	const a = read(32),
		b = read(64);
	const s = require("./winner-" + name + ".json").best.t;
	const fine = require("./fine-" + name + ".json");
	const min = { 10: Infinity, 50: Infinity, 100: Infinity };
	const gauges = [100, 50, 10];
	let delta = 0;
	assert(a.grid.length === 128 && b.grid.length === 128);
	const flatten = (r) => [...r.watts, ...gauges.flatMap((g) => r.controls[g])];
	for (const [j, r] of b.grid.entries()) {
		assert(
			r &&
				r.headroom >= 3000 &&
				r.total <= ref.total &&
				r.usage <= 1 &&
				r.pressure <= r.allowance &&
				r.returnK >= 318.15 &&
				r.clearance >= 0.0002 &&
				r.cap <= 0.78,
		);
		assert(r.grid.length === 8);
		const x = inputs[j];
		for (const [i, d] of r.grid.entries()) {
			assert(d.index === i && d.watts.length === 4);
			const y = corners[i],
				check = flatten(a.grid[j].grid[i]);
			for (const [p, v] of flatten(d).entries())
				delta = Math.max(delta, Math.abs(v / check[p] - 1));
			for (const [k, q] of d.watts.entries()) {
				const control = gauges.map((f) => d.controls[f][k]);
				const factors = control.map((v) => q / v);
				for (const [index, g] of gauges.entries())
					min[g] = Math.min(min[g], factors[index]);
				table.push([
					name === "stretch" ? "C" : "D",
					j,
					i,
					["深空", "地影", "日照", "老化日照"][k],
					r.total,
					x.k,
					x.film,
					y.minor + x.minor,
					y.shade + x.shade,
					y.shade,
					y.contact,
					x.h,
					x.a,
					x.wc,
					q,
					q / r.total,
					...control,
					...factors,
				]);
			}
		}
	}
	assert(delta < 1e-4 && min[100] > 10 && min[50] < 10 && min[10] < 10);
	for (const g of gauges) {
		const { id, gain } = b.bounds.worst[g];
		close(gain, min[g]);
		close(fine[id].ratios[g], gain);
	}
	for (const id of new Set(gauges.map((g) => b.bounds.worst[g].id))) {
		const sample = require("./model.cjs").run(
			s,
			name,
			32,
			{ ...inputs[id], add: 0.012 },
			undefined,
			gauges,
		);
		close(sample.total, a.grid[id].total);
		for (const g of gauges) close(sample.ratios[g], a.grid[id].ratios[g]);
	}
	const cost = fine.nominal.mass;
	close(
		Object.values(cost).reduce((a, b) => a + b),
		fine.nominal.total,
	);
	close(
		fine.unpairedMass,
		fine.nominal.total + 2 * s.copies * (0.003 - fine.link.mass),
	);
	console.log(name, delta, min, fine.nominal.total, fine.unpairedMass);
}
assert.equal(table.length, 8193);
const csv = "\ufeff" + table.map((r) => r.join(",")).join("\n") + "\n";
if (process.argv.includes("--write")) fs.writeFileSync("spine.csv", csv);
else assert(csv === fs.readFileSync("spine.csv", "utf8"));
