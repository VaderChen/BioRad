const { writeFileSync } = require("node:fs");
const dir = process.argv[2];
const { defaults, simulate, geometry } = require(dir + "/model.js");
const { metals } = require(dir + "/materials.js");
const { thermal } = require(dir + "/thermal.js");
const rows = [];
const params = { ...defaults, temp: 350 };
for (const form of [1, 2])
	for (let levels = 3; levels <= 8; levels++)
		for (let inclination = 0; inclination <= 35; inclination++)
			for (let size = 10; size <= 20; size++) {
				const p = { ...params, form, levels, inclination, size };
				const r = simulate(p, 128);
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
						r.clearCounts.map((x) => x / 128),
					);
					rows.push({
						form,
						levels,
						inclination,
						size,
						metal,
						watts,
						mass,
						specific,
						residual,
					});
				}
			}
const rank = (a, b) => b.specific - a.specific;
rows.sort(rank);
writeFileSync(
	"research/forms.csv",
	[
		Object.keys(rows[0]).join(","),
		...rows.map((row) => Object.values(row).join(",")),
	].join("\n"),
);
const finalists = [];
for (const form of [1, 2]) {
	const { levels, size, metal } = rows.find((x) => x.form === form);
	for (let inclination = 0; inclination <= 35; inclination++) {
		const p = { ...params, levels, size, metal, form, inclination };
		const r = simulate(p, 8192);
		const { watts, specific, mass, minK, residual } = r.network;
		finalists.push({
			form,
			levels,
			inclination,
			size,
			metal,
			watts,
			mass,
			specific,
			minK,
			residual,
			visibility: r.visibility,
		});
	}
}
finalists.sort(rank);
for (const form of [1, 2]) console.log(finalists.find((r) => r.form === form));
writeFileSync("research/finalists.json", JSON.stringify(finalists, null, 2));
