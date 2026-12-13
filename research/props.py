"""以 CoolProp 6.8.0 重建丙酮飽和點。黏度另取 NIST 表 10。"""
import json
from CoolProp.CoolProp import PropsSI


def saturation(t):
    def prop(key, phase=0):
        return PropsSI(key, "T", t, "Q", phase, "Acetone")
    return dict(T=t, pressure=prop("P"), liquid=prop("D"), vapor=prop("D", 1),
                latent=prop("H", 1)-prop("H"), tension=prop("I"))


if __name__ == "__main__":
    print(json.dumps([saturation(t) for t in (340, 345, 350)], indent=2))
