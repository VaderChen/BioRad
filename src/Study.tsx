import { rootLabel } from "./root";
import type { evaluate } from "./elytron";
import { useState, useEffect } from "react";
import { Scale, Download } from "lucide-react";
import type { study } from "./benchmark";
const labels = [
	"Legacy fin study|Deep space|Eclipse|Sunlit orbit|Aged coating|Uniform fin|Leaf taper|Equal mass|Specific power gain|Equal mass gain|10× target|Upper bound|A separate {T} study of two fins on one rail. Includes metal, rail and coating mass. Steady conduction and radiation with a 6 g bending screen. Scenario inputs are illustrative.|Root → tip|Bending|Deflection|Methods|Computing…|Download|Target outside this envelope|Temperature along the fin",
	"早期雙鰭片對照|深空|地影|軌道日照|塗層劣化|等厚鰭片|仿葉漸薄|等質量漸薄|比散熱功率倍數|等質量功率倍數|10 倍目標|理論上限|獨立的 {T} 雙鰭片試算，質量含金屬、導熱座與塗層。求解穩態導熱與輻射，另以 6 g 檢查彎曲。環境為假設情境。|根部 → 末端|彎曲應力|撓度|計算方法|計算中…|下載|此配置的理論上限低於目標|沿鰭片的溫度",
	"従来のフィン比較|深宇宙|食|日照|塗膜劣化|等厚フィン|葉型テーパー|同質量|比放熱量の倍率|同質量の倍率|10倍の目標|理論上限|独立した{T}の二枚フィン計算。金属、支持部、塗膜の質量を含みます。定常伝導・放射と6 gの曲げを計算。環境は仮定値です。|根元 → 先端|曲げ応力|たわみ|計算方法|計算中…|保存|目標はこの条件の上限を超えます|フィン温度分布",
	"기존 핀 비교|심우주|지구 그림자|일조 궤도|코팅 열화|균일 핀|잎형 테이퍼|동일 질량|비방열량 배율|동일 질량 배율|10배 목표|이론적 상한|별도의 {T} 이중 핀 계산입니다. 금속, 레일 및 코팅 질량을 포함합니다. 정상 전도 및 복사와 6 g 굽힘을 계산합니다. 환경은 가정값입니다.|뿌리 → 끝|굽힘 응력|처짐|계산 방법|계산 중…|저장|목표가 이 조건의 상한을 초과합니다|핀 온도 분포",
].map((s) => s.split("|"));
export function Study({
	lang,
	metal,
	source,
}: {
	source: number;
	lang: number;
	metal: number;
}) {
	const l = labels[lang];
	const [index, select] = useState(0),
		[snapshot, set] = useState<
			ReturnType<typeof study> & { comparison: ReturnType<typeof evaluate> }
		>();
	const result = snapshot?.spec.source === source ? snapshot : undefined;
	useEffect(() => {
		const worker = new Worker(new URL("./study.worker.ts", import.meta.url), {
			type: "module",
		});
		worker.onmessage = (e) => set(e.data);
		worker.postMessage([index, metal, source]);
		return () => worker.terminate();
	}, [index, metal, source]);
	return (
		<section className="results study" id="benchmark">
			<h2>
				<Scale />
				{l[0]}
				<select
					aria-label={l[0]}
					value={index}
					onChange={(e) => {
						set(undefined);
						select(+e.target.value);
					}}
				>
					{l.slice(1, 5).map((name, i) => (
						<option key={name} value={i}>
							{name}
						</option>
					))}
				</select>
			</h2>
			<p>{l[12].replace("{T}", rootLabel(source))}</p>
			{!result ? (
				l[17]
			) : (
				<>
					<div className="metrics">
						{[
							result.ratio,
							result.equalRatio,
							result.target,
							result.upperRatio,
						].map((n, i) => (
							<div key={l[i + 8]}>
								{l[i + 8]}
								<b>
									{i === 2 ? n.toFixed(0) : n.toFixed(3)}{" "}
									<small>{i === 2 ? "W/kg" : "×"}</small>
								</b>
							</div>
						))}
					</div>
					<div className="scroll">
						<table>
							<thead>
								<tr>
									{[
										result.spec.name,
										l[13] + " (mm)",
										"kg",
										"W",
										"W/kg",
										l[14] + " (MPa)",
										l[15] + " (mm)",
										l[20] + " (K)",
									].map((h) => (
										<th key={h}>{h}</th>
									))}
								</tr>
							</thead>
							<tbody>
								{[result.base, result.best, result.equal].map((row, i) => (
									<tr key={l[5 + i]}>
										<th>{l[5 + i]}</th>
										<td>
											{(row.root * 1000).toFixed(1)} →{" "}
											{(row.tip * 1000).toFixed(1)}
										</td>
										<td>{row.mass.toFixed(4)}</td>
										<td>{row.watts.toFixed(2)}</td>
										<td>{row.specific.toFixed(2)}</td>
										<td>{(row.stress / 1e6).toFixed(2)}</td>
										<td>{(row.sag * 1000).toFixed(2)}</td>
										<td>
											<svg viewBox="0 0 96 36" aria-hidden="true">
												<polyline
													points={row.profile
														.map((t, j) => j + "," + (source - t) * 0.29)
														.join(" ")}
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
												/>
											</svg>
											{source.toFixed(2)} → {row.tipK.toFixed(1)}
										</td>
									</tr>
								))}
								<tr>
									<th>
										{["Elytron", "鞘翅", "鞘翅", "딱지날개"][lang]}
										{result.comparison.ok ? "" : " ⚠"}
									</th>
									<td>0.40 → 0.01</td>
									<td>{result.comparison.mass.toFixed(4)}</td>
									<td>{result.comparison.watts.toFixed(2)}</td>
									<td>{result.comparison.specific.toFixed(2)}</td>
									<td>{(result.comparison.stress / 1e6).toFixed(2)}</td>
									<td>{(result.comparison.sag * 1e3).toFixed(2)}</td>
									<td>
										{source.toFixed(2)} →{" "}
										{result.comparison.frontTip.toFixed(1)} /{" "}
										{result.comparison.backTip.toFixed(1)}
									</td>
								</tr>
							</tbody>
						</table>
					</div>
					<p>
						{
							[
								"Elytron reference · thickness per skin · 250 bays",
								"鞘翅參考設計・單側殼厚・250 格",
								"鞘翅の基準・片面厚・250 区画",
								"딱지날개 기준 · 한 면 두께 · 250칸",
							][lang]
						}{" "}
						· {(result.comparison.specific / result.base.specific).toFixed(3)}×
						W/kg · 6 g {result.comparison.ok ? "✓" : "⚠"}
					</p>
					{result.upperRatio < result.stages[0].gain && (
						<p>
							{l[19]} · {result.ceiling.toFixed(1)} W · ≤{" "}
							{(result.maxMass * 1000).toFixed(2)} g
						</p>
					)}
					<details>
						<summary>
							{
								[
									"Performance targets",
									"分階段目標",
									"段階別目標",
									"단계별 목표",
								][lang]
							}{" "}
							· {result.stages.map((x) => x.gain).join(" / ")}×
						</summary>
						{result.stages.map((x) => (
							<p key={x.gain}>
								{x.gain}× · {x.target.toFixed(1)} W/kg · ≤{" "}
								{(1000 * x.maxMass).toFixed(2)} g
							</p>
						))}
					</details>
					<div className="links">
						<a href="https://github.com/VaderChen/BioRad/blob/main/BENCHMARK.md">
							{l[16]} ↗
						</a>
						<a
							download="BioRad-study.json"
							href={
								"data:application/json;charset=utf-8," +
								encodeURIComponent(JSON.stringify(result, null, 2))
							}
						>
							<Download />
							{l[18]} JSON
						</a>
					</div>
				</>
			)}
		</section>
	);
}
