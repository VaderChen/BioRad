import matched from "../research/matched.json";
import { useState } from "react";
import arrays from "../research/array.json";
import reference from "../research/foil.json";
const full = arrays.searches[2].lightest;
export const foilCases = reference.controls;
export function Foil({ lang }: { lang: number }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const [thickness, set] = useState(100);
	const fin = foilCases.find((f) => f.foil === thickness) ?? foilCases[0];
	const [equal, toggle] = useState(false);
	const same = matched.find((x) => x.foil === fin.foil) ?? matched[0];
	const bio = equal ? same : full;
	const ratios = fin.results.map((x, j) => bio.results[j].watts / x.watts);
	const minimum = Math.min(...ratios);
	const names = [
		l("Deep space", "深空", "深宇宙", "심우주"),
		l("Eclipse", "地影", "地球の影", "지구 그림자"),
		l("Sunlit", "日照", "日照", "일조"),
		l("Aged coating", "塗層老化日照", "劣化時の日照", "열화 후 일조"),
	];
	return (
		<section className="results" id="foil">
			<h2>
				{l(
					"Ultra-thin fin benchmark",
					"超薄鰭片驗證基準",
					"極薄フィン比較",
					"초박형 핀 비교",
				)}
			</h2>
			<p>
				{l(
					"Fixed 70 °C array study. Both designs use the same 1.668 kg budget, 0.16 m² source, aluminum and coating. The 100 μm reference takes its thickness from a spacecraft radiator patent. Other options test thickness sensitivity.",
					"本項陣列研究固定 70°C。兩案共用 1.668 kg 預算、0.16 m² 熱源介面、鋁材與塗層。100 μm 參考太空散熱器專利中的導熱層厚度，其餘為厚度敏感度試算。",
					"根元 70 °C の独立計算。質量上限 1.668 kg、熱源 0.16 m²、アルミ材と塗膜は共通。100 μm は宇宙用放熱器の特許を参考にした厚さで、他は感度解析。",
					"70 °C 고정 배열 연구. 질량 한도 1.668 kg, 열원 0.16 m², 알루미늄과 코팅은 동일하다. 100 μm는 우주 방열기 특허의 전도층 두께를 참고했고 다른 값은 민감도 분석용이다.",
				)}
			</p>
			<div className="flow-controls">
				<label>
					{l(
						"Uniform foil",
						"等厚鋁箔",
						"均一厚アルミ箔",
						"균일 알루미늄 포일",
					)}{" "}
					<select
						value={fin.foil}
						onChange={(e) => set(Number(e.target.value))}
					>
						{[...foilCases]
							.sort((a, b) => b.foil - a.foil)
							.map((x) => (
								<option key={x.foil} value={x.foil}>
									{x.foil} μm
								</option>
							))}
					</select>
				</label>
				<label>
					<input
						type="checkbox"
						checked={equal}
						onChange={(e) => toggle(e.target.checked)}
					/>
					{l(
						"Match deployed area",
						"固定相同展開面積",
						"展開面積を揃える",
						"동일 전개 면적",
					)}
				</label>
				<strong>
					{l(
						"Minimum power ratio",
						"最低總功率比",
						"最小出力比",
						"최소 출력비",
					)}{" "}
					<output>{minimum.toFixed(2)}×</output> / 50×
				</strong>
			</div>
			<div className="scroll">
				<table>
					<thead>
						<tr>
							<th>{l("Design", "設計", "設計", "설계")}</th>
							<th>kg</th>
							<th>m²</th>
							{names.map((name) => (
								<th key={name}>{name} (kW)</th>
							))}
						</tr>
					</thead>
					<tbody>
						{[fin, bio].map((x, i) => (
							<tr key={i === 0 ? "foil" : "vein"}>
								<th>
									{i === 0
										? l(
												"Straight tubes",
												"等壁直管",
												"等厚直管",
												"균일 두께 관",
											)
										: l(
												"Tapered veins",
												"漸薄葉脈",
												"テーパー葉脈",
												"테이퍼 잎맥",
											)}
								</th>
								<td>{x.total.toFixed(4)}</td>
								<td>{x.n * 0.5}</td>
								{x.results.map((r) => (
									<td key={r.id}>{(r.watts / 1000).toFixed(3)}</td>
								))}
							</tr>
						))}
						{["W", "W/kg"].map((name, i) => (
							<tr key={name}>
								<th colSpan={3}>
									{name} / {name}₀
								</th>
								{fin.results.map((r, j) => (
									<td key={r.id}>
										{(i
											? (ratios[j] * fin.total) / bio.total
											: ratios[j]
										).toFixed(2)}
										×
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<p>
				{l(
					"Model estimates. The 50× threshold applies to total power in every environment.",
					"50 倍門檻要求四個環境的總功率比都達標。",
					"全環境で総出力比 50 倍を目標とする。",
					"모든 환경에서 총출력비 50배가 목표다.",
				)}{" "}
				<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.4 ↗</a>
			</p>
		</section>
	);
}
