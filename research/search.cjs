// Run from the repository root after compiling the CPU modules to a temporary CommonJS directory.
const { writeFileSync } = require("node:fs");
const {
	Worker,
	isMainThread,
	workerData,
	parentPort,
} = require("node:worker_threads");
const dir = process.argv[2];
const { defaults, geometry, simulate, fiberEstimate } = require(
	dir + "/model.js",
);
const { metals } = require(dir + "/materials.js");
const { thermal } = require(dir + "/thermal.js");
const { study } = require(dir + "/benchmark.js");
const baseConfig = { ...defaults, temp: 350 };
function run(p, n) {
	const r = simulate(p, n);
	const { watts, specific, mass, residual, minK } = r.network;
	return {
		p,
		n,
		watts,
		specific,
		mass,
		residual,
		minK,
		area: r.area,
		visibility: r.visibility,
	};
}
if (!isMainThread) {
	const results = [];
	for (const job of workerData) {
		const p = { ...baseConfig, ...job };
		const r = simulate(p, 64);
		const { links } = geometry(p);
		const volume = (r.network.mass - r.area * 0.05) / metals[0].density;
		for (let metal = 0; metal < metals.length; metal++) {
			const { watts, mass, specific, residual } = thermal(
				links,
				p.temp,
				metal,
				0.9,
				volume,
				r.area,
				r.clearCounts.map((x) => x / 64),
			);
			results.push({ ...job, metal, watts, mass, specific, residual });
		}
	}
	parentPort.postMessage(results);
} else {
	const jobs = Array.from({ length: 5 }, () => []);
	let j = 0;
	for (let levels = 3; levels <= 8; levels++)
		for (let angle = 43; angle <= 73; angle++)
			for (let size = 10; size <= 20; size++)
				jobs[j++ % jobs.length].push({ levels, angle, size });
	const rank = (a, b) => b.specific - a.specific;
	Promise.all(
		jobs.map(
			(batch) =>
				new Promise((resolve, reject) => {
					const worker = new Worker(__filename, {
						workerData: batch,
						argv: [dir],
					});
					worker.on("error", reject);
					worker.on("message", resolve);
				}),
		),
	).then((parts) => {
		const rows = parts.flat().sort(rank);
		writeFileSync(
			"research/grid.csv",
			[
				Object.keys(rows[0]).join(","),
				...rows.map((row) => Object.values(row).join(",")),
			].join("\n"),
		);
		const shortlist = [];
		for (const row of rows) {
			if (shortlist.length >= 12) break;
			if (
				shortlist.filter((r) => r.size === row.size && r.metal === row.metal)
					.length >= 3
			)
				continue;
			shortlist.push(row);
		}
		const finalists = shortlist
			.map(({ levels, size, angle, metal }) =>
				run({ ...baseConfig, levels, size, angle, metal }, 2048),
			)
			.sort(rank);
		const best = run(finalists[0].p, 8192);
		const check = run(baseConfig, 8192);
		const finResults = metals.flatMap((m, metal) =>
			[0, 1, 2, 3].map((i) => {
				const {
					base,
					best,
					equal,
					ratio,
					equalRatio,
					env,
					feasible,
					upperRatio,
					target,
				} = study(i, 384, metal);
				return {
					name: m.name,
					env,
					feasible,
					ratio,
					equalRatio,
					upperRatio,
					target,
					values: [base, best, equal].map(({ profile, ...d }) => d),
				};
			}),
		);
		const result = {
			commit: "9866cbc",
			screened: rows.length,
			baseConfig,
			check,
			best,
			improvement: best.specific / check.specific,
			finalists,
			fibers: fiberEstimate(best.area, best.p.metal),
			finResults,
		};
		writeFileSync("research/results.json", JSON.stringify(result, null, 2));
		console.log({ best, check, improvement: result.improvement });
	});
}
