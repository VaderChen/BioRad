import { metals, labels } from "./materials";
import type { Config, simulate } from "./model";
export function Properties({ lang, p }: { lang: number; p: Config }) {
	const l = labels[lang],
		m = metals[p.metal];
	return (
		<details className="properties">
			<summary>
				{l[1]} · {m.name}
			</summary>
			{[m.density, m.k, m.cp, m.E / 1e9, m.yieldStress / 1e6].map((v, i) => (
				<div key={l[i + 9]}>
					{l[i + 9]}
					<output>
						{["ρ", "k", "cₚ", "E", "σᵧ"][i]} = {v}{" "}
						{["kg/m³", "W/(m·K)", "J/(kg·K)", "GPa", "MPa"][i]}
					</output>
				</div>
			))}
			<a href={m.url}>{l[7]} ↗</a>
			<p>{l[6]}</p>
		</details>
	);
}
export function MaterialResults({
	lang,
	p,
	r,
}: {
	lang: number;
	p: Config;
	r: ReturnType<typeof simulate>;
}) {
	const l = labels[lang],
		net = r.network;
	return (
		<>
			<div className="metrics">
				{[net.watts, net.mass, net.specific, net.minK].map((n, i) => (
					<div key={l[i + 2]}>
						{l[[2, 3, 4, 8][i]]}
						<b>
							{n.toFixed(3)} <small>{["W", "kg", "W/kg", "K"][i]}</small>
						</b>
					</div>
				))}
			</div>
			<p>
				{l[5]} · {net.capacity.toFixed(1)} J/K
			</p>
			<Properties lang={lang} p={p} />
		</>
	);
}
