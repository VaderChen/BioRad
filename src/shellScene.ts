import * as T from "three";
import { section, type Wing } from "./elytron";
import { spec } from "./benchmark";
// Section in the y-z plane, extruded along the rail. Omit half of the
// upper face on one wing for inspection. No material is removed in the solver.
export function shellScene(group: T.Group, w: Wing) {
	const outer = new T.MeshStandardMaterial({
		color: 0x27b3a4,
		metalness: 0.4,
		roughness: 0.34,
		side: T.DoubleSide,
	});
	const ribs = new T.MeshStandardMaterial({
		color: 0xd6a266,
		metalness: 0.36,
		roughness: 0.47,
		side: T.DoubleSide,
	});
	const inner = new T.MeshStandardMaterial({
		color: 0x17475a,
		roughness: 0.65,
		side: T.DoubleSide,
	});
	const rail = new T.Mesh(
		new T.BoxGeometry(spec.width, spec.railWidth, spec.railDepth),
		ribs,
	);
	group.add(rail);
	for (const side of [-1, 1]) {
		function profile(lo: number, hi: number, width: number) {
			const shape = new T.Shape();
			for (const [sign, layer] of [
				[1, lo],
				[-1, hi],
			]) {
				for (let i = 0; i <= 40; i++) {
					const u = sign === 1 ? i / 40 : 1 - i / 40;
					const { gap } = section(w, u);
					const y = side * (spec.railWidth / 2 + u * spec.span);
					const z =
						(Math.sign(layer) * (Math.abs(layer) === 1 ? gap : w.depth)) / 2;
					if (i === 0 && sign === 1) shape.moveTo(y, z);
					else shape.lineTo(y, z);
				}
			}
			shape.closePath();
			const geo = new T.ExtrudeGeometry(shape, {
				depth: width,
				bevelEnabled: false,
			});
			geo.applyMatrix4(
				new T.Matrix4().makeBasis(
					new T.Vector3(0, 1, 0),
					new T.Vector3(0, 0, 1),
					new T.Vector3(1, 0, 0),
				),
			);
			return geo;
		}
		for (const edge of [-1, 1]) {
			const skin = new T.Mesh(
				profile(
					edge,
					2 * edge,
					side === 1 && edge === 1 ? 0.5 * spec.width : spec.width,
				),
				edge < 0 ? inner : outer,
			);
			skin.position.x = -spec.width / 2;
			group.add(skin);
		}
		const webs = new T.InstancedMesh(profile(-1, 1, w.web), ribs, w.bays + 1);
		for (let i = 0; i <= w.bays; i++) {
			const x = -spec.width / 2 + (i * (spec.width - w.web)) / w.bays;
			webs.setMatrixAt(i, new T.Matrix4().makeTranslation(x, 0, 0));
		}
		group.add(webs);
	}
}
