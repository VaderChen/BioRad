// 只限制同款八片單元的重複擴張。允許黑體、等溫、零輸送壓損。
const assert = require("node:assert/strict");
const { selected, scenarios } = require("./selective.json");
const { skin } = require("./selective.cjs");
const { ref } = require("./zones.cjs");
const { layout } = require("./colony.cjs");
const { spec } = require("./elytron.json");
function bound(t, p, goal) {
	const r = skin(t, p, 8);
	const { cfg: c, n, mass } = layout(t, r, { film: p.film });
	const q = ref.watts[0] * goal;
	const R =
		(1 / c.film + 1 / c.contact + c.plate / spec.k) / (c.area * t.copies);
	const T = c.root - q * R;
	const flux = (1 - c.shade) * spec.sigma * (T ** 4 - spec.space ** 4);
	const copies = Math.ceil(q / (n * flux));
	const kg =
		0.135 +
		0.005 * (copies - 1) +
		copies * (mass.panels + mass.joints + mass.harness + mass.armKits);
	const returnK = T - t.subcool;
	assert(copies * n * flux >= q && (copies - 1) * n * flux < q);
	return {
		goal,
		q,
		T,
		returnK,
		copies,
		count: copies * n,
		kg,
		maxPanel: ref.total / (copies * n),
		temperatureOK: returnK >= c.minK,
	};
}
module.exports = { bound };
if (require.main === module) {
	const rows = [10, 20, 50].map((g) =>
		bound(selected.stretch, scenarios.stretch, g),
	);
	assert(
		rows[0].kg < ref.total &&
			rows[1].kg > ref.total &&
			rows[2].kg > ref.total &&
			!rows[2].temperatureOK,
	);
	console.table(rows);
}
