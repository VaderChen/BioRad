const assert = require("node:assert/strict");
const { validate } = require("./axial.cjs");
const { best } = require("./ribs.json");
const fluid = require("./fluid.cjs");
const { spec, solve, structure, cases } = require(
	process.argv[2] + "/benchmark.js",
);
const { root, kelvin } = require(process.argv[2] + "/root.js");
const fin = structure(0.001, 0.001, 384);
function evaluate(c, design = best) {
	const source = kelvin(c);
	const p = { ...design.p, source, fluid: fluid(source) };
	const results = cases.map((env) => {
		const { watts, specific } = solve(fin, env, 384, { ...spec, source });
		const x = validate(p, env, 64, 96);
		const delta = Math.abs(validate(p, env, 32, 48).watts / x.watts - 1);
		const gain = x.watts / design.d.mass / specific;
		assert(x.energy < 1e-6 && x.residual < 1e-7 && delta < 1e-4);
		assert(
			x.wall >= p.fluid.cold.T && x.capUse < 0.78 && x.frac <= p.flowFraction,
			JSON.stringify({ c, x }),
		);
		assert(Math.abs(x.emitted - x.absorbed - x.watts) < 1e-7 && watts > 0);
		return {
			id: env.id,
			baseline: { watts, specific },
			watts: x.watts,
			emitted: x.emitted,
			absorbed: x.absorbed,
			liquidRate: x.liquidRate,
			liquidW: x.liquidW,
			vaporW: x.vaporW,
			capUse: x.capUse,
			wall: x.wall,
			delta,
			gain,
		};
	});
	return { c, source, results };
}
const rows = Array.from({ length: root.max - root.min + 1 }, (_, i) =>
	evaluate(i + root.min),
);
const report = { mass: best.d.mass, rows };
if (process.argv.includes("--check")) {
	const saved = require("./gpu.json");
	function compare(a, b) {
		if (typeof a === "number")
			return assert(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)));
		if (typeof a !== "object") return assert.equal(a, b);
		assert.deepEqual(Object.keys(a), Object.keys(b));
		for (const k of Object.keys(a)) compare(a[k], b[k]);
	}
	compare(report, saved);
} else console.log(JSON.stringify(report, null, 2));
