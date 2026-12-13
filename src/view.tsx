import { scene } from "./scene";
import { useEffect, useRef, useState } from "react";
import { Vector3, Euler } from "three";
import {
	Maximize,
	Minimize,
	RotateCcw,
	Plus,
	Minus,
	Box,
	MousePointer2,
} from "lucide-react";
import { geometry, type Config, type V } from "./model";

function draw(
	canvas: HTMLCanvasElement,
	p: Config,
	[yaw, pitch, zoom]: number[],
	highlight: number,
) {
	const ctx = canvas.getContext("2d")!,
		w = canvas.clientWidth,
		h = canvas.clientHeight,
		d = Math.min(devicePixelRatio, 2);
	canvas.width = w * d;
	canvas.height = h * d;
	ctx.scale(d, d);
	let seed = 123;
	const random = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	for (let i = 0; i < (w * h) / 730; i++) {
		ctx.fillStyle = "rgba(193,226,255," + random() * 0.65 + ")";
		const r = 0.4 + random() * 1.25;
		ctx.fillRect(random() * w, random() * h, r, r);
	}
	const { faces, stems } = geometry(p);
	const extra = p.tree && p.form >= 4;
	const height =
		p.tree && p.form === 8 ? 0 : Math.max(...faces.map((f) => f.c[1] + f.a));
	const span =
		p.tree && p.form === 8
			? 1.2
			: Math.max(height, ...faces.map((f) => 2 * (Math.abs(f.c[0]) + f.a)));
	const radial = p.tree && (p.form === 1 || p.form === 2);
	const scale = extra
		? (zoom * Math.min(w, h)) / (span * 1.2)
		: radial
			? (zoom * Math.min(w, h)) / 0.86
			: p.tree && p.form === 3
				? (zoom * Math.min(w, h)) / 1.85
				: zoom *
					Math.min(w / 3.3, h / (p.tree ? 1.5 + 0.357 * (p.levels - 1) : 2.7));
	const rot = new Euler(
		pitch +
			(extra
				? [0.6, -0.3, -0.12, -0.35, -0.07, -0.23][p.form - 4]
				: radial
					? 0.58
					: 0),
		yaw + (p.tree && p.form === 3 ? 0.69 : 0),
		0,
		"XYZ",
	);
	const vec = (v: V) => new Vector3(...v).applyEuler(rot).multiplyScalar(scale);
	const point = (v: V) =>
		vec([
			v[0],
			v[1] -
				(extra
					? p.form === 6
						? 0.05
						: height / 2
					: radial
						? 0
						: p.tree && p.form === 3
							? 0.7
							: p.tree
								? 0.54 + 0.1785 * (p.levels - 1)
								: 1),
			v[2],
		]).add(new Vector3(w / 2, -h * 0.5, 0));
	const line = (a: Vector3, b: Vector3, color: string, width: number) => {
		ctx.beginPath();
		ctx.moveTo(a.x, -a.y);
		ctx.lineTo(b.x, -b.y);
		ctx.strokeStyle = color;
		ctx.lineWidth = width;
		ctx.stroke();
	};
	const base = point([0, 0, 0]);
	for (const radius of p.tree && !p.form ? [0.25, 0.46, 0.69, 0.71] : []) {
		ctx.beginPath();
		ctx.ellipse(
			base.x,
			-base.y,
			scale * radius,
			scale * radius * Math.max(0.035, Math.abs(Math.sin(pitch))),
			0,
			0,
			Math.PI * 2,
		);
		ctx.strokeStyle = "#57ecd349";
		ctx.lineWidth = 1;
		ctx.stroke();
	}

	ctx.lineCap = "round";
	for (const [from, to, r] of stems.slice(extra ? 0 : 1)) {
		const a = point(from),
			b = point(to);
		for (const [i, color] of ["#9f4926", "#f88940", "#ffd192"].entries())
			line(a, b, color, scale * r * (2 - i * 0.78));
	}
	if (p.tree && !extra) {
		const grad = ctx.createLinearGradient(
			base.x - scale * 0.105,
			0,
			base.x + scale * 0.105,
			0,
		);
		["#713729", "#ffa14f", "#ffce86", "#e66927", "#843c25"].forEach((c, i) => {
			grad.addColorStop(i / 4, c);
		});
		ctx.fillStyle = grad;
		ctx.shadowColor = "#ff8333";
		ctx.shadowBlur = 14;
		ctx.beginPath();
		ctx.roundRect(
			base.x - 0.11 * scale,
			-base.y - 0.035 * scale,
			0.22 * scale,
			0.07 * scale,
			3,
		);
		ctx.fill();
		ctx.shadowBlur = 0;
	}
	const selected = faces[highlight];
	faces.sort((a, b) => point(a.c).z - point(b.c).z);
	for (const face of faces) {
		const c = point(face.c),
			u = vec(face.u).multiplyScalar(face.a),
			v = vec(face.v).multiplyScalar(face.b);
		if (p.tree && p.form === 8) {
			const x = vec([0.5, 0, 0]),
				y = vec([0, 0.12, 0]),
				middle = point([0, Math.sign(face.c[0]) * 0.13, 0]);
			ctx.save();
			ctx.transform(x.x, -x.y, y.x, -y.y, middle.x, -middle.y);
			ctx.fillStyle = "#27998b";
			ctx.fillRect(-1, -1, 2, 2);
			if (face.c[0] > 0)
				for (let i = 0; i <= p.bays / 2; i++) {
					ctx.fillStyle = "#e6b467";
					ctx.fillRect((2 * i) / p.bays, -1, 0.002, 2);
				}
			ctx.restore();
			continue;
		}
		if (face.needle) {
			line(
				c.clone().sub(u),
				c.clone().add(u),
				face === selected ? "#ffc05d" : "#3dc7aa",
				2 * scale * face.b,
			);
			continue;
		}
		ctx.save();
		ctx.transform(u.x, -u.y, v.x, -v.y, c.x, -c.y);
		const g = ctx.createLinearGradient(0, -1, 0, 1);
		const near = c.z > 0;
		const colors = near
			? ["#8fffe4", "#30ddba", "#129f94", "#54edd3", "#0da098"]
			: ["#73eced", "#17acba", "#11677d", "#2cc0cb", "#0e7f94"];
		colors.forEach((color, i) => {
			g.addColorStop([0, 0.46, 0.5, 0.54, 1][i], color);
		});
		ctx.fillStyle = face === selected ? "#ffc05d" : g;
		ctx.beginPath();
		if (p.tree) {
			ctx.moveTo(-1, 0);
			ctx.quadraticCurveTo(0, 2, 1, 0);
			ctx.quadraticCurveTo(0, -2, -1, 0);
		} else ctx.rect(-1, -1, 2, 2);
		ctx.fill();
		ctx.clip();
		ctx.strokeStyle = "#bdfff977";
		ctx.lineWidth = p.tree ? 0.016 : 0.003;
		ctx.beginPath();
		ctx.moveTo(-1, 0);
		ctx.lineTo(1, 0);
		for (let j = -10; j < 11; j++) {
			for (const k of [-1, 1]) {
				ctx.moveTo(j / 11, 0);
				ctx.lineTo(j / 11 + (p.tree ? 0.4 : 0), k);
			}
		}
		ctx.stroke();
		ctx.restore();
	}
	const origin = new Vector3(46, -h + 44, 0);
	ctx.font = "11px monospace";
	for (const [i, key] of ["X", "Y", "Z"].entries()) {
		const color = ["#ff897d", "#69ecc3", "#64acff"][i],
			end = vec([+(i === 0), +(i === 1), +(i === 2)])
				.normalize()
				.multiplyScalar(i === 2 ? 46 : 25)
				.add(origin);
		line(origin, end, color, 1.6);
		ctx.fillStyle = color;
		ctx.fillText(key, end.x - 3, -end.y + (i === 1 ? -4 : 12));
	}
}
const home = [0.12, 0.4, 1];
export function View({
	p,
	t,
	highlight = -1,
}: {
	p: Config;
	t: string[];
	highlight?: number;
}) {
	const ref = useRef<HTMLCanvasElement>(null),
		[angle, set] = useState(home),
		[full, expand] = useState(false);
	const engine = useRef<ReturnType<typeof scene>>(null);
	useEffect(() => {
		engine.current = scene(ref.current!, p);
		return () => engine.current?.dispose();
	}, [p]);
	useEffect(() => {
		const el = ref.current!;
		const obs = new ResizeObserver(() => {
			if (engine.current) engine.current.render(angle, highlight);
			else draw(el, p, angle, highlight);
		});
		obs.observe(el);
		const exit = (e: KeyboardEvent) => {
			if (e.key === "Escape") expand(false);
		};
		window.addEventListener("keydown", exit);
		return () => {
			obs.disconnect();
			window.removeEventListener("keydown", exit);
		};
	}, [p, angle, highlight]);
	function move(dx: number, dy: number, z = 1) {
		set(([x, y, s]) => [x + dx, y + dy, Math.max(0.45, Math.min(4, s * z))]);
	}
	return (
		<section className={full ? "view full" : "view"}>
			<canvas
				ref={ref}
				tabIndex={0}
				aria-label={t[16]}
				onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
				onPointerMove={(e) => {
					if (e.currentTarget.hasPointerCapture(e.pointerId))
						move(e.movementX * 0.009, e.movementY * 0.009);
				}}
				onKeyDown={(e) => {
					if (e.key.startsWith("Arrow")) {
						e.preventDefault();
						move(
							e.key === "ArrowLeft" ? -0.1 : e.key === "ArrowRight" ? 0.1 : 0,
							e.key === "ArrowUp" ? -0.1 : e.key === "ArrowDown" ? 0.1 : 0,
						);
					}
				}}
			/>
			<div className="viewTitle">
				<Box />
				{p.tree ? t[4] : t[5]}
			</div>
			<div className="tools">
				{[Plus, Minus, RotateCcw, full ? Minimize : Maximize].map((Icon, i) => (
					<button
						type="button"
						key={t[i + 26]}
						title={t[i + 26]}
						onClick={() =>
							[
								() => move(0, 0, 1.2),
								() => move(0, 0, 1 / 1.2),
								() => set(home),
								() => expand(!full),
							][i]()
						}
					>
						<Icon />
					</button>
				))}
			</div>
			{p.tree && p.form === 8 && (
				<div className="cut">
					<span>
						{t[62]} {p.rib} μm　{t[63]} {p.depthMM} mm
					</span>
					<svg role="img" viewBox={`0 0 ${3000 / p.bays} ${p.depthMM}`}>
						<title>{t[66]}</title>
						{[0, p.depthMM - 0.4].map((z) => (
							<rect
								key={z}
								width={3000 / p.bays}
								height={0.4}
								y={z}
								fill="#45cebb"
							/>
						))}
						{[0, 1, 2, 3].map((j) => (
							<rect
								key={j}
								x={(j * (1000 - p.rib / 1000)) / p.bays}
								width={p.rib / 1000}
								y={0.4}
								height={p.depthMM - 0.8}
								fill="#ffbe73"
								stroke="#ffbe73"
								strokeWidth=".5"
								vectorEffect="non-scaling-stroke"
							/>
						))}
					</svg>
					<span>x = 0　↔ {((1000 - p.rib / 1000) / p.bays).toFixed(2)} mm</span>
				</div>
			)}
			<small className="hint">
				<MousePointer2 />
				{t[16]}
			</small>
		</section>
	);
}
