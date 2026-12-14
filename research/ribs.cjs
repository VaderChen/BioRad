// 仿葉脈變壁厚熱管。每個週期單元含一根圓管和兩個半跨。SI。
const { spec: s, archive } = require("./elytron.json");
const cases = archive[0].comparison;
const [cold, , hot] = require("./acetone.json");
const { PI: pi, sqrt, max, min } = Math;
const H = s.railWidth / 2;
const disk = (r) => pi * r * r;
const ring = (r, t) => disk(r) - disk(r - t);
function structure(p, n = 24) {
	const { phi = 0.7, ta = 5e-6 } = p;
	const { count, R, h, a, paths, root, tip, wc, coat, shoe, saddle } = p;
	const pitch = s.width / count,
		b = pitch / 2 - R,
		L = s.span - R,
		dx = L / n;
	const r = R - root - 30e-6,
		outer = a + ta;
	if (
		r <= 0 ||
		b <= 0 ||
		root < tip ||
		tip <= 0 ||
		2 * R + shoe > 0.007 ||
		outer * 2 > r ||
		!Number.isInteger(paths) ||
		paths < 1 ||
		(paths > 1 && (r - outer) * Math.sin(pi / paths) < outer) ||
		phi <= 0 ||
		phi >= 1 ||
		ta <= 0 ||
		!(wc >= 4e-6)
	)
		return;
	const m = {
		foil: 0,
		finish: 0,
		walls: 0,
		arteries: 0,
		matrix: 0,
		charge: 0,
		shoe: 0,
		caps: 0,
	};
	const total = () => Object.values(m).reduce((a, b) => a + b);
	const endL = R - tip;
	m.caps = ((2 * pi) / 3) * (R ** 3 - endL ** 3) * s.density;
	m.charge = ((2 * pi) / 3) * endL ** 3 * hot.liquid;
	const distributed = (t, w, dl, fin) => {
		const v = R - t - w,
			wick = ring(R - t, w),
			gas = disk(v) - paths * disk(outer);
		const dm = {
			walls: ring(R, t) * s.density,
			arteries: paths * ring(outer, ta) * s.density,
			matrix: wick * (1 - phi) * s.density,
			charge: (paths * disk(a) + phi * wick) * hot.liquid + gas * hot.vapor,
			foil: fin ? 2 * b * h * s.density : 0,
			finish: fin ? (4 * b + 2 * pi * R) * coat : 0,
		};
		let sum = 0;
		for (const k in dm) {
			m[k] += dl * dm[k];
			sum += dm[k];
		}
		return sum * dl;
	};
	let shear = total() * s.acceleration,
		moment = shear * R,
		sag = 0,
		stress = 0,
		buckling = 0,
		inv = 0,
		rootBending = 0;
	const gauge = (x) => tip + (root - tip) * x ** p.power;
	// 從自由端往根部累積剪力及彎矩，曲率以虛功積分。
	for (let j = 0; j < n; j++) {
		const x = (j + 0.5) / n,
			t = gauge(x);
		const F = distributed(t, wc, dx, true) * s.acceleration;
		const mid = moment + dx * (shear / 2 + F / 8);
		const J = (pi / 4) * (R ** 4 - (R - t) ** 4);
		sag += (mid * (x * L + R) * dx) / (s.E * J);
		inv += 1 / (n * t);
		moment += dx * (shear + F / 2);
		shear += F;
		// 用每格較薄端承擔較厚端彎矩，對使用率取保守包絡
		const low = gauge(j / n),
			inner = R - low;
		const B = (moment * R) / ((pi / 4) * (R ** 4 - inner ** 4));
		const P = (hot.pressure * (R ** 2 + inner ** 2)) / (R ** 2 - inner ** 2);
		const crit = (0.2 * s.E * low) / (R * sqrt(3 * (1 - 0.33 ** 2)));
		stress = max(stress, (s.safety * (B + P)) / s.yieldStress);
		buckling = max(buckling, (s.safety * B) / crit);
		rootBending = (moment * R) / ((pi / 4) * (R ** 4 - (R - root) ** 4));
	}
	distributed(root, 30e-6, H, false);
	const pad = p.split ? 2 * R : pitch;
	const contact = 2 * saddle * R;
	const peel = shear / (contact * H) + (6 * moment) / (contact * H ** 2);
	m.shoe =
		(pad * shoe +
			(2 * saddle - saddle * sqrt(1 - saddle ** 2) - Math.asin(saddle)) *
				R ** 2) *
		H *
		s.density;
	const load = (h * s.density + 2 * coat) * s.acceleration;
	const sheetSag = (5 * load * (2 * b) ** 4) / (32 * s.E * h ** 3);
	const sheetStress = 0.75 * load * ((2 * b) / h) ** 2;
	const usage = max(
		(s.safety * peel) / s.yieldStress,
		stress,
		buckling,
		(sag + sheetSag) / s.maxSag,
		(s.safety * sheetStress) / s.yieldStress,
	);
	return {
		mass: total() * 2 * count,
		masses: Object.fromEntries(
			Object.entries(m).map(([k, v]) => [k, v * 2 * count]),
		),
		b,
		r,
		L,
		pitch,
		usage,
		stress,
		peel,
		buckling,
		sag,
		sheetSag,
		sheetStress,
		rootBending,
		inv,
	};
}
function flow(q, p, d) {
	const { hot: high = hot, cold: low = cold, muL = 0.00022 } = p.fluid ?? {};
	const { phi = 0.7, ta = 5e-6 } = p;
	const { r, L } = d,
		{ a, paths, wc, R, tip } = p;
	const mdot = q / high.latent;
	const liquidSpeed = mdot / (high.liquid * paths * disk(a));
	const Ag = disk(r) - paths * disk(a + ta),
		dh = (2 * Ag) / (pi * (r + paths * (a + ta)));
	const gasSpeed = mdot / (low.vapor * Ag);
	const drop = (rho, mu, v, D) =>
		(32 * mu * v * (H + L * (p.flowFraction ?? 1))) / D ** 2 + rho * v * v;
	const liquid = drop(high.liquid, muL, liquidSpeed, 2 * a);
	const gas = drop(low.vapor, 9e-6, gasSpeed, dh);
	const radial = (w, length, radius, pore) =>
		(muL * mdot * pi * radius) /
		(2 * high.liquid * w * ((phi * pore ** 2) / 16) * length * paths ** 2);
	const evaporator = radial(30e-6, H, r, 5e-6);
	const condenser = radial(wc, L, R - tip - wc, min(5e-6, wc / 4));
	const cap = (2 * high.tension * 0.85) / 5e-6;
	return {
		liquid,
		gas,
		evaporator,
		condenser,
		cap,
		ratio: (gas + liquid + evaporator + condenser) / cap,
		gasRe: (low.vapor * gasSpeed * dh) / 9e-6,
		liquidRe: (high.liquid * liquidSpeed * 2 * a) / muL,
		gasSpeed,
		dT: (gas * high.T * (1 / low.vapor - 1 / high.liquid)) / high.latent,
	};
}
function geometry(p, d, n) {
	const { R } = p,
		{ b, pitch } = d,
		dx = b / n;
	const primitive = (x) =>
		sqrt(max(0, x * x - R * R)) - R * Math.acos(min(1, R / x));
	const area = (x) => (primitive(R + x) - primitive(pitch - R - x)) / 2;
	const F = Array.from(
		{ length: n },
		(_, i) => (area((i + 1) * dx) - area(i * dx)) / dx,
	);
	const opening = F.reduce((u, v) => u + v, 0) * 2 * dx;
	const space = (pitch - opening) / (pi * R),
		foil = (2 * b - opening) / (pi * R),
		tube = 1 - space - foil;
	if (min(space, foil, tube) < -1e-10) throw Error("可視率不閉合");
	const bounce = (2 * dx * F.reduce((a, f) => a + (1 - f) ** 2, 0)) / (pi * R);
	return { F, space, foil, tube, dx, bounce };
}
// 正向投影照射，首次吸收後的反射採漫射。短波與長波分開求和。
function illumination(absorb, flux, p, d, g) {
	const reflect = 1 - absorb;
	const jt =
		(reflect * flux * (2 / pi + reflect * g.foil)) /
		(1 - reflect * g.tube - reflect ** 2 * g.bounce);
	const onTube =
		absorb *
		((2 * flux) / pi + g.tube * jt + reflect * (g.foil * flux + g.bounce * jt));
	const base = absorb * flux,
		extra = absorb * jt;
	return {
		base,
		extra,
		power: pi * p.R * onTube + 2 * d.b * base + pi * p.R * g.foil * extra,
	};
}
function solve(p, d, env, n = 32, g = geometry(p, d, n)) {
	const { R, h, count, htc } = p,
		{ L, r, pitch, inv } = d,
		{ F, dx, space, tube } = g;
	const e = p.epsilon + (env.epsilon ?? s.epsilon) - s.epsilon;
	const alpha = p.alpha + (env.alpha ?? s.alpha) - s.alpha;
	const sun = illumination(alpha, env.solar + env.albedo, p, d, g),
		earth = illumination(e, env.ir, p, d, g);
	const input = sun.base + earth.base,
		extra = sun.extra + earth.extra;
	const k = (s.k * h) / dx,
		rate = 2 / (pi * R);
	const black = (T) => s.sigma * (T ** 4 - s.space ** 4);
	const T = new Float64Array(n).fill(330),
		u = new Float64Array(n),
		v = new Float64Array(n);
	const padResistance =
		(p.shoe / s.k + 1 / (p.contact ?? Infinity)) / (2 * p.saddle * R * H);
	const common = (1 / H + 1 / L) / (2 * r * htc) + padResistance;
	const wrap = (pi * R * inv) / (12 * s.k * L);
	let q = 2,
		film = 1,
		edge = 345,
		wall = 346,
		jt = e * black(wall),
		residual = Infinity,
		net = 0,
		j = 0;
	// 內部交換在週期總能量式中相消，外來通量依投影寬度分配。
	for (; j < 60; j++) {
		const f = flow(q, p, d);
		wall = (p.source ?? s.source) - common * q - f.dT;
		edge = wall - wrap * film;
		let sum = 0;
		for (let i = 0; i < n; i++) sum += dx * (1 - F[i]) * e * black(T[i]);
		const old = jt;
		jt =
			(e * black(wall) + (1 - e) * rate * sum) /
			(1 - (1 - e) * tube - (1 - e) ** 2 * g.bounce);
		for (let i = 0; i < n; i++) {
			const a = i ? k : 0,
				c = i === n - 1 ? 0 : k,
				z = i ? 0 : 2 * k;
			const loss =
				2 * e * (black(T[i]) - (1 - F[i]) * jt) - input - extra * (1 - F[i]);
			const deriv = 8 * e * s.sigma * T[i] ** 3;
			const diag = a + c + z + dx * deriv - (i ? a * u[i - 1] : 0);
			u[i] = c / diag;
			v[i] =
				((deriv * T[i] - loss) * dx + z * edge + (i ? a * v[i - 1] : 0)) / diag;
		}
		let out = pi * R * space * jt,
			fin = 0;
		for (let i = n - 1; i >= 0; i--) {
			T[i] = v[i] + (i < n - 1 ? u[i] * T[i + 1] : 0);
			const inc = (1 - F[i]) * jt;
			fin += dx * (2 * e * (black(T[i]) - inc) - input - extra * (1 - F[i]));
			out += 2 * dx * F[i] * (e * black(T[i]) + (1 - e) * inc);
		}
		net = L * (2 * out - sun.power - earth.power);
		const conducted = 4 * L * k * (edge - T[0]);
		residual = max(
			Math.abs(net - q),
			Math.abs(2 * L * fin - film),
			Math.abs(conducted - 2 * L * fin),
			Math.abs(old - jt) * pitch * L,
		);
		if (residual < 1e-8) break;
		q = 0.25 * q + 0.75 * net;
		film = 0.25 * film + 0.75 * 2 * L * fin;
	}
	const watts = 2 * count * net;
	return {
		watts,
		absorbed: 2 * count * L * (sun.power + earth.power),
		specific: watts / d.mass,
		wall,
		edge,
		tip: T[n - 1],
		foilWatts: 2 * count * film,
		flow: flow(net, p, d),
		residual,
		j,
	};
}
module.exports = { structure, flow, geometry, solve, cases, illumination };
