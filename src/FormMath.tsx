import type { Config, Face } from "./model";
export function FormMath({
	p,
	f,
	t,
	count,
}: {
	p: Config;
	f: Face;
	t: string[];
	count: number;
}) {
	const tr = f.trace;
	if (!tr) return null;
	return (
		<>
			<section>
				<h2>01　{t[4]}</h2>
				<code>
					N = {count}　 i = {tr.i}　 j = {tr.j}
					<br />
					{p.form === 4 || p.form === 6 ? (
						<>
							{"f = (i + 0.5) / N"}　 φ = iπ(3 − √5) = {tr.phi.toFixed(5)} rad
							<br />
							{p.form === 4
								? "θ = 0.15 + 1.17f　 R = 0.049 m　 H = 0.005 N m"
								: "θ = asin(0.93(2f − 1))　 R = 0.039 m　 H = 0.10 m"}
							<br />J = (R cos φ, Hf, R sin φ)　 u = (cos θ cos φ, sin θ, cos θ
							sin φ)　 v = (−sin φ,0,cos φ)
						</>
					) : p.form === 5 ? (
						<>
							P = {p.levels + 2}　 f = i/(P−1)　 M = round(8 − 5f²)　 q = j/M　
							k = {tr.phi}
							<br />J = (0, 0.12 + 0.11i, 0) + 0.038j (k cos 0.34, sin 0.34, 0)
							<br />θ = 0.34 + 1.12s　 u = (k cos θ, sin θ, 0)　 v = (−k sin θ,
							cos θ, 0)
						</>
					) : p.form === 7 ? (
						<>
							D = {p.depth}　 N = 2ᴰ　 Ω = 2.32 rad　 φ = Ω ((i + 0.5)/N − 0.5)
							<br />u = (sin φ, cos φ, 0)　 v = (cos φ, −sin φ, 0)　 J =
							(0,0.13,0) + 0.04 D u<br />
							rⱼ = 0.009 × 2^(−j/2) m
						</>
					) : (
						<>
							P = {2 * p.levels}　 f = (i + 0.5)/P　 θ = {p.tilt}°<br />M =
							round(1 + 3 sin(πf)^0.45 + 2f − 2 exp(−(f−0.47)²/0.012))
							<br />J = (s(0.053j − 0.015 + 0.012(i mod 2)), 0.15 + 0.055i, 0)
							<br />u = (0, −cos θ, sin θ)　 v = (1,0,0)
						</>
					)}
				</code>
			</section>
			<section>
				<h2>02　{t[37]}</h2>
				<code>
					n = u × v　 L = {p.size * 0.01} m<br />
					{
						[
							"a = L(1 − 0.48f)/2　 b = 0.42a",
							"a = L(1 − 0.4q)/10　 b = 0.31a",
							"a = L/2　 b = D/2",
							"a = L/2　 b = min(0.39a,0.47(0.04D+a)Ω/N)",
							"",
							"a = L/4　 b = 0.46a",
						][p.form - 4]
					}
					<br />C = J + (a +{" "}
					{p.form === 5 ? 0.006 : p.form === 6 ? 0.012 : 0.009})u　 a ={" "}
					{f.a.toFixed(6)} m　 b = {f.b.toFixed(6)} m
				</code>
			</section>
			<section>
				<h2>03　{t[20]}</h2>
				<code>
					{f.needle ? (
						<>
							X = C + s u + b(v cos ψ + n sin ψ)　 |s| ≤ a<br />A = 4πab + πb² ={" "}
							{(Math.PI * f.b * (4 * f.a + f.b)).toFixed(7)} m²
						</>
					) : (
						<>
							X = C + ax u + by v ± 0.001 n　 x² + |y| ≤ 1<br />A = 16ab / 3 ={" "}
							{((16 * f.a * f.b) / 3).toFixed(7)} m²
						</>
					)}
				</code>
			</section>
		</>
	);
}
