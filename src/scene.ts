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
	const { faces, stems } = geometry(p);
	const copper = new T.MeshStandardMaterial({
		color: 0xff9349,
		metalness: 0.45,
		roughness: 0.36,
		emissive: 0x6d2711,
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
	["#73efdb", "#27baac", "#10737b", "#4bd6c4", "#1198a8"].forEach((c, i) => {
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
			ctx.lineTo(x + (p.tree ? 98 : 0), y);
		}
	ctx.stroke();
	const map = new T.CanvasTexture(tex);
	map.colorSpace = T.SRGBColorSpace;
	const fin = new T.MeshStandardMaterial({
		map,
		roughness: 0.5,
		metalness: 0.12,
	});
	const shape = new T.Shape();
	if (p.tree) shape.absellipse(0, 0, 1, 1, 0, Math.PI * 2, false, 0);
	else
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
	for (const f of faces) {
		const mesh = new T.Mesh(geo, fin);
		mesh.scale.set(f.a, f.b, thickness);
		mesh.setRotationFromMatrix(
			new T.Matrix4().makeBasis(
				new T.Vector3(...f.u),
				new T.Vector3(...f.v),
				new T.Vector3(...f.n),
			),
		);
		mesh.position.set(...f.c);
		group.add(mesh);
	}
	world.add(new T.AmbientLight(0xd6faff, 1.05));
	for (const x of [-1, 1]) {
		const light = new T.DirectionalLight(
			x === 1 ? 0xfff5dc : 0x99eaff,
			x === 1 ? 2.3 : 1.35,
		);
		light.position.set(x, 1, 0.65);
		world.add(light);
	}
	const bounds = new T.Box3().setFromObject(group),
		center = bounds.getCenter(new T.Vector3());
	const size = bounds.getSize(new T.Vector3());
	for (const child of group.children) child.position.sub(center);
	if (p.tree) {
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
		render([x, y, z]: number[]) {
			const w = canvas.clientWidth,
				h = canvas.clientHeight;
			renderer.setSize(w, h, false);
			const span = Math.max(size.y + 0.5, ((size.x + 0.3) * h) / w, 1) / z;
			camera.top = span / 2;
			camera.bottom = -span / 2;
			camera.right = (span * w) / h / 2;
			camera.left = -camera.right;
			camera.updateProjectionMatrix();
			group.rotation.set(y, x, 0);
			renderer.render(world, camera);
		},
		dispose() {
			group.traverse((o) => {
				if (o instanceof T.Mesh) {
					o.geometry.dispose();
					o.material.dispose();
				}
			});
			map.dispose();
			renderer.dispose();
		},
	};
}
