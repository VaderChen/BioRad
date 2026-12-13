// 平行直管、等厚鰭片，兩側供熱與仿生陣列使用相同熱阻與質量邊界。
const { structure } = require("./ribs.cjs");
const { settings, radiator, layout, evaluate } = require("./array.cjs");
const { verify } = require("./array-report.cjs");
const assert = require("node:assert/strict");
const base = require("./coatings.json")[2].design;
const bio = require("./array.json").searches[2].lightest;
const um = (x) => x / 1e6;
function candidates(foil) {
	const shortlist = [];
	for (const count of [24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104, 112])
		for (const bore of [110, 165]) {
			let best;
			for (const radius of [
				700, 800, 900, 1000, 1100, 1300, 1500, 1750, 2000, 2250, 2500, 3000,
			]) {
				if (2 * count * um(radius) > 0.2) continue;
				for (const wall of [
					5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 25, 30, 35, 40, 50, 60,
					80,
				]) {
					const design = {
						...base,
						h: um(foil),
						count,
						a: um(bore),
						R: um(radius),
						root: um(wall),
						tip: um(wall),
						power: 1,
					};
					const d = structure(design, 64);
					if (!d || d.usage > 0.95) continue;
					if (!best || d.mass < best.mass) best = { design, mass: d.mass };
					break;
				}
			}
			if (best) shortlist.push(best.design);
		}
	return shortlist;
}
function run(design, mesh, z) {
	const rad = radiator(-1, mesh, design);
	return evaluate(
		layout(rad, z.rows, z.cols, z.v, z.l, {
			...settings,
			area: bio.area,
			minVaporWall: z.minVaporWall,
		}),
	);
}
function report(foil) {
	const designs = candidates(foil);
	let tried = 0,
		pass = 0;
	const pool = [];
	for (const design of designs) {
		const rad = radiator(-1, 8, design);
		for (let rows = 1; rows <= 12; rows++)
			for (let cols = 1; cols <= 4; cols++) {
				if (
					4 * rows * cols > bio.n ||
					4 * rows * cols * rad.part.mass > settings.budget
				)
					continue;
				for (const v of [7, 10, 13, 16])
					for (const l of [0.65, 0.8, 0.9, 1.1])
						for (const minVaporWall of [8e-6, 16e-6, 30e-6, 50e-6]) {
							const z = layout(rad, rows, cols, v, l, {
								...settings,
								area: bio.area,
								minVaporWall,
							});
							tried++;
							if (z.total > settings.budget || z.usage > 1 || !z.fit) continue;
							const x = evaluate(z);
							if (!x) continue;
							pass++;
							pool.push({
								design,
								rows,
								cols,
								v,
								l,
								minVaporWall,
								score: Math.min(...x.results.map((r) => r.watts)),
								total: x.total,
							});
						}
			}
	}
	// 單一固定實體，以四情境最小絕對功率最大為優先，其次最輕。
	pool.sort((a, b) => b.score - a.score || a.total - b.total);
	const y = pool.find((t) => run(t.design, 64, t));
	assert(y, "沒有合格的鰭片設計 " + foil);
	const { design, minVaporWall } = y;
	const x = run(design, 64, y);
	verify(x);
	const { gain, index, results, ...shape } = x;
	return {
		foil,
		design,
		minVaporWall,
		tried,
		pass,
		...shape,
		results: results.map(({ id, watts, capUse, tev, headroom }, i) => {
			const candidate = bio.results[i];
			assert.equal(id, candidate.id);
			return {
				id,
				watts,
				capUse,
				tev,
				headroom,
				powerRatio: candidate.watts / watts,
				specificRatio: candidate.watts / bio.total / (watts / x.total),
			};
		}),
	};
}
function check(data) {
	for (const x of data.controls) {
		assert(x.design.h === um(x.foil) && x.design.root === x.design.tip);
		assert(
			x.design.coat === base.coat &&
				x.design.epsilon === base.epsilon &&
				x.design.alpha === base.alpha,
		);
		const z = run(x.design, 128, x);
		verify(z);
		assert(Math.abs(z.total - x.total) < 1e-10);
		for (const [i, y] of z.results.entries()) {
			const saved = x.results[i];
			assert(Math.abs(saved.watts / y.watts - 1) < 0.0001);
			assert(
				Math.abs(saved.powerRatio * saved.watts - bio.results[i].watts) < 1e-7,
			);
			assert(
				Math.abs(
					(saved.specificRatio * saved.watts) / x.total -
						bio.results[i].watts / bio.total,
				) < 1e-7,
			);
		}
	}
}
if (require.main === module) {
	if (process.argv.includes("--check")) {
		check(require("./foil.json"));
		console.log("等厚超薄鰭片複算通過");
	} else {
		const controls = [100, 127, 50, 25, 10, 5, 2].map(report);
		const data = {
			area: bio.area,
			root: settings.root,
			budget: settings.budget,
			controls,
		};
		check(data);
		console.log(JSON.stringify(data, null, 2));
	}
}
module.exports = { check, report };
