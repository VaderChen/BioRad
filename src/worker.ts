import { simulate, type Config } from "./model";
self.onmessage = ({ data }: MessageEvent<Config>) =>
	self.postMessage([simulate(data), simulate({ ...data, tree: !data.tree })]);
