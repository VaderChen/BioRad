// 每個情境使用相同的等厚鰭片基準，功率 W，質量 kg。
export const gains = [10, 20, 50] as const;
export function milestones(specific: number, ceiling: number) {
	return gains.map((gain) => {
		const target = gain * specific;
		return { gain, target, maxMass: ceiling / target };
	});
}
