// 共用根部、兩支主幹、每排左右對稱的平行葉脈。所有內部量採 SI。
const { validate } = require("./axial.cjs");
const { cases, structure } = require("./ribs.cjs");
const designs = require("./coatings.json");
const fluid = require("./fluid.cjs");
const table = require("./loop-fluid.json");
const { spec: s } = require("./elytron.json");
const ref = require("./gpu.json").rows.find((z) => z.c === 70);
const { PI: pi, max, min, sqrt } = Math;
const settings = {
	root: ref.source,
	budget: 1.668,
	panelGap: 0.05,
	rowGap: 0.05,
	pressure: 220000,
	pore: 1.25e-6,
	wickThickness: 0.0003,
	porosity: 0.65,
	area: 0.2,
	film: 20000,
	contact: 250000,
	plate: 0.00015,
	cover: 0.0001,
	ribFraction: 0.04,
	chamber: 0.001,
	hardware: 0.12,
	joint: 0.001,
	deployment: 0.002,
	harness: 0.001,
	stowSpan: 0.1,
	acceleration: 0.001 * 9.80665,
	shade: 0.04,
	subcool: 8,
	minor: 1.5,
	gravity: 0,
	reserve: 0.22,
};
function lookup(key, value) {
	let i = table.findIndex((x) => x[key] >= value);
	if (i < 0 || value < table[0][key]) throw RangeError("丙酮物性超界");
	const hi = table[i],
		lo = table[i - 1] ?? hi;
	const w = i ? (value - lo[key]) / (hi[key] - lo[key]) : 1;
	const z = {};
	for (const k in hi) z[k] = lo[k] + w * (hi[k] - lo[k]);
	return z;
}
const sat = (t) => lookup("T", t);
function radiator(index, mesh = 32, design = designs[index].design) {
	const part = structure(design, 1024);
	const cache = new Map();
	function point(c, i) {
		const key = c * 10 + i;
		if (!cache.has(key)) {
			const source = c + 273.15;
			const x = validate(
				{ ...design, directFeed: true, source, fluid: fluid(source) },
				cases[i].env,
				mesh,
				mesh * 1.5,
			);
			if (
				x.gasRe > 1900 ||
				x.liquidRe > 1900 ||
				x.wall < source - 13 ||
				x.energy > 1e-6 ||
				x.residual > 1e-7
			)
				throw Error("局部流動或能量超界");
			cache.set(key, x);
		}
		return cache.get(key);
	}
	function sample(t, i) {
		const c = t - 273.15,
			a = Math.floor(c),
			w = c - a;
		const left = point(a, i),
			right = w ? point(a + 1, i) : left;
		const z = {};
		for (const k of [
			"emitted",
			"absorbed",
			"drop",
			"gasDrop",
			"cap",
			"wickDrop",
		])
			z[k] = left[k] * (1 - w) + right[k] * w;
		return z;
	}
	return { sample, part, index, design };
}
// 依設計質量流量分級選徑。每段以入口全流量求壓降，末段也不折半。
function line(n, length, vapor, velocity, cfg) {
	const rho = vapor ? 2.55 : 730;
	// r ∝ n^(1/p)，p=2 保持設計流速，p=3 為 Murray 型分枝。
	const exponent = (vapor ? cfg.vaporExponent : cfg.liquidExponent) ?? 2;
	const scale = n ** (1 / exponent - 0.5);
	const r =
		Math.ceil(sqrt((n * 0.0012) / (pi * rho * velocity)) * scale * 1e4) / 1e4;
	const t = max(
		vapor ? (cfg.minVaporWall ?? 8e-6) : 8e-6,
		Math.ceil((1e6 * cfg.pressure * r) / ((0.7 * s.yieldStress) / s.safety)) /
			1e6,
	);
	const area = pi * r * r,
		outer = r + t;
	const metal = pi * (outer ** 2 - r ** 2) * s.density;
	const charge = area * (vapor ? 4 : (cfg.chargeDensity ?? 760));
	const stress = (cfg.pressure * (outer ** 2 + r ** 2)) / (outer ** 2 - r ** 2);
	const inertia = (pi * (outer ** 4 - r ** 4)) / 4;
	return {
		n,
		length,
		vapor,
		r,
		area,
		outer,
		metal,
		charge,
		stress,
		inertia,
		t,
	};
}
function pipeDrop(pipe, rate, prop, cfg) {
	const { vapor, area, n, r, length } = pipe;
	const rho = vapor ? prop.vapor : prop.liquid;
	const v = (n * rate) / (rho * area),
		mu = vapor ? 9e-6 : 0.00029;
	const re = (rho * v * 2 * r) / mu;
	// 光滑管層流與含 1 μm 粗糙度的 Haaland 近似，過渡區採較大者。
	const f = max(
		64 / re,
		1 /
			(-1.8 * Math.log10((1e-6 / (7.4 * r)) ** 1.11 + 6.9 / max(2300, re))) **
				2,
	);
	return {
		v,
		dp:
			(((f * length) / (2 * r) + (pipe.minor ?? cfg.minor)) * rho * v * v) / 2,
	};
}
function layout(rad, rows, cols, v, l, cfg = settings) {
	// 從梢端往根部排列。每個數代表該排單側的片數。
	const widths = Array.isArray(cols) ? cols : Array(rows).fill(cols);
	if (
		widths.length !== rows ||
		!widths.every((x) => Number.isInteger(x) && x > 0)
	)
		throw RangeError("排數或片數無效");
	const n = 4 * widths.reduce((a, b) => a + b, 0),
		per = rad.part.mass + cfg.deployment + cfg.joint + cfg.harness;
	const cuts = cfg.segments ?? 1;
	if (
		!Number.isInteger(cuts) ||
		cuts < 1 ||
		(cuts > 1 && rad.design.count % cuts !== 0)
	)
		throw RangeError("葉脈數須能整除分段數");
	const mass = {
		...(cfg.armKit ? { armKits: 4 * rows * cfg.armKit } : {}),
		panels: n * rad.part.mass,
		deploy: n * cfg.deployment,
		joints: (cfg.continuous ? 4 * rows : n) * cfg.joint,
		harness: n * cfg.harness,
		hardware: cfg.hardware,
		evaporator:
			cfg.area *
			((cfg.plate + cfg.cover + cfg.ribFraction * cfg.chamber) * s.density +
				cfg.chamber * 4 +
				cfg.wickThickness *
					(cfg.porosity * (cfg.chargeDensity ?? 760) +
						(1 - cfg.porosity) * s.density)),
		vaporMetal: 0,
		liquidMetal: 0,
		vaporCharge: 0,
		liquidCharge: 0,
	};
	// 受壓蓋板局部簡支條帶，肋距 2 mm。
	if (cfg.header) Object.assign(mass, cfg.header.mass);
	const coverStress =
		0.75 *
		cfg.pressure *
		((cfg.header?.pitch ?? 0.002) / min(cfg.plate, cfg.cover)) ** 2;
	let usage = max(
		cfg.header?.usage ?? 0,
		rad.part.usage,
		(coverStress * s.safety) / s.yieldStress,
	);
	if (cfg.assist) mass.pumps = 2 * cfg.assist.kg + cfg.assist.aux;
	function branch(units, mult, span, half, row) {
		const count = units.length;
		let downstream = 0;
		let carried = 0,
			moment = 0,
			deflection = 0;
		const pipes = [];
		for (let j = 1; j <= count; j++) {
			const length = half && j === count ? span / 2 : span;
			const { load, number, point = 0 } = units[j - 1];
			downstream += number;
			const a = line(
					downstream,
					length,
					true,
					half ? (cfg.trunkV ?? v) : v,
					half && cfg.trunkWall ? { ...cfg, minVaporWall: cfg.trunkWall } : cfg,
				),
				b = line(
					downstream,
					length,
					false,
					half
						? (cfg.trunkSpeeds?.[j - 1] ?? cfg.trunkL ?? l)
						: (cfg.rowSpeeds?.[row] ?? l),
					cfg,
				);
			if (!half && cuts > 1) {
				for (const [idx, p] of [a, b].entries()) {
					const prev = pipes.at(-1)?.[idx];
					// 每片保留完整接頭損失，縮徑附加損失取小管側動壓。
					p.minor = j % cuts === 0 ? cfg.minor : 0;
					if (prev)
						prev.minor += (cfg.stepLoss ?? 1) * (1 - prev.area / p.area);
				}
			}
			pipes.push([a, b]);
			for (const pipe of [a, b]) {
				const key = pipe.vapor ? "vapor" : "liquid";
				mass[key + "Metal"] += mult * length * pipe.metal;
				mass[key + "Charge"] += mult * length * pipe.charge;
				usage = max(usage, (pipe.stress * s.safety) / s.yieldStress);
			}
			const self = length * (a.metal + b.metal + a.charge + b.charge);
			const bending =
				moment + cfg.acceleration * length * (carried + load + self / 2);
			// 收納時假設離散托架。展開後以蒸氣管承受兩條管與下游質量。
			const stow =
				(s.acceleration *
					((self + load - point - (half ? 2 * (cfg.armKit ?? 0) : 0)) /
						length) *
					cfg.stowSpan ** 2) /
				8;
			const local =
				(s.acceleration *
					(point + (half ? 2 * (cfg.armKit ?? 0) : 0)) *
					cfg.stowSpan) /
				4;
			const stress = (max(stow + local, bending) * a.outer) / a.inertia;
			const buckling =
				(0.2 * s.E * a.t) / (a.outer * sqrt(3 * (1 - 0.33 ** 2)));
			const arm = (j - 1) * span + length / 2;
			deflection += (bending * length * arm) / (s.E * a.inertia);
			usage = max(
				usage,
				(stress * s.safety) / buckling,
				((stress + a.stress) * s.safety) / s.yieldStress,
			);
			carried += self + load;
			moment = bending;
		}
		return { pipes, carried, deflection };
	}
	const leaves = widths.map((w, row) =>
		branch(
			Array.from({ length: w * cuts }, (_, i) => {
				const point =
					cfg.armKit &&
					(cfg.continuous ? i + 1 === w * cuts : (i + 1) % cuts === 0)
						? cfg.joint
						: 0;
				return {
					load: (per - (cfg.armKit ? cfg.joint : 0)) / cuts + point,
					point,
					number: 1 / cuts,
				};
			}),
			4,
			(1 + cfg.panelGap) / cuts,
			false,
			row,
		),
	);
	if (cfg.spine && (rows !== 1 || cfg.header?.zones !== 1 || cfg.assist))
		throw RangeError("直供主脈限四臂單區被動迴路");
	const trunk = cfg.spine
		? { pipes: [], deflection: 0 }
		: branch(
				leaves.map((leaf, j) => ({
					load:
						2 * (leaf.carried + (cfg.armKit ?? 0)) +
						(cfg.assist?.row === j ? cfg.assist.kg : 0),
					number: 2 * widths[j],
				})),
				2,
				0.5 + cfg.rowGap,
				true,
			);
	const sag = trunk.deflection + max(...leaves.map((leaf) => leaf.deflection));
	usage = max(usage, sag / s.maxSag);
	const total = Object.values(mass).reduce((a, b) => a + b, 0);
	const paths = leaves.map((leaf, j) => [
		...trunk.pipes.slice(j),
		...leaf.pipes,
	]);
	const path = paths[0];
	const width = 2 * max(...widths) * (1 + cfg.panelGap),
		height = 2 * rows * (0.5 + cfg.rowGap);
	const fits = (pairs, space) =>
		pairs.every(([a, b]) => 2 * (a.outer + b.outer) < space);
	const fit =
		fits(trunk.pipes, cfg.panelGap) && leaves.every((x) => fits(x.pipes, 0.02));
	return {
		n,
		rows,
		cols,
		v,
		l,
		mass,
		total,
		usage,
		sag,
		fit,
		width,
		height,
		path,
		paths: Array.isArray(cols) ? paths : [path],
		rad,
		cfg,
	};
}
function solve(z, i) {
	const { n, rad, paths, cfg } = z;
	const hot = sat(cfg.root);
	const minK = cfg.minK ?? 327.15;
	const resistance =
		(1 / cfg.film + 1 / cfg.contact + cfg.plate / s.k) / cfg.area;
	const cap = (2 * hot.tension * 0.85) / cfg.pore;
	function state(w) {
		const tev = cfg.root - n * w * resistance;
		if (tev < minK) return;
		const evap = sat(tev);
		// 以根部潛熱估算流量上界，再檢驗實際焓差。
		const rate = w / hot.latent;
		// 共用蒸發器兩側出氣。預設 1 m 寬的淺腔，保守以全流量走半寬。
		const gas = sat(tev - 4);
		const zones = cfg.header?.zones ?? 1,
			gap = cfg.header?.gap ?? 0.00192;
		const rootLength = cfg.rootLength ?? 1;
		const u =
			(n * rate) /
			(2 *
				zones *
				gas.vapor *
				cfg.chamber *
				(1 - cfg.ribFraction) *
				rootLength);
		const diameter = (2 * cfg.chamber * gap) / (cfg.chamber + gap);
		const reynolds = (gas.vapor * u * diameter) / 9e-6;
		const collector =
			(((max(96 / reynolds, 0.05) * cfg.area) /
				(2 * zones * diameter * rootLength) +
				2) *
				gas.vapor *
				u *
				u) /
			2;
		const header = cfg.header?.loss(rate, gas, hot, cfg);
		const inlet = collector + (header?.vapor ?? 0),
			outlet = header?.liquid ?? 0;
		let vapor = inlet,
			liquid = outlet,
			speed = max(u, header?.speed ?? 0);
		// 各自取兩相最差路徑，短路徑假設以節流平衡。
		for (const path of paths) {
			let pv = inlet,
				pl = outlet;
			for (const [a, b] of path) {
				const va = pipeDrop(a, rate, gas, cfg),
					lb = pipeDrop(b, rate, hot, cfg);
				speed = max(speed, va.v);
				pv += va.dp;
				pl += lb.dp;
			}
			vapor = max(vapor, pv);
			liquid = max(liquid, pl);
		}
		if (speed > 35 || vapor > evap.pressure - sat(tev - 4).pressure) return;
		const tin = lookup("pressure", evap.pressure - vapor).T;
		if (tin < minK + cfg.subcool) return;
		const x = rad.sample(tin, i);
		const tc = lookup("pressure", evap.pressure - vapor - x.gasDrop).T;
		if (tc - cfg.subcool < minK) return;
		const cool = sat(tc - cfg.subcool),
			cond = sat(tc);
		const y = rad.sample(cool.T, i);
		const a = x.emitted * (1 - cfg.shade) - x.absorbed;
		const b = y.emitted * (1 - cfg.shade) - y.absorbed;
		const latent = evap.hf + evap.latent - cond.hf,
			sensible = cond.hf - cool.hf;
		if (a <= 0 || b <= 0 || latent < hot.latent) return;
		const mdot = 1 / (latent / a + sensible / b);
		const duty = mdot * (latent + sensible);
		const wick =
			(0.00029 * cfg.wickThickness * n * rate) /
			(hot.liquid * cfg.area * ((cfg.porosity * cfg.pore ** 2) / 16));
		const drop =
			wick +
			vapor +
			liquid +
			x.drop +
			x.gasDrop +
			(hot.liquid * (cfg.gravity + cfg.acceleration) * (z.height + z.width)) /
				2;
		const headroom = evap.pressure - drop - cool.pressure;
		return {
			duty,
			tev,
			tin,
			tc,
			returnK: cool.T,
			mdot,
			rate,
			subcoolFraction: (mdot * sensible) / b,
			latent,
			sensible,
			collector,
			...(header ? { header } : {}),
			vapor,
			liquid,
			wick,
			branch: x.drop + x.gasDrop,
			speed,
			cap,
			drop,
			capUse: drop / cap,
			headroom,
			wickUse: x.wickDrop / ((x.cap * 5e-6) / min(5e-6, rad.design.wc / 4)),
		};
	}
	let lo = 0,
		hi = cfg.panelCeiling ?? 600,
		last;
	for (let j = 0; j < 31; j++) {
		const w = (lo + hi) / 2,
			x = state(w);
		if (x && x.duty > w) {
			lo = w;
			last = x;
		} else hi = w;
	}
	if (last && cfg.assist) {
		const b = cfg.assist.balance(z, last, hot);
		last.boost = b;
		last.headroom = b.headroom;
		last.capUse = b.residual / last.cap;
	}
	if (
		!last ||
		Math.abs(last.duty - lo) > 1e-5 ||
		last.mdot > last.rate ||
		last.capUse > 1 - cfg.reserve ||
		last.headroom <= 0 ||
		last.boost?.invalid ||
		last.wickUse > 1 - cfg.reserve
	)
		return;
	const watts = n * last.duty;
	return {
		id: cases[i].env.id,
		...last,
		watts,
		ratio: watts / ref.results[i].baseline.watts,
	};
}
function evaluate(z) {
	if (z.total > z.cfg.budget || !z.fit || z.usage > 1) return;
	const results = [];
	for (let i = 0; i < 4; i++) {
		const x = solve(z, i);
		if (!x) return;
		results.push(x);
	}
	const { rad, path, paths, cfg, ...shape } = z;
	return {
		...shape,
		index: rad.index,
		results,
		gain: min(...results.map((x) => x.ratio)),
	};
}
module.exports = {
	settings,
	radiator,
	layout,
	solve,
	evaluate,
	line,
	pipeDrop,
	sat,
};
