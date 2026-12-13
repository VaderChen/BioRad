const { writeFileSync } = require("node:fs");
const dir = process.argv[2];
const {
	defaults,
	simulate,
	geometry,
	hitsFin,
	cylinder,
	add,
	thickness,
} = require(dir + "/model.js");
const rows = [];
const params = { ...defaults, temp: 350 };
for (let depth = 2; depth <= 5; depth++)
	for (let shrink = 63; shrink <= 72; shrink++)
		for (let size = 10; size <= 20; size++)
			for (let metal = 0; metal < 3; metal++) {
				const r = simulate(
					{ ...params, form: 3, depth, shrink, size, metal },
					128,
				);
				const { watts, mass, specific, residual } = r.network;
				rows.push({
					depth,
					shrink,
					size,
					metal,
					watts,
					mass,
					specific,
					residual,
				});
			}
rows.sort((a, b) => b.specific - a.specific);
writeFileSync(
	"research/fractal.csv",
	[
		Object.keys(rows[0]).join(","),
		...rows.map((row) => Object.values(row).join(",")),
	].join("\n"),
);
const { depth, shrink, size, metal } = rows[0];
function illumination(p) {
	const { faces, stems } = geometry(p);
	const supports = stems.map(cylinder);
	let seed = 155;
	const rand = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	return [0, 30, 60, 90].map((degrees) => {
		const t = (degrees * Math.PI) / 180;
		let projection = 0;
		for (let j = 0; j < 12; j++) {
			const phi = (Math.PI * j) / 6;
			const d = [
				Math.sin(t) * Math.cos(phi),
				Math.cos(t),
				Math.sin(t) * Math.sin(phi),
			];
			for (const f of faces) {
				const dot = d.reduce((a, v, i) => a + v * f.n[i], 0);
				let clear = 0;
				for (let k = 0; k < 128; k++) {
					let x, y;
					do {
						x = 2 * rand() - 1;
						y = 2 * rand() - 1;
					} while (x * x + Math.abs(y) > 1);
					const start = add(
						add(add(f.c, f.u, x * f.a), f.v, y * f.b),
						f.n,
						(Math.sign(dot) * thickness) / 2,
					);
					if (
						!faces.some((g) => g !== f && hitsFin(start, d, g)) &&
						!supports.some((hit) => hit(start, d))
					)
						clear++;
				}
				projection +=
					(((Math.abs(dot) * clear) / 128) * 8 * f.a * f.b) / 3 / 12;
			}
		}
		return { degrees, projection };
	});
}
const compare = [
	{ form: 0, levels: 3, angle: 56 },
	{ form: 1, levels: 8, inclination: 2 },
	{ form: 2, levels: 8, inclination: 2 },
	{ form: 3, depth, shrink, size, metal },
	{ form: 1, levels: 4, inclination: 2 },
	{ form: 3, depth: 3, shrink: 63 },
	{ form: 1, levels: 8, inclination: 0 },
	{ form: 1, levels: 8, inclination: 15 },
	{ form: 1, levels: 8, inclination: 35 },
].map((x) => {
	const p = { ...params, ...x };
	const r = simulate(p, 8192);
	const { watts, mass, specific, residual } = r.network;
	return {
		x,
		leaves: r.clearCounts.length,
		watts,
		mass,
		specific,
		residual,
		visibility: r.visibility,
		projected: illumination(p),
	};
});
console.table(compare.map(({ x, projected, ...data }) => ({ ...x, ...data })));
writeFileSync("research/comparison.json", JSON.stringify(compare, null, 2));
