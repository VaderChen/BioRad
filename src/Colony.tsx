import { useState } from "react";
import { rows } from "../research/colony.json";
import leaf from "../research/leaf.json";

// 等比例俯視配置。每列四片，每片 1 × 0.5 m，管路線寬僅供識別。
function Plan({ n, copies }: { n: number; copies: number }) {
	const count = n / 4,
		per = count / copies;
	const centers = Array.from({ length: count }, (_, i) => (i + 0.5) * 0.55);
	return (
		<svg
			aria-hidden="true"
			viewBox={[-2.15, -0.04, 4.3, count * 0.55 + 0.08].join(" ")}
			style={{
				height: 290,
				maxWidth: "100%",
				display: "block",
				margin: "1rem auto",
			}}
		>
			{centers.map((y) => (
				<g key={y} transform={`translate(0 ${y})`}>
					{[-2.075, -1.025, 0.025, 1.075].map((x) => (
						<rect
							key={x}
							x={x}
							y={-0.25}
							width={1}
							height={0.5}
							fill="#17454d"
							stroke="#53cbbb"
							strokeWidth={0.009}
						/>
					))}
					<path d="M-2.075 0H2.075" stroke="#72ddd2" strokeWidth={0.018} />
				</g>
			))}
			{centers
				.filter((_, i) => i % per === 0)
				.map((y) => (
					<g key={y}>
						<path
							d={`M0 ${y}v${(per - 1) * 0.55}`}
							stroke="#ffb26a"
							strokeWidth={0.029}
						/>
						<rect
							x={-0.5 / copies}
							y={y + (per - 1) * 0.275 - 0.08}
							width={1 / copies}
							height={0.16}
							fill="#ffb26a"
						/>
					</g>
				))}
		</svg>
	);
}
export function Colony({ lang, names }: { lang: number; names?: string[] }) {
	const l = (en: string, zh: string, ja: string, ko: string) =>
		[en, zh, ja, ko][lang];
	const title = l(
		"Distributed roots",
		"分散供熱複葉",
		"分散熱源と複葉",
		"분산 열원과 겹잎",
	);
	const loops = l("Loops", "迴路數", "回路数", "회로 수");
	const pair = (n: number) =>
		`${l("64 panels", "64 片", "64枚", "64장")} · ${loops} ${n}`;
	const labels = {
		taper: l(
			"80 panels · tapered",
			"80 片 · 漸薄管",
			"80枚・テーパー管",
			"80장 · 점감관",
		),
		uniform: l(
			"2 μm foil · uniform wall",
			"2 μm 箔 · 等壁管",
			"2 μm 箔・等厚管",
			"2 μm 포일 · 균일관",
		),
		same: l(
			"1.5 μm foil · uniform wall",
			"1.5 μm 箔 · 等壁管",
			"1.5 μm 箔・等厚管",
			"1.5 μm 포일 · 균일관",
		),
		light: l(
			"Lightest above 7×",
			"超過 7 倍最輕案",
			"7倍超の最軽量案",
			"7배 초과 최경량안",
		),
		specific: l(
			"Highest ratio per kg",
			"每公斤倍率最高",
			"質量当たり倍率最大",
			"kg당 배율 최대",
		),
		few: l("Five loops", "五迴路", "5回路", "5회로"),
		heavy: l(
			"25 g per extra loop",
			"新增迴路各 25 g",
			"追加回路ごとに25 g",
			"추가 회로당 25 g",
		),
		stress: l(
			"Reserve design + 50 g, joint K × 2",
			"裕量案加 50 g、接頭 K 加倍",
			"余裕案 + 50 g・継手 K 2倍",
			"여유안 + 50 g, 이음 K 2배",
		),
		shade: l("8% blockage", "遮蔽 8%", "遮蔽8%", "차폐 8%"),
		rear: l(
			"Earth flux on back",
			"地球輻射全在背面",
			"地球放射は裏面のみ",
			"지구 복사 후면 입사",
		),
		pair1: pair(1),
		pair2: pair(2),
		pair4: pair(4),
		pair8: pair(8),
	};
	type Choice = keyof typeof labels;
	const [key, setKey] = useState<Choice>("taper");
	const keys = Object.keys(labels) as Choice[];
	const z = rows[key];
	const note = l(
		"Each loop needs its own 70 °C heat source. Total contact area stays at 0.16 m². We assume 5 g per added loop unless specified. The spacecraft support structure and upstream GPU cooling hardware are outside the mass budget.",
		"每個迴路需就近連接 70°C 熱源，合計接觸面積固定 0.16 m²。預設每新增一組另計 5 g。質量邊界不含太空船承載結構及 GPU 上游冷卻硬體。",
		"各回路の直近に70°Cの熱源が必要。接触面積は合計0.16 m²で、追加回路ごとに標準5 gを計上。宇宙機の支持構造とGPU側冷却機器は質量範囲外。",
		"각 회로에 인접한 70°C 열원이 필요하다. 총 접촉 면적은 0.16 m²이며 추가 회로당 기본 5 g을 반영한다. 우주선 지지 구조와 GPU 측 냉각 장비는 질량 범위에서 제외한다.",
	);
	const minimum = l(
		"Minimum vs 100 μm",
		"對 100 μm 最低倍率",
		"100 μm 比の最小値",
		"100 μm 대비 최저 배율",
	);
	if (names) {
		const base = leaf.refs.find((r) => r.foil === 100);
		if (!base) throw Error("缺少 100 μm 對照");
		return (
			<details id="colony">
				<summary>{title} · 70 °C</summary>
				<p>{note}</p>
				<label>
					{l("Configuration", "配置", "構成", "구성")}
					<select
						value={key}
						onChange={(e) => setKey(e.target.value as Choice)}
					>
						{keys.map((k) => (
							<option value={k} key={k}>
								{labels[k]}
							</option>
						))}
					</select>
				</label>
				<p aria-live="polite">
					{minimum} <strong>{z.gain.toFixed(3)}×</strong> · {z.total.toFixed(4)}{" "}
					kg · {z.n / 2} m²
				</p>
				<Plan n={z.n} copies={z.copies} />
				<p>
					{l(
						"Plan view · orange heat sources",
						"俯視圖 · 橘色為熱源",
						"平面図・橙色は熱源",
						"평면도 · 주황색은 열원",
					)}{" "}
					· {z.copies} × {(1600 / z.copies).toFixed(0)} cm²
				</p>
				<p>
					{l(
						"Liquid in return lines",
						"回液管工質",
						"戻り管の液量",
						"회수관 내 액체",
					)}{" "}
					· {(z.liquid * 1000).toFixed(1)} g
				</p>
				<table style={{ minWidth: 0 }}>
					<thead>
						<tr>
							<th>{l("Environment", "環境", "環境", "환경")}</th>
							<th>kW</th>
							<th>÷ 100 μm</th>
							<th>÷ 2 μm</th>
						</tr>
					</thead>
					<tbody>
						{z.watts.map((w, i) => (
							<tr key={names[i]}>
								<th>{names[i]}</th>
								<td>{(w / 1000).toFixed(3)}</td>
								<td>{(w / base.watts[i]).toFixed(3)}×</td>
								<td>{(w / rows.uniform.watts[i]).toFixed(3)}×</td>
							</tr>
						))}
					</tbody>
				</table>
				<p>
					<a href="#paper">{l("Paper", "論述", "論文", "논문")} §4.11 ↗</a>
				</p>
			</details>
		);
	}
	return (
		<>
			<h3>4.11　{title}</h3>
			<p>{note}</p>
			<p>
				{l(
					"For k independent loops, each evaporator has length 1/k m and area 0.16/k m². Dividing flow and channel width by k preserves collection velocity at fixed total flow. We solve one loop and multiply its net power and local mass by k. Shared hardware is counted once.",
					"設 k 組獨立迴路，各蒸發器長 1/k m、面積 0.16/k m²。固定總流量時，流量與流道總寬同步除以 k，集汽速度不變。單迴路淨功率與局部質量乘 k，共用硬體計一次。",
					"独立した k 回路に対し各蒸発器の長さは1/k m、面積は0.16/k m²。流量と流路幅をともに k で割るため総流量一定なら集気速度は同じ。単回路の正味出力と局所質量を k 倍し、共用機器は一度だけ加算する。",
					"독립 회로 k개에서 각 증발기의 길이는 1/k m, 면적은 0.16/k m²이다. 총 유량이 일정하면 유량과 유로 폭을 함께 k로 나누므로 집기 속도가 유지된다. 단일 회로 순출력과 국부 질량에 k를 곱하고 공유 장치는 한 번만 더한다.",
				)}
			</p>
			<table>
				<caption>
					{l("Table 14", "表十四", "表14", "표 14")} · {minimum}
				</caption>
				<thead>
					<tr>
						<th>{l("Configuration", "配置", "構成", "구성")}</th>
						<th>{loops}</th>
						<th>kg</th>
						<th>{l("Sun", "日照", "日照", "일조")} kW</th>
						<th>×</th>
					</tr>
				</thead>
				<tbody>
					{keys.map((k) => {
						const a = rows[k];
						return (
							<tr key={k}>
								<th>{labels[k]}</th>
								<td>{a.copies}</td>
								<td>{a.total.toFixed(4)}</td>
								<td>{(a.watts[2] / 1000).toFixed(3)}</td>
								<td>{a.gain.toFixed(3)}×</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<p>
				{l(
					"Only the wall profile changes between rows 1 and 3. Tapering adds 7.5 W in sunlight at a cost of 3.84 g. The last four rows hold panel geometry fixed. Eight loops save 155.8 g over one. The leading design leaves 2.75 g for unmodeled parts.",
					"首列與第三列只改變管壁厚度分布。漸薄管在日照下多排 7.5 W，也多重 3.84 g。末四列固定面板幾何，八迴路較單迴路減重 155.8 g。首列方案只剩 2.75 g 可供未建模零件使用。",
					"1行目と3行目は管壁分布のみ異なる。テーパー化で日照時7.5 W増え、質量は3.84 g増す。末尾4行は同一パネルで、8回路は単回路より155.8 g軽い。首位案の余裕は2.75 gのみ。",
					"첫 행과 셋째 행은 관벽 두께 분포만 다르다. 점감관은 일조 시 7.5 W를 더 방출하고 3.84 g 더 무겁다. 마지막 네 행은 패널이 동일하며 8회로가 단일 회로보다 155.8 g 가볍다. 첫 설계의 질량 여유는 2.75 g이다.",
				)}{" "}
				<a href="https://github.com/VaderChen/BioRad/blob/main/research/COLONY.md">
					{l("Methods", "計算方法", "計算方法", "계산 방법")} ↗
				</a>
			</p>
		</>
	);
}
