import { shellScene } from "./shellScene";
import * as T from "three";
import { geometry, thickness, type Config } from "./model";

export function scene(canvas: HTMLCanvasElement, p: Config) {
	if (!canvas.getContext("webgl2", { alpha: true, antialias: true }))
		return null;
	const renderer = new T.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
	});
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	const world = new T.Scene(),
		group = new T.Group();
	world.add(group);
	const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 40);
	camera.position.z = 10;
	const { faces, stems, sandwich } = geometry(p);
	if (sandwich) shellScene(group, sandwich);
	const copper = new T.MeshStandardMaterial({
		color: 0xdba66d,
		metalness: 0.55,
		roughness: 0.36,
		emissive: 0x281809,
	});
	for (const [start, end, r] of stems) {
		const a = new T.Vector3(...start),
			b = new T.Vector3(...end);
		const tube = new T.Mesh(
			new T.CylinderGeometry(r, r, a.distanceTo(b), 24),
			copper,
		);
		tube.position.lerpVectors(a, b, 0.5);
		tube.quaternion.setFromUnitVectors(
			new T.Vector3(0, 1, 0),
			b.sub(a).normalize(),
		);
		group.add(tube);
	}
	const tex = document.createElement("canvas");
	tex.width = 512;
	tex.height = 160;
	const ctx = tex.getContext("2d")!;
	const g = ctx.createLinearGradient(0, 0, 0, 160);
	(p.tree && p.form === 9
		? ["#8b9cec", "#2482c9", "#072e67", "#50d4ec", "#3750bb"]
		: ["#67d9ac", "#169c8d", "#0b675e", "#43cea6", "#138578"]
	).forEach((c, i) => {
		g.addColorStop([0, 0.45, 0.5, 0.54, 1][i], c);
	});
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 512, 160);
	ctx.strokeStyle = "#d9fffb80";
	ctx.lineWidth = 1.6;
	ctx.beginPath();
	ctx.moveTo(0, 80);
	ctx.lineTo(512, 80);
	for (let x = -80; x <= 512; x += 22)
		for (const y of [0, 160]) {
			ctx.moveTo(x, 80);
			ctx.lineTo(x + (p.tree ? 146 : 0), y);
		}
	ctx.stroke();
	if (p.tree) {
		ctx.lineWidth = 3;
		ctx.strokeStyle = "#ccf8c099";
		ctx.beginPath();
		ctx.moveTo(0, 80);
		ctx.lineTo(510, 80);
		ctx.stroke();
	}
	const map = new T.CanvasTexture(tex);
	map.colorSpace = T.SRGBColorSpace;
	const fin = new T.MeshStandardMaterial({
		map,
		roughness: 0.5,
		metalness: 0.12,
	});
	const geo =
		p.tree && p.form === 6
			? new T.CylinderGeometry(1, 1, 2, 32).rotateZ(-Math.PI / 2)
			: bladeGeometry(p.tree);
	const blades: T.Mesh[] = [];
	const amber = new T.MeshBasicMaterial({
		color: 0xffbf4a,
		depthTest: false,
		transparent: true,
		opacity: 0.96,
	});
	for (const f of sandwich ? [] : faces) {
		const mesh = new T.Mesh(geo, fin);
		placeBlade(mesh, f);
		blades.push(mesh);
		group.add(mesh);
	}
	world.add(new T.AmbientLight(0xd6faff, 0.82));
	for (const x of [-1, 1]) {
		const light = new T.DirectionalLight(
			x === 1 ? 0xfff5dc : 0x99eaff,
			x === 1 ? 2.9 : 1.55,
		);
		light.position.set(x, 1, 0.65);
		world.add(light);
	}
	const rim = new T.DirectionalLight(0xabeaff, 1.75);
	rim.position.set(0.4, 0.5, -1);
	world.add(rim);
	const bounds = new T.Box3().setFromObject(group),
		center = bounds.getCenter(new T.Vector3());
	const size = bounds.getSize(new T.Vector3());
	for (const child of group.children) child.position.sub(center);
	if (p.tree && !p.form) {
		for (const r of [0.28, 0.5, 0.73, 0.745]) {
			const ring = new T.Mesh(
				new T.RingGeometry(r, r + 0.004, 128),
				new T.MeshBasicMaterial({
					color: 0x66e9d4,
					side: T.DoubleSide,
					transparent: true,
					opacity: 0.34,
				}),
			);
			ring.rotation.x = -Math.PI / 2;
			ring.position.y = -center.y - 0.036;
			group.add(ring);
		}
	}
	return {
		render([x, y, z]: number[], highlight: number) {
			blades.forEach((mesh, i) => {
				mesh.material = i === highlight ? amber : fin;
				mesh.renderOrder = i === highlight ? 2 : 0;
			});
			const w = canvas.clientWidth,
				h = canvas.clientHeight;
			renderer.setSize(w, h, false);
			const span =
				(p.tree && p.form >= 4
					? Math.max(size.y, size.z, size.x * 0.65, (size.x * h) / w) * 1.28
					: p.tree && p.form && p.form !== 3
						? Math.max(0.86, (0.83 * h) / w)
						: Math.max(size.y + 0.5, ((size.x + 0.3) * h) / w, 1)) / z;
			camera.top = span / 2;
			camera.bottom = -span / 2;
			camera.right = (span * w) / h / 2;
			camera.left = -camera.right;
			camera.updateProjectionMatrix();
			group.rotation.set(
				y +
					(p.tree && p.form >= 4
						? [0.6, -0.3, -0.12, -0.35, -0.07, -0.23][p.form - 4]
						: p.tree && p.form && p.form !== 3
							? 0.58
							: 0),
				x + (p.tree && p.form === 3 ? 0.69 : p.tree && p.form === 8 ? 0.35 : 0),
				0,
			);
			renderer.render(world, camera);
		},
		dispose() {
			group.traverse((o) => {
				if (o instanceof T.Mesh) {
					if (o instanceof T.InstancedMesh) o.dispose();
					o.geometry.dispose();
					o.material.dispose();
				}
			});
			geo.dispose();
			copper.dispose();
			map.dispose();
			amber.dispose();
			fin.dispose();
			renderer.dispose();
		},
	};
}

export function bladeGeometry(tree: boolean) {
	const shape = new T.Shape();
	if (tree) {
		shape.moveTo(-1, 0);
		shape.quadraticCurveTo(0, 2, 1, 0);
		shape.quadraticCurveTo(0, -2, -1, 0);
	} else
		shape.setFromPoints([
			new T.Vector2(-1, -1),
			new T.Vector2(1, -1),
			new T.Vector2(1, 1),
			new T.Vector2(-1, 1),
		]);
	const geo = new T.ExtrudeGeometry(shape, {
		depth: 1,
		bevelEnabled: false,
		curveSegments: 48,
	});
	geo.translate(0, 0, -0.5);
	const uv = geo.attributes.uv;
	for (let i = 0; i < uv.count; i++)
		uv.setXY(i, (uv.getX(i) + 1) / 2, (uv.getY(i) + 1) / 2);
	return geo;
}
export function placeBlade(mesh: T.Mesh, f: import("./model").Face) {
	mesh.scale.set(f.a, f.b, f.needle ? f.b : thickness);
	mesh.setRotationFromMatrix(
		new T.Matrix4().makeBasis(
			new T.Vector3(...f.u),
			new T.Vector3(...f.v),
			new T.Vector3(...f.n),
		),
	);
	mesh.position.set(...f.c);
}
