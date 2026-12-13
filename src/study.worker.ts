import { study } from "./benchmark";
self.onmessage = ({ data }: MessageEvent<number[]>) =>
	self.postMessage(study(data[0], 96, data[1]));
