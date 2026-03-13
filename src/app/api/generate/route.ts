import { NextRequest, NextResponse } from "next/server";
import type { TravelPreferences, Itinerary } from "@/types/itinerary";

const BUDGET_MAP = {
  economy: "经济实惠，尽量控制花费",
  moderate: "中等消费，注重品质和体验的平衡",
  luxury: "高端奢华，追求最好的体验",
};

const INTEREST_MAP: Record<string, string> = {
  nature: "自然风光",
  culture: "历史文化",
  food: "美食探店",
  shopping: "购物休闲",
  family: "亲子乐园",
  adventure: "户外探险",
  photography: "摄影打卡",
  temple: "寺庙祈福",
  beach: "海滨度假",
  nightlife: "夜生活",
};

function buildPrompt(prefs: TravelPreferences): string {
  const days = Math.max(
    1,
    Math.ceil(
      (new Date(prefs.endDate).getTime() -
        new Date(prefs.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const interests = prefs.interests
    .map((i) => INTEREST_MAP[i] || i)
    .join("、");

  return `你是一位在${prefs.destination}生活多年的本地旅行达人兼专业规划师。你不推荐"所有游客都知道的常规玩法"，而是结合本地人视角，给出**有信息增量**的行程。

用户需求：
- 目的地：${prefs.destination}
- 出发日期：${prefs.startDate}，返回日期：${prefs.endDate}，共${days}天
- 出行人数：${prefs.travelers}人
- 预算档位：${BUDGET_MAP[prefs.budget]}
- 旅行偏好：${interests || "无特殊偏好"}

请严格返回以下JSON格式（纯JSON，无markdown包裹，无多余文字）：

{
  "destination": "${prefs.destination}",
  "totalDays": ${days},
  "summary": "60字以内的行程亮点概述，突出这次行程的独特之处",
  "bestSeason": "最佳旅行季节",
  "avgTemp": "出行期间大致气温范围",
  "tips": [
    "当地人才知道的实用建议（至少5条，涵盖交通/支付/安全/文化禁忌/省钱技巧）"
  ],
  "packingList": ["根据目的地和季节推荐的必带物品，5-8项"],
  "totalBudget": { "min": 2000, "max": 3500, "currency": "CNY" },
  "dailyPlans": [
    {
      "day": 1,
      "date": "${prefs.startDate}",
      "theme": "简短主题4-6字",
      "themeEmoji": "一个代表主题的emoji",
      "cost": {
        "food": 200,
        "attraction": 150,
        "transport": 80,
        "hotel": 400,
        "total": 830
      },
      "activities": [
        {
          "id": "d1a1",
          "time": "08:30",
          "title": "具体店名/景点名（不要泛称）",
          "description": "一句话说明这个地方为什么值得去",
          "highlight": "这个地方最打动人的一个细节或体验",
          "location": "所在区域/商圈",
          "address": "具体街道地址",
          "duration": "建议游玩时长",
          "type": "food",
          "rating": 4.7,
          "openTime": "营业/开放时间",
          "bestTime": "最佳到访时段（如：避开人流的时间）",
          "mustTry": ["具体菜名/必看项目1", "具体菜名/必看项目2"],
          "insiderTip": "只有本地人才知道的小秘密或省钱/省时技巧",
          "transitFrom": "从上一个点怎么到这里（打车X分钟约X元/地铁X号线X站）",
          "cost": "人均XX元",
          "costDetail": "门票XX+餐饮XX",
          "bookingTip": "是否需要预约/购票渠道推荐/排队建议",
          "tags": ["标签1", "标签2"],
          "coordinates": { "lat": 30.0, "lng": 120.0 }
        }
      ]
    }
  ]
}

核心要求（严格遵守）：
1. **具体到店名**：餐厅要写具体店名（如"外婆家湖滨银泰店"），景点要区分具体入口或区域
2. **信息增量**：每个活动的 insiderTip 必须是真正有用的本地信息，而非"记得带水"这种废话
3. **必点/必看**：餐厅写2-3个具体菜名，景点写2-3个具体看点
4. **交通衔接**：transitFrom 要写清楚从上一个点到这里的具体方式和耗时
5. **评分真实**：rating 参考大众点评/携程评分，范围3.5-5.0
6. **费用明细**：cost 和 costDetail 要具体到人均，不要写"免费-几十元"这种模糊表述
7. **时间合理**：考虑排队时间、交通时间，不要安排太紧凑
8. **每天5-7个活动**：包含早/中/晚餐、2-3个景点/活动、交通衔接
9. **经纬度准确**：coordinates 使用真实经纬度（GCJ-02坐标系）
10. **预算拆解**：每天的 cost 对象要合理估算各项花费
11. **小众推荐**：至少30%的推荐是非热门但高质量的地方
12. **tags标签**：2-4个标签描述特色（如"网红打卡""百年老店""本地人常去""性价比高"）`;
}

export async function POST(req: NextRequest) {
  try {
    const prefs: TravelPreferences = await req.json();

    const apiKey = process.env.AI_API_KEY;
    const apiBase =
      process.env.AI_API_BASE || "https://api.deepseek.com/v1";
    const model = process.env.AI_MODEL || "deepseek-chat";

    if (!apiKey) {
      return NextResponse.json(
        { error: "未配置 AI API Key，请在 .env.local 中设置 AI_API_KEY" },
        { status: 500 }
      );
    }

    const prompt = buildPrompt(prefs);

    const response = await fetch(`${apiBase}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "你是一位资深本地旅行达人，擅长给出有信息增量的旅行建议——具体到店名、菜名、最佳时段、本地人技巧。你只返回纯JSON，绝不包含markdown格式或额外文字。JSON中所有字符串值不要包含换行符。",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.75,
        max_tokens: 8000,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI API error:", errText);
      return NextResponse.json(
        { error: "AI 服务调用失败" },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    // Extract JSON from the response (handle potential markdown wrapping)
    let jsonStr = content.trim();
    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const itinerary: Itinerary = JSON.parse(jsonStr);

    return NextResponse.json(itinerary);
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "行程生成失败，请稍后重试" },
      { status: 500 }
    );
  }
}
