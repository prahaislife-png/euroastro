# Generates test/ref.json with Swiss Ephemeris (built-in Moshier ephemeris).
# Dev-time only: Swiss Ephemeris is not a dependency of the app.
import json, random, sys
import swisseph as swe

random.seed(2027)
places = [
    ("Lisbon", 38.7223, -9.1393), ("Reykjavik", 64.1466, -21.9426), ("Athens", 37.9838, 23.7275),
    ("Helsinki", 60.1699, 24.9384), ("Prague", 50.0755, 14.4378), ("Dublin", 53.3498, -6.2603),
    ("Rome", 41.9028, 12.4964), ("Oslo", 59.9139, 10.7522), ("Madrid", 40.4168, -3.7038),
    ("Warsaw", 52.2297, 21.0122), ("Paris", 48.8566, 2.3522), ("Berlin", 52.52, 13.405),
    ("Vienna", 48.2082, 16.3738), ("Stockholm", 59.3293, 18.0686), ("Istanbul", 41.0082, 28.9784),
    ("Edinburgh", 55.9533, -3.1883), ("Valletta", 35.8989, 14.5146), ("Bucharest", 44.4268, 26.1025),
    ("Amsterdam", 52.3676, 4.9041), ("Zurich", 47.3769, 8.5417),
]
bodies = [("sun", swe.SUN), ("moon", swe.MOON), ("mercury", swe.MERCURY), ("venus", swe.VENUS),
          ("mars", swe.MARS), ("jupiter", swe.JUPITER), ("saturn", swe.SATURN), ("uranus", swe.URANUS),
          ("neptune", swe.NEPTUNE), ("pluto", swe.PLUTO)]
out = []
for i, (name, lat, lon) in enumerate(places):
    y = random.randint(1930, 2015); mo = random.randint(1, 12); d = random.randint(1, 28)
    h = random.randint(0, 23); mi = random.randint(0, 59)
    jd = swe.julday(y, mo, d, h + mi / 60.0)
    rec = {"place": name, "lat": lat, "lon": lon,
           "utc": "%04d-%02d-%02dT%02d:%02d:00Z" % (y, mo, d, h, mi), "planets": {}}
    for key, b in bodies:
        xx, _ = swe.calc_ut(jd, b, swe.FLG_MOSEPH | swe.FLG_SPEED)
        rec["planets"][key] = {"lon": xx[0], "lat": xx[1], "speed": xx[3]}
        eq, _ = swe.calc_ut(jd, b, swe.FLG_MOSEPH | swe.FLG_EQUATORIAL)
        rec["planets"][key]["ra"] = eq[0]; rec["planets"][key]["dec"] = eq[1]
    node, _ = swe.calc_ut(jd, swe.MEAN_NODE, swe.FLG_MOSEPH)
    rec["meanNode"] = node[0]
    cusps, ascmc = swe.houses(jd, lat, lon, b"P")
    rec["cusps"] = list(cusps); rec["asc"] = ascmc[0]; rec["mc"] = ascmc[1]
    out.append(rec)
json.dump(out, open(sys.argv[1], "w"), indent=1)
print("wrote", len(out))
