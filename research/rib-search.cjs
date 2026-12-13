const { structure, geometry, solve, cases } = require("./ribs.cjs");
const { pareto } = require("./frontier.cjs");
function assess(p, n = 8, panels = 32) {
	const d = structure(p, panels);
	if (!d || d.usage > 0.95) return;
	const g = geometry(p, d, n),
		results = [];
	for (const { env, baseline } of p.conditions ?? cases) {
		const z = solve(p, d, env, n, g);
		if (
			!(
				z.residual < 1e-7 &&
				z.flow.ratio <= 0.78 &&
				z.wall >= (p.fluid?.cold.T ?? 340) + 0.2 &&
				z.flow.gasRe < 1900 &&
				z.flow.liquidRe < 1900 &&
				z.watts >= baseline.watts
			)
		)
			return;
		results.push({
			id: env.id,
			gain: z.specific / baseline.specific,
			relative: z.watts / baseline.watts,
			...z,
		});
	}
	return {
		p,
		mass: d.mass,
		usage: d.usage,
		power: Math.min(...results.map((x) => x.relative)),
		gain: Math.min(...results.map((x) => x.gain)),
		results,
	};
}
function point(i) {
	const range = (b, l, h) => {
		let x = i,
			v = 0,
			w = 1;
		while (x) {
			w /= b;
			v += w * (x % b);
			x = Math.floor(x / b);
		}
		return l + v * (h - l);
	};
	return {
		count: Math.floor(range(2, 50, 131)),
		paths: Math.floor(range(3, 2, 5)),
		R: Math.round(range(5, 650, 1250)) * 1e-6,
		root: Math.round(range(7, 80, 170)) * 1e-7,
		tip: Math.round(range(11, 23, 60)) * 1e-7,
		a: Math.round(range(13, 80, 143)) * 1e-6,
		h: Math.round(range(17, 21, 72)) * 1e-7,
		wc: Math.round(range(19, 10, 21)) * 1e-6,
		power: Math.round(range(23, 6, 20)) * 0.1,
		split: true,
		contact: 250000,
		flowFraction: 0.6,
		coat: 0.008,
		epsilon: 0.793,
		alpha: 0.16,
		shoe: 25e-6,
		saddle: 0.55,
		htc: 20000,
	};
}
function search(total, generate = point) {
	const pool = [];
	for (let i = 1; i <= total; i++) {
		const x = assess(generate(i));
		if (x) pool.push(x);
	}
	const candidates = pareto(pool).concat(
		pool.sort((a, b) => b.gain - a.gain).slice(0, 40),
	);
	const refined = candidates.map((x) => assess(x.p, 64, 128)).filter(Boolean);
	const seeds = refined.sort((a, b) => b.gain - a.gain).slice(0, 24);
	const sizes = {
		count: 1,
		R: 4e-6,
		h: 0.1e-6,
		root: 0.1e-6,
		tip: 0.1e-6,
		wc: 0.5e-6,
		power: 0.05,
		a: 1e-6,
	};
	const cache = new Map();
	const polished = seeds
		.map((seed) => {
			let x = seed;
			for (const mult of [3, 1]) {
				for (let k = 0; k < 35; k++) {
					let next = x;
					for (const [name, step] of Object.entries(sizes)) {
						for (const sign of [-1, 1]) {
							const p = {
								...x.p,
								[name]: Number((x.p[name] + step * mult * sign).toPrecision(8)),
							};
							if (
								p.h < 2e-6 ||
								p.tip < 2e-6 ||
								p.power < 0.5 ||
								p.power > 3 ||
								p.wc < 10e-6
							)
								continue;
							const key = JSON.stringify(p);
							if (!cache.has(key)) cache.set(key, assess(p, 32, 96));
							const y = cache.get(key);
							if (y && y.gain > next.gain) next = y;
						}
					}
					if (next === x) break;
					x = next;
				}
			}
			return assess(x.p, 256, 512);
		})
		.filter(Boolean);
	const best = polished.sort((a, b) => b.gain - a.gain)[0];
	const least = polished
		.filter((x) => x.gain >= 100)
		.sort((a, b) => a.mass - b.mass)[0];
	const powerful = polished
		.filter((x) => x.gain >= 100)
		.sort((a, b) => b.power - a.power)[0];
	return {
		total,
		feasible: pool.length,
		neighbors: cache.size,
		best,
		least,
		powerful,
	};
}
if (require.main === module)
	console.log(JSON.stringify(search(180000), null, 2));
module.exports = { point, search, assess };
