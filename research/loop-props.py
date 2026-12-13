"""共用蒸發器陣列的蒸氣與回流焓，SI。使用 CoolProp 6.8.0。"""
from props import saturation, PropsSI
import json

def point(c):
    t = c + 273.15
    return dict(**saturation(t), hf=PropsSI("H","T",t,"Q",0,"Acetone"))

print(json.dumps([point(c) for c in range(38, 73)], indent=2))
