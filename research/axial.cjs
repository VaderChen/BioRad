// 分段複算。與初篩共用材料、結構及視因子，改用射擊法與顯式逐次反射。
const { structure, geometry, flow, cases } = require("./ribs.cjs");
const [cold, , hot] = require("./acetone.json");
const { spec: s } = require("./elytron.json");
const H = s.railWidth / 2;
const { PI: pi, abs, max, min } = Math;
function validate(p, env, m = 32, n = 48) {
	const { hot: high = hot, cold: low = cold } = p.fluid ?? {};
	const d = structure(p, m * 8),
		{ L, b, r } = d,
		{ R, h, htc, count } = p;
	const g = geometry(p, d, n),
		{ dx, F, tube, space } = g;
	const e = p.epsilon + (env.epsilon ?? s.epsilon) - s.epsilon;
	const alpha = p.alpha + (env.alpha ?? s.alpha) - s.alpha;
	const B = (T) => s.sigma * (T ** 4 - s.space ** 4);
	const shape = F.map((x) => 1 - x);
	const weights = shape.map((x) => (2 * dx * x) / (pi * R));
	// 光學短波與紅外照射使用兩個獨立反射級數。
	function scatter(a, I) {
		let incident = (2 * I) / pi;
		let outgoing = 0,
			escaping = 0;
		for (let k = 0; k < 30; k++) {
			let received = 0;
			escaping = pi * R * space * outgoing;
			for (let i = 0; i < n; i++) {
				const j = (1 - a) * (I + shape[i] * outgoing);
				received += weights[i] * j;
				escaping += 2 * dx * F[i] * j;
			}
			incident = (2 * I) / pi + tube * outgoing + received;
			outgoing = (1 - a) * incident;
		}
		const direct = shape.map((x) => a * (I + x * outgoing));
		const absorbed =
			pi * R * a * incident + 2 * dx * direct.reduce((a, b) => a + b, 0);
		if (abs(absorbed + escaping - d.pitch * I) > 1e-8)
			throw Error("外來照射未閉合");
		return { direct, absorbed, wall: a * incident };
	}
	const sun = scatter(alpha, env.solar + env.albedo),
		earth = scatter(e, env.ir);
	const external = sun.direct.map((u, i) => u + earth.direct[i]);
	const incident = sun.absorbed + earth.absorbed;
	const dy = L / m;
	// 共用蒸發器時，由已計入上游熱阻的入口蒸氣直接供熱。
	const src = p.directFeed
		? 0
		: (p.shoe / s.k + 1 / p.contact) / (2 * p.saddle * R * H) +
			1 / (2 * r * H * htc);
	const data = Array.from({ length: m }, (_, i) => {
		const t = p.tip + (p.root - p.tip) * (1 - (i + 0.5) / m) ** p.power;
		return {
			wrap: (pi * R) / (12 * s.k * t),
			q: 10,
			mid: 320,
			wall: 342,
			jt: e * B(342),
		};
	});
	let q = 10 * L,
		frac = 0.5,
		residual = Infinity,
		energy = 0,
		j;
	for (j = 0; j < 60; j++) {
		const f = flow(q, { ...p, flowFraction: frac }, d);
		const evap = (p.source ?? s.source) - src * q;
		let net = 0,
			conducted = 0,
			weighted = 0,
			error = 0;
		let remain = q,
			integral = 0;
		for (const [index, y] of data.entries()) {
			// 沿程積分流量供壓降計算，各段飽和溫降皆取全段值。
			integral += dy * (remain - 0.5 * y.q * dy);
			remain -= y.q * dy;
			const wall = evap - f.dT - y.q / (2 * r * htc);
			const old = y.jt;
			let refl = 0,
				esc = 0,
				fin = 0,
				T = 0;
			for (let pass = 0; pass < 8; pass++) {
				T = y.mid;
				fin = 0;
				refl = 0;
				esc = 0;
				let dt = 1,
					dq = 0;
				for (let i = n - 1; i >= 0; i--) {
					const mid = T + (0.5 * dx * fin) / (s.k * h);
					const dm = dt + (0.5 * dx * dq) / (s.k * h);
					const inc = shape[i] * old;
					const J = e * B(mid) + (1 - e) * inc;
					refl += weights[i] * J;
					esc += 2 * dx * F[i] * J;
					fin += dx * (2 * (J - inc) - external[i]);
					dq += dx * 8 * e * s.sigma * mid ** 3 * dm;
					T = mid + (0.5 * dx * fin) / (s.k * h);
					dt = dm + (0.5 * dx * dq) / (s.k * h);
				}
				const delta = T + 2 * fin * y.wrap - wall;
				if (abs(delta) < 1e-10) break;
				y.mid -= delta / (dt + 2 * dq * y.wrap);
			}
			const rec = tube * old + refl;
			y.jt = e * B(wall) + (1 - e) * rec;
			const direct = 2 * (pi * R * space * y.jt + esc) - incident;
			const via = 2 * fin + pi * R * (2 * (y.jt - rec) - sun.wall - earth.wall);
			net += direct * dy;
			conducted += via * dy;
			weighted += (direct * dy * (index + 0.5)) / m;
			error = max(
				error,
				abs(y.q - direct),
				abs(y.jt - old),
				abs(y.wall - wall),
				abs(T + 2 * fin * y.wrap - wall),
			);
			y.wall = wall;
			y.edge = T;
			y.q = 0.2 * y.q + 0.8 * direct;
		}
		residual = max(error, abs(net - q), abs(integral / (L * q) - frac));
		energy = abs(net - conducted) * 2 * count;
		q = net;
		frac = weighted / net;
		if (residual < 1e-8) break;
	}
	if (!Number.isFinite(residual) || residual > 1e-7 || energy > 1e-6)
		throw Error("熱平衡未收斂");
	const watts = 2 * count * q,
		hyd = flow(q, { ...p, flowFraction: frac }, d);
	const peak = (max(...data.map((x) => x.q)) * L) / q;
	const localEvap = p.directFeed ? 0 : hyd.evaporator;
	const capUse =
		(hyd.liquid + hyd.gas + localEvap + peak * hyd.condenser) / hyd.cap;
	// 管內層流的摩擦壓降正比於流量，耗散積分因此使用流量平方。
	let remain = q,
		square = 0,
		cond = 0;
	for (const y of data) {
		const local = y.q * dy;
		square += ((remain - 0.5 * local) / q) ** 2 / m;
		cond += ((y.q * L) / q) ** 2 / m;
		remain -= local;
	}
	const equivalent = flow(q, { ...p, flowFraction: square }, d);
	const liquidRate = watts / high.latent / high.liquid;
	const vaporRate = watts / high.latent / low.vapor;
	const liquidW =
		liquidRate * (equivalent.liquid + localEvap + cond * hyd.condenser);
	const vaporW = vaporRate * equivalent.gas;
	const drop = hyd.liquid + localEvap + peak * hyd.condenser;
	const emitted = watts + incident * 2 * count * L;
	return {
		...(p.directFeed
			? {
					gasRe: hyd.gasRe,
					liquidRe: hyd.liquidRe,
					wickDrop: peak * hyd.condenser,
				}
			: {}),
		watts,
		specific: watts / d.mass,
		energy,
		frac,
		peak,
		capUse,
		emitted,
		absorbed: incident * 2 * count * L,
		liquidRate,
		vaporRate,
		liquidW,
		vaporW,
		drop,
		gasDrop: hyd.gas,
		cap: hyd.cap,

		wall: min(...data.map((x) => x.wall)),
		edge: min(...data.map((x) => x.edge)),
		mid: min(...data.map((x) => x.mid)),
		residual,
		j,
	};
}
module.exports = { validate };
