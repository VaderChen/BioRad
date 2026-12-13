import { expect, test } from "vitest";
import { Mesh, Vector3 } from "three";
import { bladeGeometry, placeBlade } from "./scene";
import { geometry, defaults, thickness } from "./model";
test("rendered blade vertices, area and orientation agree with the analytical surface", () => {
	for (const form of [-1, 0, 1, 2, 3, 4, 5, 7, 9]) {
		const tree = form !== -1;
		const geo = bladeGeometry(tree),
			mesh = new Mesh(geo),
			position = geo.attributes.position;
		let area = 0,
			exact = 0,
			maxError = 0;
		for (const f of geometry({ ...defaults, tree, form }).faces) {
			placeBlade(mesh, f);
			mesh.updateMatrix();
			const points = [];
			for (let k = 0; k < position.count; k++) {
				const point = new Vector3()
					.fromBufferAttribute(position, k)
					.applyMatrix4(mesh.matrix);
				points.push(point);
				const m = point.clone().sub(new Vector3(...f.c));
				const x = m.dot(new Vector3(...f.u)) / f.a,
					y = m.dot(new Vector3(...f.v)) / f.b,
					z = m.dot(new Vector3(...f.n));
				maxError = Math.max(
					maxError,
					Math.abs(Math.abs(z) - thickness / 2),
					Math.abs(
						(tree ? x * x + Math.abs(y) : Math.max(Math.abs(x), Math.abs(y))) -
							1,
					),
				);
			}
			for (let k = 0; k < geo.groups[0].count; k += 3) {
				const a = points[k],
					b = points[k + 1],
					c = points[k + 2];
				area += b.sub(a).cross(c.sub(a)).length() / 2;
			}
			exact += f.a * f.b * (tree ? 16 / 3 : 8);
		}
		expect(maxError).toBeLessThan(1e-6);
		expect(Math.abs(area / exact - 1)).toBeLessThan(0.0005);
		geo.dispose();
	}
});
