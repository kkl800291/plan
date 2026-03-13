import { NextRequest, NextResponse } from "next/server";
import type { TravelPreferences } from "@/types/itinerary";

// Built-in city coordinates (instant lookup, no network dependency)
const KNOWN_CITIES: Record<string, [number, number]> = {
  "北京": [39.9, 116.4], "上海": [31.2, 121.5], "广州": [23.1, 113.3],
  "深圳": [22.5, 114.1], "成都": [30.6, 104.1], "重庆": [29.6, 106.5],
  "杭州": [30.3, 120.2], "武汉": [30.6, 114.3], "西安": [34.3, 108.9],
  "南京": [32.1, 118.8], "长沙": [28.2, 112.9], "郑州": [34.7, 113.7],
  "昆明": [25.0, 102.7], "大理": [25.6, 100.2], "丽江": [26.9, 100.2],
  "拉萨": [29.7, 91.1], "乌鲁木齐": [43.8, 87.6], "哈尔滨": [45.8, 126.5],
  "三亚": [18.3, 109.5], "厦门": [24.5, 118.1], "青岛": [36.1, 120.4],
  "天津": [39.1, 117.2], "苏州": [31.3, 120.6], "沈阳": [41.8, 123.4],
  "贵阳": [26.6, 106.7], "南宁": [22.8, 108.3], "兰州": [36.1, 103.8],
  "银川": [38.5, 106.3], "西宁": [36.6, 101.8], "呼和浩特": [40.8, 111.7],
  "海口": [20.0, 110.4], "福州": [26.1, 119.3], "合肥": [31.8, 117.2],
  "太原": [37.9, 112.5], "济南": [36.7, 117.0], "石家庄": [38.0, 114.5],
  "长春": [43.9, 125.3], "大连": [38.9, 121.6], "桂林": [25.3, 110.3],
  "张家界": [29.1, 110.5], "九寨沟": [33.3, 103.9], "敦煌": [40.1, 94.7],
  "香格里拉": [27.8, 99.7], "稻城": [29.0, 100.3], "泸沽湖": [27.7, 100.8],
  "黄山": [30.1, 118.2], "峨眉山": [29.6, 103.4],
  "东京": [35.7, 139.7], "大阪": [34.7, 135.5], "京都": [35.0, 135.8],
  "首尔": [37.6, 127.0], "釜山": [35.2, 129.1],
  "曼谷": [13.8, 100.5], "清迈": [18.8, 98.9], "普吉": [7.9, 98.4],
  "新加坡": [1.3, 103.8], "吉隆坡": [3.1, 101.7], "河内": [21.0, 105.9],
  "胡志明市": [10.8, 106.6], "马尼拉": [14.6, 121.0],
  "巴厘岛": [-8.3, 115.2], "雅加达": [-6.2, 106.8],
  "伊斯坦布尔": [41.0, 28.9], "迪拜": [25.3, 55.3], "多哈": [25.3, 51.5],
  "巴黎": [48.9, 2.3], "伦敦": [51.5, -0.1], "罗马": [41.9, 12.5],
  "纽约": [40.7, -74.0], "洛杉矶": [34.1, -118.2], "悉尼": [-33.9, 151.2],
  "墨尔本": [-37.8, 145.0], "奥克兰": [-36.9, 174.8],
  "莫斯科": [55.8, 37.6], "圣彼得堡": [59.9, 30.3],
  "开罗": [30.0, 31.2], "内罗毕": [-1.3, 36.8],
  "马尔代夫": [4.2, 73.5], "摩洛哥": [33.6, -7.6],
};

// Runtime cache for Nominatim results
const geoCache: Record<string, [number, number]> = {};

// Region classification for transport feasibility
type Region = "china" | "japan" | "korea" | "sea_island" | "europe" | "americas" | "oceania" | "africa" | "middle_east" | "sea_mainland";

const CITY_REGIONS: Record<string, Region> = {
  // China domestic
  "北京": "china", "上海": "china", "广州": "china", "深圳": "china",
  "成都": "china", "重庆": "china", "杭州": "china", "武汉": "china",
  "西安": "china", "南京": "china", "长沙": "china", "郑州": "china",
  "昆明": "china", "大理": "china", "丽江": "china", "拉萨": "china",
  "乌鲁木齐": "china", "哈尔滨": "china", "三亚": "china", "厦门": "china",
  "青岛": "china", "天津": "china", "苏州": "china", "沈阳": "china",
  "贵阳": "china", "南宁": "china", "兰州": "china", "银川": "china",
  "西宁": "china", "呼和浩特": "china", "海口": "china", "福州": "china",
  "合肥": "china", "太原": "china", "济南": "china", "石家庄": "china",
  "长春": "china", "大连": "china", "桂林": "china", "张家界": "china",
  "九寨沟": "china", "敦煌": "china", "香格里拉": "china", "稻城": "china",
  "泸沽湖": "china", "黄山": "china", "峨眉山": "china",
  // Japan (island)
  "东京": "japan", "大阪": "japan", "京都": "japan",
  // Korea (no land route from China)
  "首尔": "korea", "釜山": "korea",
  // SE Asia mainland (drivable from China in theory)
  "河内": "sea_mainland", "胡志明市": "sea_mainland",
  "曼谷": "sea_mainland", "清迈": "sea_mainland",
  // SE Asia islands
  "新加坡": "sea_island", "吉隆坡": "sea_mainland",
  "普吉": "sea_mainland", "马尼拉": "sea_island",
  "巴厘岛": "sea_island", "雅加达": "sea_island",
  // Middle East
  "伊斯坦布尔": "middle_east", "迪拜": "middle_east", "多哈": "middle_east",
  // Europe
  "巴黎": "europe", "伦敦": "europe", "罗马": "europe",
  "莫斯科": "europe", "圣彼得堡": "europe",
  // Americas
  "纽约": "americas", "洛杉矶": "americas",
  // Oceania
  "悉尼": "oceania", "墨尔本": "oceania", "奥克兰": "oceania",
  // Africa
  "开罗": "africa", "内罗毕": "africa",
  "马尔代夫": "sea_island", "摩洛哥": "africa",
};

function getCityRegion(name: string): Region | null {
  for (const [city, region] of Object.entries(CITY_REGIONS)) {
    if (name.includes(city) || city.includes(name)) return region;
  }
  return null;
}

// Check if a transport mode is physically possible between two regions
function checkModeFeasibility(
  from: Region | null,
  to: Region | null,
  mode: string
): { possible: boolean; reason?: string; suggestMode?: string } {
  if (!from || !to) return { possible: true }; // unknown regions, skip check
  if (from === to) return { possible: true }; // same region, all modes OK

  // Train: only feasible within China
  if (mode === "train") {
    if (from !== "china" || to !== "china") {
      return {
        possible: false,
        reason: "目前没有跨国高铁线路连接这两个城市",
        suggestMode: "飞机",
      };
    }
  }

  // Drive: not possible across oceans or to islands
  if (mode === "drive") {
    const nodriveRegions: Region[] = ["japan", "korea", "sea_island", "americas", "oceania", "africa"];
    if (nodriveRegions.includes(to) || nodriveRegions.includes(from)) {
      return {
        possible: false,
        reason: "这两个城市之间隔海/隔洋，无法自驾到达",
        suggestMode: "飞机",
      };
    }
    // Europe/Middle East from China: technically possible but extremely impractical
    if (from === "china" && ["europe", "middle_east"].includes(to)) {
      return {
        possible: false,
        reason: "跨洲自驾需要多国签证和数周时间，不建议",
        suggestMode: "飞机",
      };
    }
  }

  return { possible: true };
}

function findKnownCity(name: string): [number, number] | null {
  for (const [city, coords] of Object.entries(KNOWN_CITIES)) {
    if (name.includes(city) || city.includes(name)) return coords;
  }
  return null;
}

async function geocodeCity(name: string): Promise<[number, number] | null> {
  // 1. Check built-in list first (instant)
  const known = findKnownCity(name);
  if (known) return known;

  // 2. Check runtime cache
  if (geoCache[name]) return geoCache[name];

  // 3. Fall back to Nominatim API
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}&format=json&limit=1&accept-language=zh`,
      {
        headers: { "User-Agent": "XingjiTravelPlanner/1.0" },
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    if (data.length > 0) {
      const coords: [number, number] = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      geoCache[name] = coords;
      return coords;
    }
  } catch {
    // Network error, timeout, etc.
  }
  return null;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) *
      Math.cos((b[0] * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// Driving distance is typically 1.3x straight-line distance
function drivingDistanceKm(a: [number, number], b: [number, number]): number {
  return haversineKm(a, b) * 1.3;
}

interface PrecheckSuggestion {
  type: string;
  label: string;
  detail: string;
}

export async function POST(req: NextRequest) {
  try {
    const prefs: TravelPreferences = await req.json();

    const days = Math.max(
      1,
      Math.ceil(
        (new Date(prefs.endDate).getTime() -
          new Date(prefs.startDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    );

    if (!prefs.departureCity || !prefs.destination) {
      return NextResponse.json({ feasible: true });
    }

    // Check if transport mode is physically possible between regions
    const fromRegion = getCityRegion(prefs.departureCity);
    const toRegion = getCityRegion(prefs.destination);
    const modeCheck = checkModeFeasibility(fromRegion, toRegion, prefs.travelMode);

    if (!modeCheck.possible) {
      return NextResponse.json({
        feasible: false,
        reason: modeCheck.reason,
        suggestions: [
          {
            type: "changeMode",
            label: `改为${modeCheck.suggestMode || "飞机"}`,
            detail: `建议乘坐${modeCheck.suggestMode || "飞机"}前往${prefs.destination}`,
          },
          {
            type: "changeDest",
            label: "换一个可达的目的地",
            detail: prefs.travelMode === "train"
              ? "高铁目前仅支持国内城市间出行"
              : "自驾需要陆路可通行的目的地",
          },
        ],
      });
    }

    const [fromCoords, toCoords] = await Promise.all([
      geocodeCity(prefs.departureCity),
      geocodeCity(prefs.destination),
    ]);

    // If we can't find either city, skip precheck
    if (!fromCoords || !toCoords) {
      return NextResponse.json({ feasible: true });
    }

    const straightKmRaw = haversineKm(fromCoords, toCoords);

    // Cross-border driving check: if distance > 3000km and mode is drive,
    // or if cities are clearly in different countries (huge distance), flag it
    if (prefs.travelMode === "drive" && straightKmRaw > 3000) {
      return NextResponse.json({
        feasible: false,
        reason: `${prefs.departureCity}到${prefs.destination}直线距离约${Math.round(straightKmRaw)}公里，自驾不现实（可能涉及跨境/跨海）`,
        travelHours: Math.round(straightKmRaw * 1.3 / 80),
        distanceKm: Math.round(straightKmRaw),
        suggestions: [
          { type: "changeMode", label: "改为飞机", detail: `飞机约${Math.round(straightKmRaw / 800 + 3)}小时可达` },
          { type: "changeDest", label: "换一个更近的目的地", detail: `${days}天自驾建议${Math.round(days * 400)}公里以内` },
        ],
      });
    }

    const straightKm = haversineKm(fromCoords, toCoords);
    const driveKm = drivingDistanceKm(fromCoords, toCoords);

    // Calculate travel hours by mode
    let oneWayHours: number;
    let modeLabel: string;

    switch (prefs.travelMode) {
      case "drive":
        oneWayHours = driveKm / 80; // avg 80km/h including rest stops
        modeLabel = "自驾";
        break;
      case "train":
        oneWayHours = straightKm / 250 + 1; // avg 250km/h + 1hr buffer
        modeLabel = "高铁";
        break;
      case "flight":
        oneWayHours = straightKm / 800 + 3; // flight speed + 3hr airport
        modeLabel = "飞机";
        break;
      default: // flexible - use fastest reasonable option
        oneWayHours = Math.min(
          driveKm / 80,
          straightKm / 250 + 1,
          straightKm / 800 + 3
        );
        modeLabel = "最快方式";
        break;
    }

    const roundTripHours = oneWayHours * 2;
    const totalTripHours = days * 24;
    const travelTimeRatio = roundTripHours / totalTripHours;

    // If travel takes more than 60% of total time, it's not feasible
    if (travelTimeRatio > 0.6) {
      const suggestions: PrecheckSuggestion[] = [];

      // Suggest flight if driving/train is too long
      if (prefs.travelMode !== "flight") {
        const flightHours = straightKm / 800 + 3;
        if (flightHours * 2 / totalTripHours < 0.5) {
          suggestions.push({
            type: "changeMode",
            label: "改为飞机",
            detail: `飞机约${Math.round(flightHours)}小时可达，${days}天行程可行`,
          });
        }
      }

      // Suggest extending days
      const minDays = Math.ceil(roundTripHours / 24 / 0.4); // travel should be ≤40%
      suggestions.push({
        type: "extendDays",
        label: `延长至${minDays}天以上`,
        detail: `${modeLabel}往返约需${Math.round(roundTripHours)}小时（${Math.round(roundTripHours / 10)}天），建议至少${minDays}天`,
      });

      // Suggest closer destination
      suggestions.push({
        type: "changeDest",
        label: "换一个更近的目的地",
        detail: `${days}天${modeLabel}建议选择${Math.round(days * 80 * 5)}公里以内的目的地`,
      });

      return NextResponse.json({
        feasible: false,
        reason: `${prefs.departureCity}到${prefs.destination}${modeLabel}单程约${Math.round(oneWayHours)}小时（${Math.round(driveKm)}公里），往返交通占总时长${Math.round(travelTimeRatio * 100)}%，几乎没有游玩时间`,
        travelHours: Math.round(oneWayHours),
        distanceKm: Math.round(driveKm),
        suggestions,
      });
    }

    // Feasible but tight
    if (travelTimeRatio > 0.35) {
      return NextResponse.json({
        feasible: true,
        reason: `提醒：${modeLabel}往返约${Math.round(roundTripHours)}小时，行程会比较紧凑`,
        travelHours: Math.round(oneWayHours),
      });
    }

    return NextResponse.json({ feasible: true });
  } catch {
    return NextResponse.json({ feasible: true });
  }
}
