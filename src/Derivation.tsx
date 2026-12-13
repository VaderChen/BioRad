import { FormMath } from "./FormMath";
import { Fibers } from "./Fibers";
import type { fiberDefaults } from "./model";
import { Properties } from "./MaterialPanel";
import { labels } from "./materials";
import { useState } from "react";
import { View } from "./view";
import {
	geometry,
	coatings,
	type Config,
	type simulate,
	type V,
} from "./model";
export const tabs = [
	"Demo|Math & physics|Trace a 3D surface from its generating equations to the simulated power.|Selected leaf|The amber leaf uses the same coordinates as the ray solver. Indices start at zero.|Golden-angle branching|Branch path|Leaf surface|Direct radiation|The area integral covers both faces. F is the area-weighted fraction of rays reaching space. Each leaf casts 256 cosine-weighted rays.|Run the simulation in Demo to substitute the current results.|A geometric construction and a direct radiation estimate. Mechanical strength and thermal conduction of the tree remain unverified.|Source code|Branch|Root joint|Center|Unobstructed rays|A flat panel has two unobstructed faces.",
	"演示|數學與物理|從生成公式追溯 3D 表面的位置、面積與散熱功率。|選取葉片|琥珀色葉片與射線求解器共用同一組座標。葉片與分枝編號從 0 開始。|黃金角葉序|枝段路徑|葉片表面|直接輻射|面積為正反兩面的積分。F 是依面積加權的深空可視率。每片葉以餘弦分布發射 256 條射線。|請回演示頁執行模擬，再查看當前數值。|本頁驗算幾何與直接輻射。樹形的結構強度與導熱性能仍待驗證。|原始碼|分枝|接點|中心|逃逸射線|平板正反兩面均無遮蔽。",
	"デモ|数学と物理|生成式から3D座標、面積、放熱量を確認します。|葉を選択|琥珀色の葉は光線計算と同じ座標です。葉と枝の番号は0から始まります。|黄金角と葉序|枝の経路|葉の表面|直接放射|両面の積分面積を使います。Fは面積加重の可視率です。各葉から余弦分布で256本の光線を出します。|デモで計算を実行してください。|幾何と直接放射の計算です。樹形の強度と熱伝導は未検証です。|ソースコード|枝|接点|中心|脱出光線|平板の両面には遮蔽がありません。",
	"시연|수학과 물리|생성식부터 3D 좌표, 면적과 방열량까지 확인합니다.|잎 선택|호박색 잎은 광선 계산과 같은 좌표를 사용합니다. 잎과 가지 번호는 0부터 시작합니다.|황금각과 잎차례|가지 경로|잎 표면|직접 복사|양면 면적을 적분합니다. F는 면적 가중 가시율입니다. 잎마다 코사인 분포로 광선 256개를 방출합니다.|시연에서 계산을 실행하세요.|기하와 직접 복사 계산입니다. 나무의 구조 강도 및 열전도는 검증되지 않았습니다.|소스 코드|가지|접점|중심|탈출 광선|평판 양면은 가려지지 않습니다.",
].map((s) => s.split("|"));
const fmt = (x: number) => x.toFixed(5);
const vec = (v: V) => "(" + v.map(fmt).join(", ") + ")";
export function Derivation({
	p,
	t,
	lang,
	result: r,
	fibers,
}: {
	p: Config;
	t: string[];
	lang: number;
	result?: ReturnType<typeof simulate>;
	fibers: typeof fiberDefaults;
}) {
	const [leaf, pick] = useState(0);
	const { faces } = geometry(p);
	const l = tabs[lang],
		f = faces[leaf],
		tr = f.trace;
	const wing = p.tree && p.form === 8;
	const eps = coatings[p.material];
	return (
		<div className="proof">
			<div className="workspace">
				<View p={p} t={t} highlight={p.tree && !wing ? leaf : -1} />
				<aside>
					{wing ? (
						<>
							<h2>{t[4]}</h2>
							<p>{t[66]}</p>
							<code>
								B = 1 m　 L = 0.24 m　 A = 4BL = 0.96 m²
								<br />h = {p.depthMM} mm　 N = {p.bays}　 w = {p.rib} μm
								<br />
								t(x) = 10 + 390(1 − x/L)⁴ μm
								<br />
								Aₓ = 2Bt + (N + 1)w(h − 2t)
								<br />
								Gₓ = k Aₓ / (2 Δx)
								<br />
								Gᵥ = k (N + 1)w Δx / (h − t)
							</code>
							{r?.screen && (
								<>
									<h2>{t[65]}</h2>
									<output>
										{r.screen.ok ? t[67] : t[68]} ·{" "}
										{(100 * r.screen.usage).toFixed(2)}%
									</output>
									<code>
										σ = {(r.screen.stress / 1e6).toFixed(3)} MPa
										<br />δ = {(r.screen.sag * 1000).toFixed(3)} mm
									</code>
								</>
							)}
						</>
					) : tr ? (
						<>
							<h2>
								{l[3]} #{leaf}
							</h2>
							<input
								type="range"
								min="0"
								max={faces.length - 1}
								aria-label={l[3]}
								value={leaf}
								onChange={(e) => pick(+e.target.value)}
							/>
							<p>{l[4]}</p>
							<div>
								{l[13]} i = {tr.i} · j = {tr.j} / {tr.steps} · s = {tr.side}
							</div>
							<div>
								{l[14]} J (m)<code>{vec(tr.joint)}</code>
							</div>
							<div>
								{l[15]} C (m)<code>{vec(f.c)}</code>
							</div>
							<code>
								u = {vec(f.u)}
								<br />v = {vec(f.v)}
								<br />n = {vec(f.n)}
							</code>
							<div>
								a = {fmt(f.a)} m · b = {fmt(f.b)} m
							</div>
							{r && (
								<div>
									{l[16]}
									<output>{r.clearCounts[leaf]} / 256</output>
								</div>
							)}
						</>
					) : (
						<>
							<h2>{t[5]}</h2>
							<p>{l[17]}</p>
							<code>
								A = 2wh = 2 × {p.width / 100} × {p.height / 100} m²
								<br />F = 1
							</code>
						</>
					)}
					<a
						href={
							"https://github.com/VaderChen/BioRad/blob/main/src/" +
							(wing ? "elytron" : p.tree && p.form >= 4 ? "botany" : "model") +
							".ts"
						}
					>
						{l[12]} ↗
					</a>
					<a href="https://github.com/VaderChen/BioRad/blob/main/REFERENCES.md">
						{t[46]} ↗
					</a>
				</aside>
			</div>
			{p.tree && p.form >= 4 ? (
				<FormMath p={p} f={f} t={t} count={faces.length} />
			) : (
				tr && (
					<>
						{p.form === 3 ? (
							<>
								<section>
									<h2>01　{t[4]}</h2>
									<code>
										B → B₋ B₊　 D = {p.depth}　 N = 2ᴰ = {faces.length}
										<br />λ = {p.shrink / 100}　 Lₖ = 0.5 λᵏ m　 rₖ = 0.024 ×
										2^(−k/2) m<br />π rₖ² = 2π rₖ₊₁²　 θ = 0.58 rad
										<br />i = {tr.i}　 b₁…bᴰ ={" "}
										{tr.i.toString(2).padStart(p.depth, "0")}　 sₖ = 2bₖ − 1
									</code>
								</section>
								<section>
									<h2>02　{l[6]}</h2>
									<code>
										e₁ = x̂　 e₂ = ẑ　 eₖ₊₂ = eₖ
										<br />
										J₀ = (0,0.5,0) m　 Jₖ = Jₖ₋₁ + Lₖ (sₖ cos θ eₖ + sin θ ŷ)
										<br />φ = atan2(Jₓ, Jᵧ) = {fmt(tr.phi)} rad　 u = (sin φ,
										cos φ, 0)　 v = (0,0,1)　 n = u × v
									</code>
								</section>
							</>
						) : p.form ? (
							<>
								<section>
									<h2>01　{t[4]}</h2>
									<code>
										N = {faces.length}　 Ω = {p.form === 1 ? "2π" : "π"}
										<br />
										φᵢ = (i + 0.5) Ω/N {p.form === 2 ? "− π" : ""} ={" "}
										{fmt(tr.phi)} rad
										<br />
										Jᵢ = 0.108 (cos φᵢ, 0, sin φᵢ) m
									</code>
								</section>
								<section>
									<h2>02　{l[6]}</h2>
									<code>
										θ = {p.inclination}° = {fmt(tr.slope)} rad
										<br />u = (cos θ cos φᵢ, sin θ, cos θ sin φᵢ)
										<br />v = (−sin φᵢ, 0, cos φᵢ)　 n = u × v
									</code>
								</section>
							</>
						) : (
							<>
								<section>
									<h2>01　{l[5]}</h2>
									<code>
										N = 3 × {p.levels} = {3 * p.levels}　 f = i / (N − 1) ={" "}
										{fmt(tr.i / (p.levels * 3 - 1))}
										<br />
										φᵢ = 0.12 + i π(3 − √5) = {fmt(tr.phi)} rad　 Δφ ≈ 137.508°
										<br />
										Pᵢ = (0.026 sin(0.61i), 0.28 + 0.119i, 0.023 sin(0.86i)) m
									</code>
								</section>
								<section>
									<h2>02　{l[6]}</h2>
									<code>
										M = round(8 − 5 f¹·⁷) = {tr.steps}　 q = j / M ={" "}
										{fmt(tr.j / tr.steps)}
										<br />
										θⱼ = 0.08 + 0.55 f² + 0.69 q² = {fmt(tr.slope)} rad
										<br />
										dⱼ = (cos θⱼ cos φᵢ, sin θⱼ, cos θⱼ sin φᵢ)
										<br />
										J₀ = Pᵢ　 Jⱼ = Jⱼ₋₁ + 0.157 dⱼ = {vec(tr.joint)} m
									</code>
								</section>
							</>
						)}
						<section>
							<h2>03　{l[7]}</h2>
							<code>
								{p.form ? (
									<>a = {fmt(f.a)} m　 b = 0.39a</>
								) : (
									<>
										β = {tr.side ? p.angle : 0}°　 τ = 0.24 + 0.16 sin(i + 0.8j)
										<br />e = (−sin φᵢ, 0, cos φᵢ)　 k = s ≠ 0 ? s : 1<br />w =
										k e cos τ − (dⱼ × e) sin τ　 u = dⱼ cos β + w sin β<br />h =
										dⱼ × w　 γ = 0.35 sin(3i + j + s) + 0.22
										<br />v = (h × u) cos γ + h sin γ　 n = u × v<br />a ={" "}
										{p.size / 200} (0.77 + 0.23 sin πq)(1 − 0.16f) m　 b = 0.39a
									</>
								)}
								<br />C = {p.form === 3 ? "Jᴰ" : p.form ? "Jᵢ" : "Jⱼ"} + (a +
								0.029) u = {vec(f.c)} m<br />X = C + ax u + by v ± 0.001 n　 x²
								+ |y| ≤ 1<br />
								Aₗ = 2ab ∫₋₁¹ 2(1 − x²) dx = 16ab / 3 ={" "}
								{fmt((16 * f.a * f.b) / 3)} m²
							</code>
						</section>
					</>
				)
			)}
			<section>
				<h2>
					{tr ? "04" : "01"}　{l[8]}
				</h2>
				<p>{tr ? l[9] : l[17]}</p>
				<code>
					{tr && (
						<>
							A = Σ Aₗ　 F = Σ(Aₗ Nₗ / 256) / A<br />
						</>
					)}
					Q = ε σ A F (T⁴ − T₀⁴)　 σ = 5.670374419 × 10⁻⁸ W m⁻² K⁻⁴
					<br />
					{r ? (
						<>
							A F = {fmt(r.area)} × {fmt(r.visibility)} ≈ {fmt(r.effective)} m²
							<br />Q = {eps} × σ × {fmt(r.effective)} × ({p.temp}⁴ − 2.725⁴) ≈{" "}
							{r.power.toFixed(3)} W
						</>
					) : (
						l[10]
					)}
				</code>
				<p>{l[11]}</p>
			</section>
			<section>
				<h2>{labels[lang][2]}</h2>
				<Properties lang={lang} p={p} />
				<code>
					Gᵢ = k Aᵢ / Lᵢ　 m = ρV + 0.05 A　 C = ρVcₚ
					<br />
					Σⱼ Gᵢⱼ(Tⱼ − Tᵢ) = ε σ Aᵢ Fᵢ (Tᵢ⁴ − T₀⁴)
					<br />
					{r && (
						<>
							Q = {r.network.watts.toFixed(4)} W　 Q/m ={" "}
							{r.network.specific.toFixed(4)} W/kg
							<br />
							Q[{leaf}] = {r.network.leafWatts[leaf].toFixed(5)} W　 |ΔQ| ={" "}
							{r.network.residual.toExponential(2)} W
						</>
					)}
				</code>
			</section>
			{p.tree && !wing && !f.needle && (
				<Fibers lang={lang} p={p} config={fibers} mass={r?.network.mass} />
			)}
		</div>
	);
}
