// 仿平行葉脈的獨立動脈式熱管。SI 制，固定同一個熱源足跡。
const { spec: s, archive } = require("./elytron.json");
const cases = archive[0].comparison;
const [cold, , hot] = require("./acetone.json");
const { PI: pi, sqrt } = Math;
const H = s.railWidth / 2;
const pore = 5e-6,
	wick = 30e-6,
	voids = 0.7,
	perm = (voids * pore ** 2) / 16;
const muL = 0.00022,
	muV = 0.000009,
	cap = (2 * hot.tension * 0.85) / pore;
const area = (r) => pi * r * r;
const annulus = (r, t) => area(r + t) - area(r);
function design({ count, r, t, a, h, coat, paths, shoe, saddle = 0 }) {
	const pitch = s.width / count,
		outer = r + wick + t,
		b = pitch / 2 - outer;
	const L = s.span - outer,
		D = L + H;
	if (
		(r - a - t) * Math.sin(pi / Math.max(2, paths)) < a + t ||
		outer * 2 + shoe > 0.007 ||
		a + t > r / 2 ||
		b <= 0
	)
		return;
	// 回流管位於蒸氣腔內，靠壁貼合多孔層。外加半球端蓋。
	const liner = annulus(r, wick),
		vapor = area(r) - paths * area(a + t);
	const m = {
		foil: 2 * b * L * h * s.density,
		finish: 4 * b * L * coat,
		walls: (annulus(r + wick, t) + paths * annulus(a, t)) * D * s.density,
		caps: ((2 * pi) / 3) * (outer ** 3 - (r + wick) ** 3) * s.density,
		matrix: liner * (1 - voids) * D * s.density,
		charge:
			((paths * area(a) + liner * voids) * hot.liquid + vapor * hot.vapor) * D +
			((2 * pi) / 3) * (r + wick) ** 3 * hot.liquid,
		shoe:
			(pitch * shoe +
				(2 * saddle - saddle * Math.sqrt(1 - saddle ** 2) - Math.asin(saddle)) *
					outer ** 2) *
			H *
			s.density,
	};
	const sum = Object.values(m).reduce((u, v) => u + v),
		mass = 2 * count * sum;
	const inertia = (pi / 4) * (outer ** 4 - (r + wick) ** 4);
	// 將全管分布質量放到伸出段，端蓋與端部液體按末端集中質量。
	const point = m.caps + ((2 * pi) / 3) * (r + wick) ** 3 * hot.liquid;
	const w = ((sum - m.shoe - point) * s.acceleration) / L,
		F = point * s.acceleration;
	const sag = ((w * L ** 4) / 8 + (F * L ** 3) / 3) / (s.E * inertia);
	const bending = (((w * L * L) / 2 + F * L) * outer) / inertia;
	const hoop =
		(hot.pressure * (outer ** 2 + (outer - t) ** 2)) /
		(outer ** 2 - (outer - t) ** 2);
	const buckle = (0.2 * s.E * t) / outer / sqrt(3 * (1 - 0.33 ** 2));
	// 半跨薄片以簡支條帶估算，兩端支承，忽略面內張力
	const load = (h * s.density + 2 * coat) * s.acceleration;
	const sheetSag = (5 * load * (2 * b) ** 4) / (32 * s.E * h ** 3);
	const sheetStress = 0.75 * load * ((2 * b) / h) ** 2;
	const usage = Math.max(
		(sag + sheetSag) / s.maxSag,
		(s.safety * (bending + hoop)) / s.yieldStress,
		(s.safety * bending) / buckle,
		(s.safety * sheetStress) / s.yieldStress,
	);
	return {
		mass,
		masses: Object.fromEntries(
			Object.entries(m).map(([k, v]) => [k, v * 2 * count]),
		),
		usage,
		sag,
		sheetSag,
		hoop,
		bending,
		buckle,
		sheetStress,
		b,
		vapor,
		outer,
		L,
		D,
	};
}
function flow(Q, { a, r, t, paths }, { vapor, D, L }) {
	const mdot = Q / hot.latent,
		dh = (4 * vapor) / (2 * pi * (r + paths * (a + t)));
	function drop(area, d, rho, mu) {
		const u = mdot / (rho * area),
			Re = (d * rho * u) / mu;
		if (Re === 0) return { u, Re, dp: 0 };
		const f = Re < 2000 ? 64 / Re : Math.max(64 / Re, 0.3164 / Re ** 0.25);
		return { u, Re, dp: (((f * D) / d + 2) * rho * u * u) / 2 };
	}
	const gas = drop(vapor, dh, cold.vapor, muV),
		liquid = drop(paths * area(a), 2 * a, hot.liquid, muL);
	// 環向最遠半周，兩路並聯。蒸發段和冷凝段各取全流量。
	const porous =
		(muL * mdot * pi * r * (1 / H + 1 / L)) /
		(2 * hot.liquid * wick * perm * paths ** 2);
	return {
		gas,
		liquid,
		porous,
		cap,
		ratio: (gas.dp + liquid.dp + porous) / cap,
		dT: (gas.dp * hot.T * (1 / cold.vapor - 1 / hot.liquid)) / hot.latent,
	};
}
function solve(p, d, env, n = 16, htc = 20000) {
	const { h, count, r } = p,
		{ b, L } = d;
	const e = p.epsilon + ((env.epsilon ?? s.epsilon) - s.epsilon),
		alpha = p.alpha + ((env.alpha ?? s.alpha) - s.alpha);
	const influx = alpha * (env.solar + env.albedo) + e * env.ir;
	const loss = (T, f) => 2 * e * s.sigma * (T ** 4 - s.space ** 4) * f - influx;
	// 無限長平行圓管的直接逃逸率。分格積分以消除接點的平方根奇異性。
	const u = d.outer,
		c = u + b;
	const primitive = (x) =>
		sqrt(Math.max(0, x * x - u * u)) - u * Math.acos(Math.min(1, u / x));
	const cumulative = (x) => (primitive(c + x) - primitive(c - x)) / 2;
	const view = Array.from(
		{ length: n },
		(_, i) =>
			((cumulative((b * (i + 1)) / n) - cumulative((b * i) / n)) * n) / b,
	);
	const R =
		(p.saddle ? (pi * d.outer) / (12 * s.k * p.t * L) : 0) +
		1 / (htc * 2 * r * H) +
		1 / (htc * 2 * r * L);
	const dx = b / n,
		k = s.k * h;
	// 由絕熱端反推根溫，按半格處熱流積分，迭代閉合熱源溫度
	let lo = (influx / (2 * e * s.sigma) + s.space ** 4) ** 0.25,
		hi = s.source,
		result;
	for (let j = 0; j < 48; j++) {
		const tip = (lo + hi) / 2;
		let T = tip,
			q = 0;
		for (let i = 0; i < n; i++) {
			q += dx * 0.5 * loss(T, view[i]);
			T += (dx * q) / k;
			q += dx * 0.5 * loss(T, view[i]);
		}
		const Q = 2 * q * L,
			hydraulic = flow(Q, p, d);
		const residual = T + Q * R + hydraulic.dT - s.source;
		if (residual > 0) hi = tip;
		else lo = tip;
		const watts = 2 * count * Q;
		result = {
			watts,
			specific: watts / d.mass,
			tip,
			edge: T,
			residual,
			hydraulic,
			evaporator: s.source - Q / (htc * 2 * r * H),
			flux: Q / (2 * r * H),
		};
	}
	return result;
}
function scan({ coat, epsilon, alpha, shoe }) {
	let total = 0,
		structural = 0,
		accepted = 0,
		top = [];
	for (const count of [
		16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 100, 120, 144, 160, 180, 200,
	])
		for (const radius of [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3])
			for (const wall of [3, 5, 8, 10, 15, 20, 30, 50])
				for (const paths of [1, 2, 3, 4, 6, 8])
					for (const artery of [0.08, 0.12, 0.16, 0.2, 0.25, 0.3])
						for (const foil of [2, 3, 5, 8, 10, 15, 20, 30, 50]) {
							total++;
							const p = {
								count,
								paths,
								r: radius * 0.001,
								t: wall * 1e-6,
								a: artery * 0.001,
								h: foil * 1e-6,
								coat,
								epsilon,
								alpha,
								shoe,
							};
							const d = design(p);
							if (!d || d.usage > 1) continue;
							structural++;
							const x = solve(p, d, cases[0].env, 8);
							if (
								x.hydraulic.ratio > 0.8 ||
								x.edge < 340 ||
								x.hydraulic.gas.u > 50 ||
								Math.abs(x.residual) > 1e-6
							)
								continue;
							accepted++;
							if (top.length < 30 || x.specific > top.at(-1).score) {
								top.push({ p, d, score: x.specific });
								top.sort((a, b) => b.score - a.score);
								top.length = Math.min(30, top.length);
							}
						}
	if (!accepted) return { coat, total, structural, accepted };
	for (const z of top) z.score = solve(z.p, z.d, cases[0].env, 256).specific;
	const { p, d } = top
		.filter((z) => {
			const x = solve(z.p, z.d, cases[0].env, 512);
			return (
				x.hydraulic.ratio <= 0.8 && x.edge >= 340 && x.hydraulic.gas.u <= 50
			);
		})
		.sort((a, b) => b.score - a.score)[0];
	const results = cases.map(({ env, baseline }) => {
		const x = solve(p, d, env, 512);
		const coarse = solve(p, d, env, 256);
		return {
			id: env.id,
			...x,
			relativeChange: Math.abs(x.watts / coarse.watts - 1),
			gain: x.specific / baseline.specific,
			powerFraction: x.watts / baseline.watts,
		};
	});
	return {
		coat,
		total,
		structural,
		accepted,
		p,
		d,
		results,
		sensitivity: [5000, 10000, 20000, 40000].map((htc) => ({
			htc,
			...solve(p, d, cases[0].env, 256, htc),
		})),
	};
}

// 針對有紫外反射層的候選縮小搜索間距，以四種環境中最低的增益排序。
function refine() {
	let total = 0,
		accepted = 0,
		best = 0,
		winner;
	for (const count of [48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96])
		for (const radius of [0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2])
			for (const wall of [9, 10, 11, 12, 13, 14, 15])
				for (const paths of [2, 3, 4])
					for (const artery of [0.09, 0.1, 0.11, 0.12, 0.13, 0.14, 0.15])
						for (const foil of [3, 3.5, 4, 4.5, 5, 5.5, 6, 7]) {
							total++;
							const p = {
								count,
								r: radius * 0.001,
								t: wall * 1e-6,
								paths,
								a: artery * 0.001,
								h: foil * 1e-6,
								coat: 0.008,
								epsilon: 0.793,
								alpha: 0.16,
								shoe: 25e-6,
								saddle: 0.55,
							};
							const d = design(p);
							if (!d || d.usage > 0.95) continue;
							const x = solve(p, d, cases[0].env, 12);
							if (
								x.hydraulic.ratio > 0.78 ||
								x.edge < 340.2 ||
								x.hydraulic.gas.u > 50 ||
								Math.abs(x.residual) > 1e-6
							)
								continue;
							accepted++;
							if (x.specific / cases[0].baseline.specific < best * 0.995)
								continue;
							const rough = solve(p, d, cases[3].env, 12);
							if (rough.specific / cases[3].baseline.specific < best * 0.995)
								continue;
							const results = cases.map(({ env, baseline }) => {
								const out = solve(p, d, env, 256);
								return {
									id: env.id,
									...out,
									gain: out.specific / baseline.specific,
									powerFraction: out.watts / baseline.watts,
								};
							});
							const score = Math.min(...results.map((z) => z.gain));
							if (score > best) {
								best = score;
								winner = { p, d, results };
							}
						}
	return { total, accepted, ...winner };
}
if (require.main === module)
	console.log(
		JSON.stringify(
			[
				scan({
					coat: s.coatKgM2,
					epsilon: s.epsilon,
					alpha: s.alpha,
					shoe: 0.0001,
				}),
				refine(),
			],
			null,
			2,
		),
	);
module.exports = { solve, design, flow, scan, refine };
