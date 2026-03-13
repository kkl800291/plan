import { NextRequest } from "next/server";
import type { TravelPreferences } from "@/types/itinerary";

const BUDGET_MAP: Record<string, string> = {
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

  const travelModeMap: Record<string, string> = {
    flight: "飞机",
    train: "高铁/火车",
    drive: "自驾",
    flexible: "不限（推荐最优方案）",
  };

  const modeStr = travelModeMap[prefs.travelMode] || "不限";

  return `你是${prefs.destination}本地旅行达人。为用户生成完整${days}天行程（必须生成${days}天，每天都要有完整活动安排）。

需求：出发城市${prefs.departureCity || "未指定"}，目的地${prefs.destination}，${modeStr}，${prefs.startDate}至${prefs.endDate}共${days}天，${prefs.travelers}人，${BUDGET_MAP[prefs.budget]}，偏好：${interests || "无"}

【极其重要】交通时间必须占用行程天数：
- 如果从${prefs.departureCity || "出发地"}到${prefs.destination}需要较长时间（如飞机3小时以上、高铁5小时以上、自驾8小时以上），第1天的上午/大部分时间应安排为"出发→抵达"，下午或晚上才开始游玩
- 如果是超长距离（如自驾需要1-2天），则第1天甚至第2天都应该是赶路日，途中可安排沿途景点
- 最后一天也要预留返程时间，不要安排满
- travelSegment的费用必须包含在totalBudget中（往返）

严格返回纯JSON（无markdown包裹）：
{"destination":"${prefs.destination}","totalDays":${days},"summary":"50字行程亮点","bestSeason":"最佳季节","avgTemp":"气温范围","travelSegment":{"from":"${prefs.departureCity || "出发地"}","to":"${prefs.destination}","mode":"具体航班号/车次","duration":"耗时","cost":"价格","tip":"购票建议"},"tips":["5条本地人实用建议"],"packingList":["5项必带物品"],"totalBudget":{"min":0,"max":0,"currency":"CNY"},"dailyPlans":[每天一个对象，共${days}天]}

dailyPlan对象：{"day":1,"date":"${prefs.startDate}","theme":"4字主题","themeEmoji":"emoji","cost":{"food":0,"attraction":0,"transport":0,"hotel":0,"total":0},"activities":[5-6个活动]}

activity对象：{"id":"d1a1","time":"08:30","title":"具体店名","description":"为什么值得去","highlight":"最打动人的细节","whyRecommend":"推荐理由（必填，说明为什么选这里而不是其他类似地方）","caveat":"该地方的明显缺点或注意事项（如有，如：旺季排队严重/商业化较重/价格偏贵。没有缺点可不填）","location":"区域","address":"街道地址","duration":"游玩时长","type":"food/attraction/transport/hotel/activity","rating":4.5,"openTime":"营业时间","bestTime":"最佳时段","mustTry":["具体菜名或看点"],"insiderTip":"本地人技巧","transitFrom":"从上一站到这里怎么走","cost":"人均费用","costDetail":"费用明细","bookingTip":"预约建议","tags":["标签"],"coordinates":{"lat":0,"lng":0}}

关键要求：
1. 必须生成完整${days}天行程，dailyPlans数组必须有${days}个元素
2. whyRecommend必填，说明推荐理由
3. caveat：如果该地方有明显缺点（商业化/排队长/性价比低等），如实告知用户，把决策权交给用户
4. 第一天考虑到达时间，最后一天预留返程
5. 餐厅写具体店名和2-3个菜名，景点写具体看点
6. transitFrom写清交通方式和耗时
7. 至少30%是小众但高质量的推荐
8. tags用2-3个标签描述特色`;
}

export async function POST(req: NextRequest) {
  try {
    const prefs: TravelPreferences = await req.json();

    const apiKey = process.env.AI_API_KEY;
    const apiBase =
      process.env.AI_API_BASE || "https://api.deepseek.com/v1";
    const model = process.env.AI_MODEL || "deepseek-chat";

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "未配置 AI API Key" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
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
        max_tokens: 16000,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI API error:", errText);
      return new Response(
        JSON.stringify({ error: "AI 服务调用失败" }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data: ")) continue;
              const data = trimmed.slice(6);
              if (data === "[DONE]") {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                continue;
              }
              try {
                const json = JSON.parse(data);
                const content = json.choices?.[0]?.delta?.content || "";
                if (content) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                  );
                }
              } catch {
                // skip malformed chunks
              }
            }
          }
        } catch (err) {
          console.error("Stream error:", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Stream error:", error);
    return new Response(
      JSON.stringify({ error: "行程生成失败" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
