import xml.etree.ElementTree as ET

tree = ET.parse("coverage.cobertura.xml")
root = tree.getroot()

print(f"Overall Coverage: {float(root.attrib['line-rate']) * 100:.2f}%")
print("-" * 50)

for pkg in root.findall(".//package"):
    pkg_name = pkg.attrib["name"]
    pkg_rate = float(pkg.attrib["line-rate"]) * 100
    print(f"Package: {pkg_name} ({pkg_rate:.2f}%)")
    
    for cls in pkg.findall(".//class"):
        cls_name = cls.attrib["name"]
        cls_rate = float(cls.attrib["line-rate"]) * 100
        if cls_rate > 0:
            print(f"  - {cls_name}: {cls_rate:.2f}%")
