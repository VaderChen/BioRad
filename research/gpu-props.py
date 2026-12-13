"""丙酮飽和物性，溫度範圍包含冷端 13 K 裕量。"""
from props import saturation
import json

print(json.dumps([saturation(c + 273.15) for c in range(41, 73)], indent=2))
