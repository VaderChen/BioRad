const { writeFileSync } = require("node:fs");
const { spec: S, cases, solve, structure } = require(
	process.argv[2] + "/benchmark.js",
);
const { fixedMass, section, mechanical, evaluate, conductionLimit } = require(
	process.argv[2] + "/elytron.js",
);
S.source = 350; // 固定歷史報告邊界。
const bound = conductionLimit();
const scenarios = cases.map((env) => {
	const options = [];
	for (let i = 200; i <= 6000; i += 5) {
		const design = structure(i / 1e6, i / 1e6, 384);
		if (design.ok) options.push(solve(design, env, 384));
	}
	options.sort((a, b) => b.specific - a.specific);
	const { profile, ...baseline } = options[0];
	return { env, baseline };
});
const mass = scenarios[0].baseline.mass;
const archive = [];
for (const mode of ["specific", "equalMass"]) {
	let total = 0,
		feasible = 0;
	const tops = [];
	for (const depth of [0.002, 0.003, 0.004, 0.005, 0.006])
		for (const bays of [40, 60, 80, 100, 125, 160, 200, 250])
			for (const web of [10, 15, 20, 30, 40, 60].map((x) => x / 1e6))
				for (const tip of [5, 10, 15, 20, 30, 50, 80, 120].map((x) => x / 1e6))
					for (const power of [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]) {
						const cut = (bays + 1) * web;
						const rootMatch =
							tip +
							((power + 1) *
								((mass - fixedMass) / (2 * S.density * S.span) -
									cut * depth -
									(2 * S.width - 2 * cut) * tip)) /
								(2 * S.width - 2 * cut);
						const roots =
							mode === "equalMass"
								? [rootMatch]
								: [200, 250, 300, 350, 400, 450, 500, 550, 600].map(
										(x) => x / 1e6,
									);
						for (const root of roots) {
							if (2 * root >= depth || root < tip) continue;
							const wing = { root, tip, power, depth, bays, web };
							total++;
							const screen = mechanical(wing, 48);
							if (screen.usage > 0.8) continue;
							feasible++;
							const result = evaluate(wing, cases[0], 48);
							if (mode === "equalMass" && Math.abs(result.mass - mass) > 1e-10)
								throw Error("Mass");
							if (tops.length < 50 || result.specific > tops[49].specific) {
								tops.push({ wing, specific: result.specific });
								tops.sort((a, b) => b.specific - a.specific);
								if (tops.length > 50) tops.pop();
							}
						}
					}
	const finalists = tops
		.map(({ wing }) => ({ wing, check: evaluate(wing, cases[0], 768) }))
		.filter((x) => x.check.usage <= 0.8)
		.sort((a, b) => b.check.specific - a.check.specific);
	const { wing } = finalists[0];
	const comparison = scenarios.map(({ env, baseline }) => {
		const result = evaluate(wing, env, 768);
		const refined = evaluate(wing, env, 1536);
		const relError = Math.abs(result.watts / refined.watts - 1);
		if (relError > 1e-4 || result.specific > bound.specific)
			throw Error("Convergence");
		const contact = [1e-6, 1e-5, 1e-4].map((x) => ({
			m2KPerW: x,
			specific: evaluate(wing, env, 768, x).specific,
		}));
		return {
			env,
			baseline,
			result,
			relError,
			ratio: result.specific / baseline.specific,
			powerRatio: result.watts / baseline.watts,
			contact,
		};
	});
	archive.push({ mode, total, feasible, wing, comparison });
	console.log(mode, total, feasible, wing, comparison[0]);
}
writeFileSync(
	"research/elytron.json",
	JSON.stringify({ spec: S, bound, archive }, null, 2),
);
