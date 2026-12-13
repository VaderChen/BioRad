const {
	sample,
	proposal,
	make,
	solve,
	shapes,
	config,
} = require("./leaf-array.cjs");
const { radiator, evaluate } = require("./array.cjs");
const { controls } = require("./foil.json");
const { verify } = require("./array-report.cjs");
const assert = require("node:assert/strict");
function searchControl(fin, steps = 10000) {
	const r = radiator(-1, 8, fin.design);
	const original = {
		widths: Array(fin.rows).fill(fin.cols),
		design: fin.design,
		v: fin.v,
		l: fin.l,
		pore: config.pore,
		minVaporWall: fin.minVaporWall,
	};
	const options = Array.from({ length: 16 - fin.n / 4 }, (_, j) =>
		shapes(fin.n / 4 + j).filter((x) => x.at(-1) <= 3),
	);
	const candidates = [];
	function test(t) {
		const z = evaluate(make(r, t));
		if (!z || z.results[0].headroom < 3000) return;
		candidates.push({
			t,
			power: Math.min(...z.results.map((x) => x.watts)),
			mass: z.total,
		});
	}
	test(original);
	for (let i = 1; i <= steps; i++) {
		const pick = (b, list) => list[Math.floor(sample(i, b) * list.length)];
		const t = proposal(pick, r, pick(2, options));
		t.minVaporWall = pick(31, [8e-6, 16e-6, 30e-6, 50e-6]);
		test(t);
	}
	candidates.sort((a, b) => b.power - a.power || a.mass - b.mass);
	const best = candidates.find(({ t }) => solve(t));
	assert(best);
	const z = solve(best.t);
	verify(z);
	return {
		foil: fin.foil,
		steps,
		pass: candidates.length,
		t: best.t,
		total: z.total,
		n: z.n,
		watts: z.results.map((x) => x.watts),
	};
}
module.exports = { searchControl };
if (require.main === module)
	console.log(
		JSON.stringify(
			controls.map((x) => searchControl(x)),
			null,
			2,
		),
	);
