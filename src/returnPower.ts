import study from "../research/ribs.json";
import reference from "../research/elytron.json";
export const moduleData = study.best;
export const examplePump = {
	pressure: 2000,
	efficiency: 30,
	idle: 0.5,
	grams: 5,
};
export function returnPower(i: number, pump?: typeof examplePump) {
	const data = moduleData.results[i];
	const baseline = reference.archive[0].comparison[i].baseline;
	if (!data) throw new RangeError("環境索引錯誤");
	if (
		pump &&
		(!Object.values(pump).every(Number.isFinite) ||
			pump.efficiency <= 0 ||
			pump.efficiency > 100 ||
			pump.pressure < 0 ||
			pump.grams < 0 ||
			pump.idle < 0)
	)
		throw new RangeError("泵浦參數超出範圍");
	const hydraulic = pump ? data.liquidRate * pump.pressure : 0;
	const electrical = pump ? (hydraulic * 100) / pump.efficiency + pump.idle : 0;
	// 泵的機械輸出最終也會耗散。系統邊界只計外來電力一次。
	const driveLoss = electrical - hydraulic;
	const watts = data.emitted - data.absorbed - electrical;
	const mass = moduleData.d.mass + (pump?.grams ?? 0) / 1000;
	const specific = watts / mass;
	return {
		data,
		hydraulic,
		electrical,
		driveLoss,
		watts,
		mass,
		specific,
		gain: specific / baseline.specific,
		relative: watts / baseline.watts,
		excess: hydraulic > data.liquidW,
	};
}
