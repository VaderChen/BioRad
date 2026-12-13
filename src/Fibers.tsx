import { Sprout } from "lucide-react";
import { metals } from "./materials";
import {
	geometry,
	fiberEstimate,
	type fiberDefaults,
	type Config,
} from "./model";
const words = [
	"Leaf microfibers|Number density|Length|Diameter|Added area|Added mass|Pitch|Fiber count|Both faces, square array. Geometric estimate only. Fiber conduction and mutual shading are excluded from the power calculation.|Total area|Mass with fibers|Cross section",
	"葉片細絨毛|面密度|長度|直徑|新增幾何面積|新增質量|中心距|估計根數|雙面方陣，僅估算幾何與質量。散熱結果尚未計入絨毛導熱與相互遮蔽。|總幾何面積|含絨毛質量|局部剖面",
	"葉の微細繊維|面密度|長さ|直径|追加面積|追加質量|間隔|推定本数|両面の正方配列。形状と質量の推定です。放熱量は繊維の伝導と相互遮蔽を含みません。|総面積|繊維込みの質量|断面",
	"잎 미세 섬유|면밀도|길이|직경|추가 면적|추가 질량|간격|섬유 수|양면 정사각 배열의 기하 및 질량 추정입니다. 섬유 전도 및 상호 차폐는 방열량에 포함되지 않습니다.|총면적|섬유 포함 질량|단면",
].map((s) => s.split("|"));
type Settings = typeof fiberDefaults;
export function Fibers({
	lang,
	p,
	config,
	onChange,
	mass,
}: {
	lang: number;
	p: Config;
	config: Settings;
	onChange?: (s: Settings) => void;
	mass?: number;
}) {
	const l = words[lang];
	const area = geometry(p).faces.reduce((a, f) => a + (16 * f.a * f.b) / 3, 0);
	const r = fiberEstimate(area, p.metal, config);
	const spacing = r.pitchUm ?? 1000;
	const scale = 120 / Math.max(1100, config.length);
	const count = config.density
		? Math.floor((264 / scale - config.diameter) / spacing) + 1
		: 0;
	return (
		<section className="results fibers">
			<h2>
				<Sprout />
				{l[0]} · {metals[p.metal].name}
			</h2>
			<div className="fiberGrid">
				{onChange ? (
					<div>
						{(["density", "length", "diameter"] as const).map((key, i) => (
							<label key={key}>
								{l[i + 1]}
								<output>
									{config[key]} {i ? "μm" : "/ mm²"}
								</output>
								<input
									type="range"
									id={"fiber-" + key}
									min={i ? 1 : 0}
									max={
										[
											Math.min(
												400,
												Math.ceil((1000 / config.diameter) ** 2) - 1,
											),
											3000,
											config.density
												? Math.min(200, Math.ceil(spacing) - 1)
												: 200,
										][i]
									}
									value={config[key]}
									onChange={(e) =>
										onChange({ ...config, [key]: e.target.valueAsNumber })
									}
								/>
							</label>
						))}
					</div>
				) : (
					<code>
						η = {config.density} mm⁻²　 L = {config.length} μm　 D ={" "}
						{config.diameter} μm
						<br />N ≈ 10⁶ η A　 p = 1000 / √η μm
						<br />
						ΔA = N π D L × 10⁻¹² m²
						<br />
						Δm = ρ N π D² L / 4 × 10⁻¹⁸ kg
					</code>
				)}
				<div>
					<svg viewBox="0 0 284 146" role="img" aria-label={l[11]}>
						<title>{l[11]}</title>
						<rect x="6" y="129" width="272" height="9" fill="#526970" />
						{Array.from(
							{ length: count },
							(_, i) => 142 + (i - (count - 1) / 2) * spacing * scale,
						).map((x) => (
							<rect
								key={x}
								x={x - (config.diameter * scale) / 2}
								y={129 - config.length * scale}
								width={config.diameter * scale}
								height={config.length * scale}
								fill="#5be0bd"
							/>
						))}
					</svg>
				</div>
				<div>
					<p>
						{l[6]} · {r.pitchUm?.toFixed(2) ?? "—"} μm
					</p>
					<p>
						{l[7]} · {Math.round(r.count).toLocaleString()}
					</p>
					<p>
						{l[9]} · {r.totalArea.toFixed(4)} m²
					</p>
					<p>
						{l[10]} · {mass ? (mass + r.extraMass).toFixed(5) : "—"} kg
					</p>
				</div>
			</div>
			<b>
				{l[4]} +{r.extraArea.toFixed(5)} m²　{l[5]} +
				{(r.extraMass * 1000).toFixed(4)} g
			</b>
			<p>{l[8]}</p>
		</section>
	);
}
