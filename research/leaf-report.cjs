const assert = require("node:assert/strict");
const { radiator, evaluate } = require("./array.cjs");
const { search, make, score, config } = require("./leaf-array.cjs");
const { searchControl } = require("./leaf-controls.cjs");
const { controls } = require("./foil.json");
const { verify } = require("./array-report.cjs");
const extra = { hardware: 0.17, minor: 3 };
function summary(z) {
	if (!z) return null;
	verify(z);
	return {
		n: z.n,
		total: z.total,
		usage: z.usage,
		sag: z.sag,
		results: z.results.map(({ id, watts, capUse, headroom }) => ({
			id,
			watts,
			capUse,
			headroom,
		})),
	};
}
function build(scan, refs) {
	const { records, ...stats } = scan;
	const designs = {};
	for (const [name, { t }] of Object.entries(records)) {
		const rad = radiator(2, 64, t.design);
		const run = (q, change) => evaluate(make(rad, q, change));
		const z = run(t);
		const against = refs.map((fin) => {
			const ratios = z.results.map((x, i) => x.watts / fin.watts[i]);
			const same = run({ ...fin.t, design: t.design });
			return {
				foil: fin.foil,
				gain: Math.min(...ratios),
				specific: (Math.min(...ratios) * fin.total) / z.total,
				same: summary(same),
			};
		});
		const stressed = run(t, extra),
			shade = run(t, { shade: 0.08 });
		designs[name] = {
			t,
			...summary(z),
			mass: z.mass,
			against,
			stressed: summary(stressed),
			shade: summary(shade),
			gain: score(z),
		};
	}
	return { stats, config, extra, refs, designs };
}
if (require.main === module)
	console.log(
		JSON.stringify(
			build(
				search(),
				controls.map((x) => searchControl(x)),
			),
			null,
			2,
		),
	);
module.exports = { build };
