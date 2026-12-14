import limits from "../research/spine/limits.json";
import c from "../research/spine/fine-stretch.json";
import d from "../research/spine/fine-both.json";

export function SpinePaper({ lang }: { lang: number }) {
	const l = (...s: string[]) => s[lang];
	const foils = [100, 50, 10] as const;
	return (
		<>
			<h3>
				4.15　
				{l(
					"Direct headers and paired deployment",
					"主脈直接供液與對生葉臂共軸展開",
					"主脈からの直接供給と対生アームの展開",
					"주맥 직접 공급과 대생 암의 동축 전개",
				)}
			</h3>
			<p>
				{l(
					"Thirteen 0.55 m headers each feed four 2.10 m arms carrying two panels apiece. The 52 m² array uses passive capillary return. C and D have front solar absorptance 0.13 and 0.10, rear infrared emittance 0.90 and 0.95, and foil thickness 0.90 and 0.85 μm, respectively.",
					"13 組長 0.55 m 的主脈各供應四支 2.10 m 葉臂，每臂兩片，平面面積合計 52 m²，採被動毛細回流。C、D 前側太陽吸收率分別為 0.13、0.10，背面紅外放射率為 0.90、0.95，箔厚為 0.90、0.85 μm。",
					"長さ0.55 mの主脈13組が各4本の2.10 mアームに供給する。各2枚、合計52 m²で毛管還流を用いた。C、Dの前面日射吸収率は0.13、0.10、裏面放射率は0.90、0.95、箔厚は0.90、0.85 μmである。",
					"길이 0.55 m인 주맥 13개에 각각 2.10 m 암 4개를 연결했다. 암마다 패널 2개로 총 52 m²이며 모세관으로 회수한다. C와 D의 전면 일사 흡수율은 0.13과 0.10, 후면 방사율은 0.90과 0.95, 포일 두께는 0.90과 0.85 μm이다.",
				)}
			</p>
			<div className="equation">
				<span>M = 2[M₀ + mL(a + 4θL/t²)]　 φ = Mℓ/(GJ)</span>
				<small>(19)</small>
			</div>
			<p>
				{l(
					"Two arms share each drive. For a 40 g tip mass per arm and 90° in 60 s, shaft torque is 6.26 mN·m and twist is 0.328°. Sharing saves 60.48 g assuming 3 g drives. Independent drives exceed the mass cap in both designs.",
					"每兩臂共用一具驅動器。假設每臂末端集中質量 40 g、60 秒轉動 90°，軸扭矩為 6.26 mN·m，扭轉角為 0.328°。若每具重 3 g，共軸可省 60.48 g。改用獨立驅動時兩案皆超重。",
					"2本ごとに駆動器を共有する。各先端40 g、60秒で90°とするとトルク6.26 mN·m、ねじれ角0.328°となる。駆動器を3 gとすると60.48 g軽くなり、独立駆動では両案とも質量上限を超える。",
					"암 두 개가 구동기 하나를 공유한다. 암 끝에 각각 40 g을 두고 60초에 90° 회전하면 토크는 6.26 mN·m, 비틀림각은 0.328°이다. 구동기당 3 g을 가정하면 60.48 g을 줄인다. 독립 구동 시 두 설계 모두 질량 한도를 넘는다.",
				)}
			</p>
			<div className="equation">
				<span>R(f) = minᵢ [Qₙₑₜ(i) / Qᵣₑ𝒻(i, f)]</span>
				<small>(20)</small>
			</div>
			<p>
				{l(
					"For each control gauge f we minimize the paired net power ratio over 128 tolerance combinations, eight boundary settings and four environments per design. Perturbed masses include 12 g reserve. Refining the grid from 32 × 48 to 64 × 96 changed powers by less than 0.004%.",
					"各對照箔厚 f 分別在 128 組偏差、8 組邊界與 4 種環境下逐案相除，再取最小值。擾動質量含 12 g 預留量。網格由 32 × 48 加密至 64 × 96，各功率相對變化均小於 0.004%。",
					"各箔厚 f で偏差128組、境界8組、環境4種の正味出力比の最小値を求めた。変動時は12 gの予備質量を含む。格子を32 × 48から64 × 96にすると出力変化は0.004%未満だった。",
					"대조 포일 두께 f별로 편차 128개, 경계 8개, 환경 4개의 순출력비 중 최솟값을 구했다. 변동 질량에는 12 g을 추가했다. 격자를 32 × 48에서 64 × 96으로 늘릴 때 출력 변화는 0.004% 미만이었다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 18 · Mass and minimum net power ratios",
						"表十八　系統質量與最低淨功率比",
						"表18　質量と最小正味出力比",
						"표 18　질량과 최소 순출력비",
					)}
				</caption>
				<thead>
					<tr>
						<th>ID</th>
						<th>{l("Nominal", "名義", "公称", "공칭")} kg</th>
						<th>{l("Max", "最大", "最大", "최대")} kg</th>
						{foils.map((f) => (
							<th key={f}>{f} μm</th>
						))}
					</tr>
				</thead>
				<tbody>
					{[c, d].map((r, i) => (
						<tr key={r.nominal.total}>
							<td>{i ? "D" : "C"}</td>
							<td>{r.nominal.total.toFixed(5)}</td>
							<td>{i ? "1.63949" : "1.63868"}</td>
							{foils.map((f) => (
								<td key={f}>
									{Math.min(r[67].ratios[f], r[75].ratios[f]).toFixed(3)}×
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			<h3>
				4.16　
				{l(
					"Necessary conditions in deep space",
					"深空情境的必要條件",
					"深宇宙での必要条件",
					"심우주 필요조건",
				)}
			</h3>
			<div className="equation">
				<span>
					Tₘₐₓ = 343.15 − Q(1/100000 + 1/125000)/0.16　 Aₘᵢₙ = Q/(0.94σTₘₐₓ⁴)
				</span>
				<small>(21)</small>
			</div>
			<p>
				{l(
					"In nominal C with 6% blockage, assume black surfaces and retain only contact and evaporation losses. Each group exposes at most 7.68 m². Header width and minimum mass each limit the array to 19 groups. These bounds apply only within the specified design space.",
					"規格 C 名義深空條件下固定遮蔽 6%，假定黑體，僅保留接觸與蒸發溫降。每組最多提供 7.68 m² 放射面積。集管寬度與最低質量各自限制陣列至多 19 組。此界限僅適用於本文設計範圍。",
					"Cの公称条件で遮蔽6%とし、黒体を仮定して接触と蒸発の温度差のみを残す。1組最大7.68 m²で、管幅と質量から各々上限は19組となる。本設計範囲に限る。",
					"공칭 C에서 차폐율 6%와 흑체를 가정하고 접촉과 증발 온도차만 반영했다. 그룹당 최대 7.68 m²이며 관 폭과 질량 모두 19그룹으로 제한한다. 이 설계 범위에만 적용된다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 19 · Optimistic ceiling and minimum groups (C)",
						"表十九　理想倍率上限與至少所需組數（C）",
						"表19　理想上限と必要最小組数（C）",
						"표 19　이상적 상한과 최소 그룹 수(C)",
					)}
				</caption>
				<thead>
					<tr>
						<th>μm</th>
						<th>{l("Ceiling", "上限", "上限", "상한")}</th>
						<th>10×</th>
						<th>20×</th>
						<th>50×</th>
					</tr>
				</thead>
				<tbody>
					{foils.map((f) => {
						const v = limits.limits.stretch[f];
						return (
							<tr key={f}>
								<td>{f}</td>
								<td>{(Math.ceil(v.ceiling * 1000) / 1000).toFixed(3)}×</td>
								{v.targets.map((x) => (
									<td key={x.watts}>{x.units}</td>
								))}
							</tr>
						);
					})}
				</tbody>
			</table>
			<p>
				<a href={"./spine.html?lang=" + ["en", "zh-Hant", "ja", "ko"][lang]}>
					{l(
						"Inspect 8,192 cases",
						"查閱 8,192 組驗算",
						"8,192件の結果",
						"8,192개 결과 보기",
					)}{" "}
					↗
				</a>
			</p>
		</>
	);
}
