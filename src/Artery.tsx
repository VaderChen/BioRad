import { useState } from "react";
import { rows, selected, corners, thin } from "../research/artery.json";
const options = [
	"stock1",
	"stock2",
	"high1",
	"high2",
	"stretch1",
	"stretch2",
	"both1",
	"both2",
	"stretch1light",
	"both1light",
	"both1reserve",
	"both1specific",
] as const;
type Choice = (typeof options)[number];
const gauges = [50, 10] as const;
function thinGain(key: Choice, foil: (typeof gauges)[number]) {
	const control = thin[foil][selected[key].name as keyof (typeof thin)[50]];
	return (
		`${Math.min(
			...rows[key].grid.flatMap((g, j) =>
				g.watts.map((w, i) => w / control[j][i]),
			),
		).toFixed(3)}×`
	);
}
function Section({ id }: { id: Choice }) {
	const d = selected[id].t.design;
	const R = d.R * 1e6,
		wall = d.root * 1e6,
		wick = 30,
		outer = (d.a + d.ta) * 1e6,
		center = R - wall - wick - outer;
	return (
		<svg
			aria-hidden="true"
			viewBox="-340 -340 680 680"
			style={{
				width: "100%",
				maxWidth: 225,
				display: "block",
				margin: "1rem auto",
			}}
		>
			<circle r={R} fill="#e6f4fc" />
			<circle r={R - wall} fill="#30635f" />
			<circle r={R - wall - wick} fill="#133946" />
			{Array.from({ length: d.paths }, (_, i) => (360 * i) / d.paths).map(
				(angle) => (
					<g key={angle} transform={`rotate(${angle})`}>
						<circle cy={center} r={outer} fill="#e6f4fc" />
						<circle cy={center} r={d.a * 1e6} fill="#59dac0" />
					</g>
				),
			)}
		</svg>
	);
}
export function Artery({ lang, names }: { lang: number; names?: string[] }) {
	const [key, setKey] = useState<Choice>("stock1");
	const [index, setIndex] = useState(0);
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const family = {
		stock: l("Original", "原條件", "従来", "기존"),
		high: "B",
		stretch: "C",
		both: "D",
	};
	const title = l(
		"One or two return tubes",
		"單管與雙管回液",
		"戻り管の本数",
		"회수관 수 비교",
	);
	const base =
		`100 μm · ${l("Original control", "原基準", "元の基準", "기존 기준")}`;
	const matched =
		"100 μm · " +
		l(
			"Matched control",
			"同工況強化基準",
			"同条件の改良基準",
			"동일 조건 개선 기준",
		);
	const note = l(
		"B–D use unverified coating and evaporator targets from §4.12. Every design faces eight combinations of blockage, contact conductance and joint loss, each in four environments.",
		"B–D 沿用 §4.12 尚待實測的塗層與蒸發器規格。每案都測試遮蔽、接觸換熱及接頭損失的八種組合，每組包含四種環境。",
		"B〜Dは§4.12の未検証の塗膜と蒸発器仕様を使用。遮蔽・接触熱伝達率・継手損失の8通りを各4環境で評価した。",
		"B–D는 §4.12의 미검증 코팅과 증발기 조건을 사용했다. 차폐율, 접촉 열전달 계수, 이음 손실의 8가지 조합을 각각 네 환경에서 평가했다.",
	);
	const suffix = (k: Choice) =>
		k.endsWith("light")
			? l("Light", "輕量", "軽量", "경량")
			: k.endsWith("reserve")
				? l("Reserve", "裕量", "余裕", "여유")
				: k.endsWith("specific")
					? l("Per kg", "比功率", "比出力", "비출력")
					: "";
	const label = (k: Choice) => {
		const d = selected[k].t.design;
		const familyName = family[selected[k].name as keyof typeof family];
		return `${familyName} · ${d.paths} × Ø${(d.a * 2e6).toFixed(0)} μm ${suffix(k)}`;
	};
	if (names) {
		const r = rows[key],
			d = selected[key].t.design;
		const a = r.grid[index];
		return (
			<details id="artery">
				<summary>{title} · 70 °C</summary>
				<p>{note}</p>
				<label>
					{l(
						"Design · inner diameter",
						"方案 · 內徑",
						"設計・内径",
						"설계 · 내경",
					)}
					<select
						value={key}
						onChange={(e) => setKey(e.target.value as Choice)}
					>
						{options.map((k) => (
							<option key={k} value={k}>
								{label(k)}
							</option>
						))}
					</select>
				</label>
				<Section id={key} />
				<p>
					{l(
						"Root cross-section · teal liquid · dark vapor",
						"根部截面 · 青色回液 · 深色蒸氣",
						"根元断面・青緑は液体、濃色は蒸気",
						"뿌리 단면 · 청록색 액체 · 어두운 영역 증기",
					)}{" "}
					· Ø{(d.R * 2e6).toFixed(0)} μm
				</p>
				<p>
					{l("Return wall", "回液管壁厚", "戻り管肉厚", "회수관 두께")}{" "}
					{(d.ta * 1e6).toFixed(1)} μm · {r.n / 2} m² · {r.total.toFixed(4)} kg
				</p>
				<label>
					{l(
						"Blockage · contact [kW/(m²·K)] · joint K",
						"遮蔽 · 接觸換熱 [kW/(m²·K)] · 接頭 K",
						"遮蔽・接触熱伝達率 [kW/(m²·K)]・継手 K",
						"차폐 · 접촉 열전달 [kW/(m²·K)] · 이음 K",
					)}
					<select
						value={index}
						onChange={(e) => setIndex(Number(e.target.value))}
					>
						{corners.map((c, i) => (
							<option value={i} key={JSON.stringify(c)}>
								{c.shade * 100}% · {c.contact / 1000} · {c.minor}
							</option>
						))}
					</select>
				</label>
				<p aria-live="polite">
					{l(
						"Selected minimum",
						"本組最低",
						"選択条件の最小値",
						"선택 조건 최저",
					)}{" "}
					<strong>{a.gain.toFixed(3)}×</strong>
				</p>
				<p>
					{l(
						"Minimum across all 32 cases",
						"全部 32 種最低",
						"全32条件の最小値",
						"32개 전체 최저",
					)}
				</p>
				<p>
					{base} <strong>{r.gain.toFixed(3)}×</strong> · {matched}{" "}
					<strong>{r.matched.toFixed(3)}×</strong>
					{gauges.map((f) => (
						<span key={f}>
							<br />
							{f} μm ·{" "}
							{l(
								"Matched control",
								"同工況強化基準",
								"同条件の改良基準",
								"동일 조건 개선 기준",
							)}{" "}
							<b>{thinGain(key, f)}</b>
						</span>
					))}
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{l("Environment", "環境", "環境", "환경")}</th>
							<th>kW</th>
						</tr>
					</thead>
					<tbody>
						{a.watts.map((w, i) => (
							<tr key={names[i]}>
								<th>{names[i]}</th>
								<td>{(w / 1000).toFixed(3)}</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.13 ↗</a>
				</p>
			</details>
		);
	}
	return (
		<>
			<h3>4.13　{title}</h3>
			<p>{note}</p>
			<p>
				{l(
					"At fixed flow, the laminar friction term varies as 1/(m a⁴) for m return tubes of internal radius a. Liquid volume varies as m a². We screen for ovalization under the full loop pressure loss. The single tube also increases circumferential wick flow distance.",
					"固定流量下，m 根回液管的層流摩擦項與 1/(m a⁴) 成正比，充液體積與 m a² 成正比，a 為內半徑。以整個迴路壓損篩查圓管橢圓化。單管還會延長液體沿毛細芯周向流動的距離。",
					"内半径 a の戻り管 m 本では流量一定で層流摩擦項は1/(m a⁴)、液量は m a²に比例。全圧損で管の扁平化を評価した。単管はウィック内の周方向流路が長くなる。",
					"내부 반지름 a인 회수관 m개에서 유량이 같으면 층류 마찰항은 1/(m a⁴), 액체 부피는 m a²에 비례한다. 전체 압력 손실로 관의 타원화를 평가했다. 단일관은 심지의 원주 방향 유로가 길어진다.",
				)}
			</p>
			<table>
				<caption>
					{l(
						"Table 16 · Minimum of 32 cases",
						"表十六　32 種條件下的最低倍率",
						"表16　32条件での最小比",
						"표 16　32개 조건의 최저 배율",
					)}
				</caption>
				<thead>
					<tr>
						<th>
							{l("Design · bore", "設計 · 內徑", "設計・内径", "설계 · 내경")}
						</th>
						<th>kg</th>
						<th>{base}</th>
						<th>{matched}</th>
						{gauges.map((f) => (
							<th key={f}>{f} μm</th>
						))}
					</tr>
				</thead>
				<tbody>
					{options.map((k) => (
						<tr key={k}>
							<th>{label(k)}</th>
							<td>{rows[k].total.toFixed(4)}</td>
							<td>{rows[k].gain.toFixed(3)}×</td>
							<td>{rows[k].matched.toFixed(3)}×</td>
							{gauges.map((f) => (
								<td key={f}>{thinGain(k, f)}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			<p>
				{l(
					"With D and the 10 μm control, tenfold output in the 6% shaded deep-space case requires at least 346.84 m² of emitting surface. Even ideal black surfaces within the sampled dimensions need 1.831 kg, above the 1.641 kg limit.",
					"規格 D 對 10 μm 直管，在深空遮蔽 6% 的工況下，十倍功率至少需要 346.84 m² 放射面積。在本輪尺寸範圍內，即使表面為理想黑體，質量下限仍為 1.831 kg，超過 1.641 kg 上限。",
					"仕様Dで10 μm直管の10倍を得るには、遮蔽率6%の深宇宙で放射面積が最低346.84 m²必要となる。今回の寸法範囲では理想黒体でも最低1.831 kgとなり、上限1.641 kgを超える。",
					"사양 D에서 10 μm 직관의 10배 출력을 내려면 차폐율 6%의 심우주에서 최소 346.84 m²의 방사 면적이 필요하다. 탐색한 치수 범위에서는 이상 흑체도 최소 1.831 kg으로 한도 1.641 kg을 초과한다.",
				)}
			</p>
			<p>Tₘₐₓ = Tᵣ − Q(1/h + 1/h_c)/A　·　S ≥ Q/[(1−s)σTₘₐₓ⁴]</p>
			<p>
				{l(
					"The matched 100, 50 and 10 μm straight-tube controls receive the same optics, evaporator coefficient and operating conditions. These corner tests do not bound every intermediate state or model a blocked tube.",
					"100、50、10 μm 強化直管採用相同光學、蒸發器係數與工況。八組端點試算無法保證所有中間狀態，也未模擬堵管。",
					"100、50、10 μmの改良直管にも同一の光学・蒸発器・運転条件を適用。端点評価では中間条件や閉塞を保証できない。",
					"100, 50, 10 μm 개선 직관에 같은 광학 특성, 증발기 계수와 운전 조건을 적용했다. 경계 조건 시험은 모든 중간 상태나 막힘을 보장하지 않는다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/ARTERY.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
