import { study, cases } from "./benchmark";
import { evaluate } from "./elytron";
self.onmessage = ({ data }: MessageEvent<number[]>) => {
	const result = study(data[0], 96, data[1], data[2]);
	const sandwich = {
		root: 0.0004,
		tip: 0.00001,
		power: 4,
		bays: 250,
		web: 0.00001,
		depth: 0.002,
	};
	const comparison = evaluate(sandwich, cases[data[0]], 384, 0, result.spec);
	self.postMessage({ ...result, sandwich, comparison });
};
