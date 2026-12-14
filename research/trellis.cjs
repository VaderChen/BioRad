// 仿葉脈陣列的收納支承與展開自承模型。SI。
const { structure } = require("./ribs.cjs");
const { spec: s } = require("./elytron.json");
const { radiator } = require("./array.cjs");
const { run, ref, ratio } = require("./zones.cjs");
const { inputs } = require("./zones.json");
const { sample, shapes, proposal } = require("./leaf-array.cjs");
const { PI: pi, max, sqrt } = Math;
const rack = {
	radius: 0.003,
	wall: 35e-6,
	length: 1,
	pitch: 0.05,
	span: 0.08,
	rails: 12,
	strap: 0.008,
	gauge: 2e-6,
	fasteners: 0.015,
	cord: 0.0001,
	post: 0.0065,
	skin: 0.0001,
	layer: 0.004,
	preload: 0.28,
	limit: 0.41,
};
const ring = (R, t) => pi * (R ** 2 - (R - t) ** 2);
const inertia = (R, t) => (pi * (R ** 4 - (R - t) ** 4)) / 4;
function frame(n, x = rack) {
	const {
		radius: r,
		wall: t,
		length,
		pitch,
		rails,
		fasteners,
		strap,
		gauge,
		post,
		skin,
		layer,
		cord,
		preload,
	} = x;
	const height = n * layer;
	const cross = ring(r, t) * s.density * length * rails;
	const ends = ring(post, skin) * s.density * height * rails;
	const hangers =
		((pi * cord ** 2 * height * (length / pitch - 1) * rails) / 2) * s.density;
	const metal = cross + ends + hangers;
	const strip = (strap * gauge * s.density * length * rails) / 2;
	const load = (ref.total * s.acceleration) / ((length * rails) / 2);
	const J = inertia(r, t);
	const stress = (load * pitch ** 2 * r) / (8 * J) + (n * x.limit) / ring(r, t);
	const deflection = (5 * load * pitch ** 4) / (384 * s.E * J);
	const endJ = inertia(post, skin);
	const thrust = n * x.limit;
	const endStress = (thrust * height * post) / (8 * endJ);
	const bow = (5 * thrust * height ** 3) / (384 * s.E * endJ);
	const wireStress = (load * pitch) / (pi * cord ** 2);
	const extension = (wireStress * height) / s.E;
	const usage = max(
		(stress * s.safety) / s.yieldStress,
		(stress * s.safety * sqrt(3 * (1 - 0.33 ** 2)) * r) / (0.2 * s.E * t),
		(thrust * s.safety * pitch ** 2) / (pi * pi * s.E * J),
		(wireStress * s.safety) / s.yieldStress,
		(endStress * s.safety) / s.yieldStress,
		(endStress * s.safety * sqrt(3 * (1 - 0.33 ** 2)) * post) /
			(0.2 * s.E * skin),
		bow / 0.001,
		deflection / 0.0005,
	);
	return {
		metal,
		cross,
		ends,
		hangers,
		strip,
		fasteners,
		usage,
		deflection,
		bow,
		extension,
		wireStress,
		endStress,
	};
}
const support = frame(72);
function part(p, supportFrame = support, layer = rack.layer) {
	const d = structure(p, 1024);
	if (!d) throw RangeError("無效葉脈截面");
	const { count, R, root, tip, a, ta } = p;
	const { span } = rack;
	const { masses: m } = d;
	// 全部充填分量統一提高至涵蓋液、汽密度上界。
	const fill = (m.charge * 770) / require("./acetone.json").at(-1).liquid;
	const mass = d.mass - m.charge + fill + support.strip;
	// 單管保守把根部與連接件重量分配到跨內，另計集中隔片與末端。
	const cap =
		(m.caps + ((2 * count * 2 * pi) / 3) * (R - tip) ** 3 * 770) / (2 * count);
	const q =
		s.acceleration * (mass / (2 * count * d.L) + ring(R, root) * s.density);
	const force = s.acceleration * (cap + support.strip / (2 * count));
	const moment = (q * span ** 2) / 4 + (force * span) / 2;
	const J = inertia(R, tip);
	const B = (moment * R) / J;
	const gauge = (r, t) =>
		(220000 * (r * r + (r - t) ** 2)) / (r * r - (r - t) ** 2);
	const pressure = gauge(R, tip);
	const buckling = (0.2 * s.E * tip) / (R * sqrt(3 * (1 - 0.33 ** 2)));
	const sag =
		((5 * q * span ** 4) / 384 + (force * span ** 3) / 48) / (s.E * J);
	const deployedB = (((q * d.L ** 2) / 2 + force * d.L) * R) / (6000 * J);
	const deployedSag =
		((q * d.L ** 4) / 8 + (force * d.L ** 3) / 3) / (6000 * s.E * J);
	const contact = q * span * 1.25 + force;
	const strapSag = (contact * count * rack.pitch ** 2) / (8 * rack.preload);
	const local = (2 * contact * R) / (rack.strap * tip ** 2);
	const shift = strapSag + supportFrame.extension + supportFrame.deflection;
	const imposed = (6 * s.E * R * shift) / span ** 2;
	const tension =
		rack.preload +
		(8 / 3) * s.E * rack.strap * rack.gauge * (strapSag / rack.pitch) ** 2;
	const usage = max(
		tension / rack.limit,
		((B + imposed + local + pressure) * s.safety) / s.yieldStress,
		((B + imposed) * s.safety) / buckling,
		(d.sheetSag + sag + shift + 2 * R) / layer,
		(rack.limit * s.safety) / (rack.strap * rack.gauge * s.yieldStress),
		((max(B, deployedB) + pressure) * s.safety) / s.yieldStress,
		(max(B, deployedB) * s.safety) / buckling,
		(sag + d.sheetSag) / s.maxSag,
		(deployedSag + d.sheetSag / 6000) / s.maxSag,
		(d.sheetStress * s.safety) / s.yieldStress,
		(d.peel * s.safety) / s.yieldStress,
		(gauge(a + ta, ta) * s.safety) / s.yieldStress,
	);
	return {
		mass,
		usage,
		tension,
		contact,
		local,
		strapSag,
		shift,
		imposed,
		masses: { ...m, charge: fill, strip: support.strip },
		sag,
		deployedSag,
		B,
		pressure,
		buckling,
		deployedB,
		sheetSag: d.sheetSag,
	};
}
function panel(p, mesh) {
	const r = radiator(2, mesh, p);
	r.part = part(p);
	return r;
}
function solve(t, mesh = 64, extra = {}, r = panel(t.design, mesh)) {
	const rackMass = frame(
		4 * t.widths.reduce((a, b) => a + b),
		extra.rack ?? rack,
	);
	if (extra.rack) {
		if (
			Object.keys(rack).some(
				(key) =>
					!["radius", "wall", "post", "skin"].includes(key) &&
					extra.rack[key] !== rack[key],
			)
		)
			throw RangeError("僅能調整共用框架尺寸");
		if (
			r.part.shift <
			r.part.strapSag + rackMass.extension + rackMass.deflection
		)
			r = { ...r, part: part(r.design, rackMass) };
	}
	if (rackMass.usage > 1 || r.part.usage > 1) return;
	const z = run(
		t,
		mesh,
		{
			shade: 0.045,
			...extra,
			hardware: 0.12 + rackMass.metal + rackMass.fasteners + (extra.add ?? 0),
		},
		r,
	);
	if (!z) return;
	return {
		t,
		rackMass,
		fit: z.fit,
		width: z.width,
		height: z.height,
		total: z.total,
		n: z.n,
		usage: z.usage,
		mass: z.mass,
		part: r.part,
		gain: ratio(z, ref.watts),
		results: z.results,
	};
}
function designs(uniform = false) {
	const list = [];
	for (const count of [100, 120, 140, 160, 180])
		for (const R of [375, 400, 425, 450, 475, 500])
			for (const h of uniform ? [2] : [1.25, 1.5, 1.75, 2, 2.25])
				for (const a of [80, 85, 90, 95]) {
					const p = {
						...inputs.z2.design,
						count,
						R: R * 1e-6,
						h: h * 1e-6,
						a: a * 1e-6,
						ta: 2e-6,
					};
					for (let k = 4; k <= 20; k++) {
						const tip = k * 0.25e-6,
							d = { ...p, tip, root: uniform ? tip : tip * 1.15 };
						const b = part(d);
						if (b.usage > 0.95) continue;
						list.push(d);
						break;
					}
				}
	return list;
}
function search(steps, uniform = false) {
	const ps = designs(uniform);
	const pool = ps.map((d) => panel(d, 8)).filter((r) => r.part.mass < 0.0148);
	const sets = [13, 14, 15].map((n) => shapes(n).filter((x) => x.at(-1) <= 3));
	const best = {},
		bins = {};
	let tried = 0;
	for (let i = 1; i <= steps; i++) {
		const pick = (b, list) => list[Math.floor(sample(i, b) * list.length)];
		const r = pick(7, pool);
		const t = {
			...proposal((b, list) => pick(b === 7 ? 53 : b, list), r, pick(2, sets)),
			zones: pick(31, [1, 2, 3]),
			pitch: pick(37, [0.0006, 0.0008, 0.001]),
			hv: pick(41, [10, 14, 18, 22]),
			hl: pick(43, [0.6, 0.8, 1, 1.2]),
			wickThickness: 0.00015,
			pore: pick(47, [0.7e-6, 0.8e-6, 0.85e-6]),
		};
		const z = solve(t, 8, {}, r);
		if (!z || z.results[0].headroom < 3100 || z.results[0].capUse > 0.778)
			continue;
		tried++;
		bins[z.n] = (bins[z.n] ?? 0) + 1;
		const save = (key, value) => {
			if (!best[key] || value > best[key].value) best[key] = { value, t };
		};
		save("peak", z.gain);
		save("specific", z.gain / z.total);
		if (z.gain > 5.2362) save("light", -z.total);
		if (t.pore >= 0.85e-6) save("original", z.gain);
		if (
			z.gain > (best.margin?.value ?? 0) &&
			solve(t, 8, { minor: 3, add: 0.05 }, r)
		)
			save("margin", z.gain);
	}
	return { steps, count: ps.length, pool: pool.length, tried, bins, best };
}
module.exports = { part, frame, panel, solve, search, designs, rack };
if (require.main === module)
	console.log(
		JSON.stringify(
			search(+process.argv[2], process.argv.includes("--uniform")),
		),
	);
