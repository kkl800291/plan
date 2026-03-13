"use client";

import { motion } from "framer-motion";
import { Calendar, Wallet, UtensilsCrossed, Camera, Bus, Hotel } from "lucide-react";
import ActivityCard from "@/components/activity-card";
import type { DayPlan } from "@/types/itinerary";

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`;
  } catch {
    return dateStr;
  }
}

function CostBar({ plan }: { plan: DayPlan }) {
  if (!plan.cost || !plan.cost.total) return null;
  const items = [
    { label: "餐饮", value: plan.cost.food, icon: UtensilsCrossed, color: "bg-orange-400" },
    { label: "景点", value: plan.cost.attraction, icon: Camera, color: "bg-blue-400" },
    { label: "交通", value: plan.cost.transport, icon: Bus, color: "bg-slate-400" },
    { label: "住宿", value: plan.cost.hotel, icon: Hotel, color: "bg-purple-400" },
  ].filter((i) => i.value > 0);

  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/60 px-3 py-2 text-xs ring-1 ring-black/5">
      <Wallet className="h-3.5 w-3.5 text-amber-500 shrink-0" />
      <div className="flex flex-1 items-center gap-2 flex-wrap">
        {items.map((item) => (
          <span key={item.label} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-full ${item.color}`} />
            <span className="text-muted-foreground">
              {item.label} ¥{item.value}
            </span>
          </span>
        ))}
      </div>
      <span className="font-bold text-foreground">合计 ¥{plan.cost.total}</span>
    </div>
  );
}

export default function DaySection({ plan }: { plan: DayPlan }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Day Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg">
          {plan.themeEmoji || `D${plan.day}`}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold">
              Day {plan.day} · {plan.theme}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(plan.date)}
          </div>
        </div>
      </div>

      {/* Daily Cost Summary */}
      <CostBar plan={plan} />

      {/* Timeline */}
      <div className="relative ml-6 space-y-3 border-l-2 border-primary/20 pl-6">
        {plan.activities.map((activity, idx) => (
          <div key={activity.id || idx} className="relative">
            {/* Timeline dot */}
            <div className="absolute -left-[31px] top-5 h-3 w-3 rounded-full border-2 border-primary bg-white" />
            <ActivityCard activity={activity} index={idx} />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
