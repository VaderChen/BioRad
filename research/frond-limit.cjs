// 固定複葉案的必要條件。僅供淘汰同一組根部與單片規格，不能外推至其他材料或熱源。
const assert = require("node:assert/strict");
const { root, ref } = require("./zones.cjs");
const { config } = require("./leaf-array.cjs");
const { spec } = require("./elytron.json");
const { finish } = require("./bifacial.cjs");
const { panel } = require("./trellis.cjs");
const { options, solve } = require("./frond.cjs");
const t = require("./frond.json").selected.peak;
const z = solve(t, 64);
const { minK } = require("./return-loop.cjs").options(t);
const resistance =
	(1 / config.film + 1 / config.contact + root(t).plate / spec.k) / config.area;
const available = config.root - minK - t.subcool;
const maxW = available / resistance;
const minArea = (gain) =>
	(gain * ref.watts[0] * resistance * config.area) / available;
assert(maxW > z.watts[0] && maxW < 10 * ref.watts[0]);
console.log("無壓降且維持過冷的深空上限 W、倍率", maxW, maxW / ref.watts[0]);
console.log(
	"10、20、50 倍僅按根部熱阻所需最小面積 m²",
	[10, 20, 50].map(minArea),
);
// 暫時移除過冷與外部輸送損失，整片以蒸發溫度供汽。故片數只作樂觀估算。
function screen(mesh) {
	const p = panel(finish(t.design, t.coverage), mesh);
	return ref.watts.map((w, i) => {
		const target = 10 * w;
		const T = config.root - target * resistance;
		const x = p.sample(T, i);
		const net = 0.955 * x.emitted - x.absorbed;
		assert(net > 0);
		return { T, net, count: 4 * Math.ceil(target / (4 * net)) };
	});
}
const rows = screen(128);
for (const [i, x] of screen(64).entries()) {
	assert(Math.abs(x.net / rows[i].net - 1) < 1e-4);
	assert.equal(x.count, rows[i].count);
}
console.table(rows);
const count = Math.max(...rows.map((r) => r.count));
const { armKit, harness } = options(t);
const arms = 4 * Math.ceil(count / (4 * Math.max(...t.widths)));
// 保留固定底座、扣件及蒸發器。省去框架金屬、主幹、集管與其中的工質。
const mass =
	count * (z.part.mass + config.joint + harness) +
	arms * armKit +
	z.mass.hardware -
	z.rackMass.metal +
	z.mass.evaporator;
assert(mass > ref.total);
console.log(
	"樂觀片數、側臂數、未含框架金屬與外部管路的 kg、超重 kg",
	count,
	arms,
	mass,
	mass - ref.total,
);
