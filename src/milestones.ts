// 每個情境使用相同的等厚鰭片基準，功率 W，質量 kg。
export function milestones(specific: number, ceiling: number) {
	return [50, 100, 150, 200].map((gain) => {
		const target = gain * specific;
		return { gain, target, maxMass: ceiling / target };
	});
}
