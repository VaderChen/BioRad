export const root = { min: 54, nominal: 70, max: 72 };
export function kelvin(c: number) {
	if (!Number.isInteger(c) || c < root.min || c > root.max)
		throw new RangeError("根部溫度超出研究範圍");
	return c + 273.15;
}
export const nominalK = kelvin(root.nominal);
export function rootLabel(source: number) {
	return `${Math.round(source - 273.15)} °C · ${source.toFixed(2)} K`;
}
