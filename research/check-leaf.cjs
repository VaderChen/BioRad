const assert = require("node:assert/strict");
const { make, solve, config, reference } = require("./leaf-array.cjs");
const { radiator, evaluate } = require("./array.cjs");
const { verify } = require("./array-report.cjs");
const { stats, refs, designs, extra } = require("./leaf.json");
const close = (a, b, e = 1e-8) => assert(Math.abs(a - b) < e, `${a} vs ${b}`);
assert.equal(
	Object.values(stats.bins).reduce((a, b) => a + b),
	stats.pass,
);
function match(saved, z) {
	if (!saved) {
		assert(!z);
		return;
	}
	verify(z);
	close(z.total, saved.total);
	assert.equal(z.n, saved.n);
	for (const [j, x] of z.results.entries()) {
		const y = saved.results[j];
		assert.equal(x.id, y.id);
		close(x.watts / y.watts, 1, 1e-4);
		close(x.capUse, y.capUse, 1e-4);
		assert(x.headroom > 0);
	}
}
for (const f of refs) {
	assert.equal(f.t.design.root, f.t.design.tip);
	const x = solve(f.t, 128);
	verify(x);
	close(x.total, f.total);
	for (const [j, y] of x.results.entries())
		close(y.watts / f.watts[j], 1, 1e-4);
}
for (const [name, x] of Object.entries(designs)) {
	const { t } = x;
	const rad = radiator(2, 128, t.design),
		z = make(rad, t);
	const fine = evaluate(z);
	match(x, fine);
	assert(fine.results[0].headroom > 3000);
	assert.equal(z.paths.length, t.widths.length);
	// 沿各排獨立追蹤分流片數。各橫管計四次，主幹只算兩次。
	let kg = 0;
	function weigh(pair, mult, count) {
		for (const p of pair) {
			assert.equal(p.n, count);
			kg +=
				mult *
				p.length *
				Math.PI *
				((p.outer ** 2 - p.r ** 2) * 2700 + p.r ** 2 * (p.vapor ? 4 : 760));
		}
	}
	let sum = 0;
	for (const [i, w] of t.widths.entries()) {
		sum += w;
		weigh(z.paths[0][i], 2, 2 * sum);
		const horizontal = z.paths[i].slice(t.widths.length - i);
		assert.equal(horizontal.length, w);
		horizontal.forEach((pair, j) => weigh(pair, 4, j + 1));
	}
	assert.equal(4 * sum, z.n);
	const m = z.mass;
	close(kg, m.vaporMetal + m.liquidMetal + m.vaporCharge + m.liquidCharge);
	assert(!evaluate(make(rad, t, { budget: z.total - 0.001 })));
	assert(!evaluate(make(rad, t, { pore: 5e-6 })));
	const tight = evaluate(make(rad, t, extra));
	match(x.stressed, tight);
	if (name === "margin") assert(tight && tight.results[0].headroom > 3000);
	if (name === "sameWick") assert(z.n <= 48 && t.pore === config.pore);
	if (name === "murray")
		assert(t.vaporExponent === 3 && t.liquidExponent === 3);
	match(x.shade, evaluate(make(rad, t, { shade: 0.08 })));
	for (const [i, f] of refs.entries()) {
		const cmp = x.against[i];
		assert.equal(f.foil, cmp.foil);
		const gain = Math.min(...x.results.map((r, j) => r.watts / f.watts[j]));
		close(cmp.gain, gain);
		close(cmp.specific, (gain * f.total) / x.total);
		const same = evaluate(make(rad, { ...f.t, design: t.design }));
		match(cmp.same, same);
		if (same) assert.equal(same.n, f.n);
	}
	close(
		x.gain,
		Math.min(...x.results.map((r, j) => r.watts / reference.results[j].watts)),
	);
}
console.log("葉脈陣列、七組直管、等面積、壓降與加密網格檢核通過");
