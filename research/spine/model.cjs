const { scenarios, skin } = require("../selective.cjs"),
	{ layout } = require("../colony.cjs"),
	{ clearance } = require("../furl.cjs"),
	{ screen, corners, allowance } = require("../artery.cjs"),
	{ ref } = require("../zones.cjs"),
	{ spec } = require("../elytron.json"),
	{ radiator, evaluate } = require("../array.cjs"),
	{ make } = require("../leaf-array.cjs"),
	{ verify } = require("../array-report.cjs");
const k0 = spec.k;
const cache = new Map();
function base(p, m, x, foil) {
	const key = JSON.stringify([p, spec.k, m, x, foil]);
	if (cache.has(key)) return cache.get(key);
	const c = require("../leaf.json").refs.find((v) => v.foil === foil),
		b = {
			...c.t,
			pore: 1.1e-6,
			design: {
				...skin({ design: c.t.design, coverage: 1 }, p, 8).design,
				ta: foil === 100 ? c.t.design.ta : 4e-6,
			},
		};
	const v = evaluate(
		make(radiator(2, m, b.design), b, {
			...x,
			film: p.film,
			panelCeiling: 800,
			budget: ref.total,
		}),
	);
	if (!v || v.results.some((y) => y.drop > allowance(b.design)))
		throw Error("對照超界 " + key);
	verify(v);
	const w = v.results.map((y) => y.watts);
	cache.set(key, w);
	return w;
}
function run(
	t,
	name,
	m,
	{ k = 1, film = 1, minor = 0, h = 1, a = 1, wc = 1, shade = 0, add = 0 } = {},
	ids = [0, 1, 2, 3, 4, 5, 6, 7],
	foils = [100],
	inspect,
) {
	const b = {
		...t,
		design: {
			...t.design,
			h: t.design.h * h,
			a: t.design.a * a,
			wc: t.design.wc * wc,
		},
	};
	const p = { ...scenarios[name], film: scenarios[name].film * film };
	const env = ids.map((i) => ({
		...corners[i],
		minor: corners[i].minor + minor,
	}));
	const input = env.map((x) => ({ ...x, shade: x.shade + shade, add }));
	const save = spec.k;
	spec.k = k0 * k;
	try {
		const r = skin(b, p, m),
			u = layout(b, r);
		if (
			u.usage > 1 ||
			u.total * b.copies > ref.total ||
			clearance(b, u.rad) < 0.0002 ||
			u.cfg.header.usage > 0.99
		)
			return;
		const z = screen(b, p, m, r, input);
		if (!z) return;
		const ratios = {},
			grid = z.designs.map((d, j) => ({
				index: ids[j],
				watts: d.watts,
				controls: Object.fromEntries(
					foils.map((f) => [f, base(p, m, env[j], f)]),
				),
			}));
		for (const f of foils)
			ratios[f] = Math.min(
				...grid.flatMap((o) => o.watts.map((w, i) => w / o.controls[f][i])),
			);
		if (inspect) inspect(z, b, p, input, r, u);
		const { total, usage, cap, pressure, returnK, headroom } = z;
		return {
			total,
			usage,
			cap,
			pressure,
			returnK,
			headroom,
			clearance: clearance(b, u.rad),
			allowance: allowance(b.design),
			ratios,
			grid,
		};
	} finally {
		spec.k = save;
	}
}
module.exports = { run, base };
