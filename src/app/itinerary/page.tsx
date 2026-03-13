"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DaySection from "@/components/day-section";
import {
  Compass,
  ArrowLeft,
  MapPin,
  Calendar,
  Lightbulb,
  Share2,
  Download,
  Wallet,
  Thermometer,
  Backpack,
  Sun,
  Camera,
  UtensilsCrossed,
  Plane,
  ArrowRight,
} from "lucide-react";
import type { Itinerary } from "@/types/itinerary";

export default function ItineraryPage() {
  const router = useRouter();
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [activeDay, setActiveDay] = useState(1);

  useEffect(() => {
    const stored = sessionStorage.getItem("itinerary");
    if (stored) {
      try {
        setItinerary(JSON.parse(stored));
      } catch {
        router.push("/");
      }
    } else {
      router.push("/");
    }
  }, [router]);

  if (!itinerary) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Compass className="h-6 w-6 animate-spin" />
          <span>加载行程中...</span>
        </div>
      </div>
    );
  }

  const dailyCost = itinerary.dailyPlans.reduce(
    (acc, d) => acc + (d.cost?.total || 0),
    0
  );
  const travelCostNum = itinerary.travelSegment?.cost
    ? parseInt(itinerary.travelSegment.cost.replace(/[^\d]/g, "")) || 0
    : 0;
  const totalCost = dailyCost + travelCostNum;
  const totalAttractions = itinerary.dailyPlans.reduce(
    (acc, d) =>
      acc + d.activities.filter((a) => a.type === "attraction").length,
    0
  );
  const totalFood = itinerary.dailyPlans.reduce(
    (acc, d) => acc + d.activities.filter((a) => a.type === "food").length,
    0
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Compass className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">行迹</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="mr-1.5 h-4 w-4" />
              分享
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-1.5 h-4 w-4" />
              导出
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          {/* Main Content */}
          <div className="space-y-8">
            {/* Trip Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border bg-gradient-to-br from-primary/5 via-white to-accent/5 p-6"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-2xl text-primary-foreground shadow-lg">
                  <MapPin className="h-7 w-7" />
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold sm:text-3xl">
                    {itinerary.destination} · {itinerary.totalDays}日深度游
                  </h1>
                  <p className="mt-2 text-muted-foreground leading-relaxed">
                    {itinerary.summary}
                  </p>
                  {/* Quick Info Badges */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {itinerary.bestSeason && (
                      <Badge variant="outline" className="gap-1 bg-white/60">
                        <Sun className="h-3 w-3 text-amber-500" />
                        {itinerary.bestSeason}
                      </Badge>
                    )}
                    {itinerary.avgTemp && (
                      <Badge variant="outline" className="gap-1 bg-white/60">
                        <Thermometer className="h-3 w-3 text-red-400" />
                        {itinerary.avgTemp}
                      </Badge>
                    )}
                    {itinerary.totalBudget && (
                      <Badge variant="outline" className="gap-1 bg-white/60">
                        <Wallet className="h-3 w-3 text-emerald-500" />
                        ¥{itinerary.totalBudget.min}-{itinerary.totalBudget.max}/人
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Travel Segment */}
            {itinerary.travelSegment && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border bg-gradient-to-r from-blue-50 to-sky-50 p-5"
              >
                <h3 className="flex items-center gap-2 font-bold text-blue-700">
                  <Plane className="h-5 w-5" />
                  城际交通方案
                </h3>
                <div className="mt-3 flex items-center gap-3">
                  <div className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold shadow-sm">
                    {itinerary.travelSegment.from}
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <ArrowRight className="h-4 w-4 text-blue-400" />
                    <span className="text-[10px] text-blue-500 font-medium">
                      {itinerary.travelSegment.duration}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold shadow-sm">
                    {itinerary.travelSegment.to}
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p><span className="font-medium text-foreground">方式：</span>{itinerary.travelSegment.mode}</p>
                  <p><span className="font-medium text-foreground">费用：</span>{itinerary.travelSegment.cost}</p>
                  <p><span className="font-medium text-foreground">建议：</span>{itinerary.travelSegment.tip}</p>
                </div>
              </motion.div>
            )}

            {/* Day Navigation */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {itinerary.dailyPlans.map((plan) => (
                <button
                  key={plan.day}
                  onClick={() => setActiveDay(plan.day)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                    activeDay === plan.day
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                >
                  {plan.themeEmoji && (
                    <span className="text-base">{plan.themeEmoji}</span>
                  )}
                  Day {plan.day}
                </button>
              ))}
              <button
                onClick={() => setActiveDay(0)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  activeDay === 0
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted hover:bg-muted/80"
                }`}
              >
                全部行程
              </button>
            </div>

            <Separator />

            {/* Day Plans */}
            <div className="space-y-10">
              {itinerary.dailyPlans
                .filter((plan) => activeDay === 0 || plan.day === activeDay)
                .map((plan) => (
                  <DaySection key={plan.day} plan={plan} />
                ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Budget Overview */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm"
            >
              <h3 className="flex items-center gap-2 font-bold">
                <Wallet className="h-5 w-5 text-emerald-500" />
                预算概览
              </h3>
              <div className="mt-3 text-center">
                <div className="text-3xl font-bold text-emerald-600">
                  ¥{totalCost || (itinerary.totalBudget?.min || "—")}
                </div>
                <div className="text-xs text-muted-foreground">预估总花费/人</div>
              </div>
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                {dailyCost > 0 && (
                  <div className="flex justify-between">
                    <span>行程花费</span>
                    <span>¥{dailyCost}</span>
                  </div>
                )}
                {travelCostNum > 0 && (
                  <div className="flex justify-between">
                    <span>城际交通（含往返）</span>
                    <span>¥{travelCostNum}</span>
                  </div>
                )}
              </div>
              {itinerary.totalBudget && itinerary.totalBudget.min > 0 && (
                <div className="mt-2 text-center text-xs text-muted-foreground">
                  参考范围 ¥{itinerary.totalBudget.min} - ¥{itinerary.totalBudget.max}
                </div>
              )}
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <h3 className="font-bold">行程数据</h3>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-blue-50 p-2.5">
                  <Camera className="mx-auto h-4 w-4 text-blue-500" />
                  <div className="mt-1 text-lg font-bold text-blue-600">
                    {totalAttractions}
                  </div>
                  <div className="text-[10px] text-muted-foreground">景点</div>
                </div>
                <div className="rounded-xl bg-orange-50 p-2.5">
                  <UtensilsCrossed className="mx-auto h-4 w-4 text-orange-500" />
                  <div className="mt-1 text-lg font-bold text-orange-600">
                    {totalFood}
                  </div>
                  <div className="text-[10px] text-muted-foreground">美食</div>
                </div>
                <div className="rounded-xl bg-purple-50 p-2.5">
                  <Calendar className="mx-auto h-4 w-4 text-purple-500" />
                  <div className="mt-1 text-lg font-bold text-purple-600">
                    {itinerary.totalDays}
                  </div>
                  <div className="text-[10px] text-muted-foreground">天数</div>
                </div>
              </div>
            </motion.div>

            {/* Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <h3 className="flex items-center gap-2 font-bold">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                本地人贴士
              </h3>
              <div className="mt-3 space-y-2">
                {(itinerary.tips || []).map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-lg bg-amber-50/80 px-3 py-2 text-[13px]"
                  >
                    <span className="mt-0.5 shrink-0 text-amber-500 font-bold text-xs">
                      {idx + 1}
                    </span>
                    <span className="text-muted-foreground leading-relaxed">{tip}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Packing List */}
            {itinerary.packingList && itinerary.packingList.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="rounded-2xl border bg-white p-5 shadow-sm"
              >
                <h3 className="flex items-center gap-2 font-bold">
                  <Backpack className="h-5 w-5 text-indigo-500" />
                  行李清单
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {itinerary.packingList.map((item, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="bg-indigo-50/50 text-xs"
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Regenerate */}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push("/")}
            >
              重新规划行程
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
