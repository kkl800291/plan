"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Clock,
  Wallet,
  Camera,
  UtensilsCrossed,
  Bus,
  Hotel,
  Ticket,
  Star,
  Flame,
  Eye,
  CalendarClock,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import type { Activity } from "@/types/itinerary";

const TYPE_CONFIG: Record<
  Activity["type"],
  { icon: typeof MapPin; label: string; color: string; bg: string; accent: string }
> = {
  attraction: {
    icon: Camera,
    label: "景点",
    color: "text-blue-600",
    bg: "bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200/60",
    accent: "bg-blue-500",
  },
  food: {
    icon: UtensilsCrossed,
    label: "美食",
    color: "text-orange-600",
    bg: "bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200/60",
    accent: "bg-orange-500",
  },
  transport: {
    icon: Bus,
    label: "交通",
    color: "text-slate-600",
    bg: "bg-gradient-to-br from-slate-50 to-gray-50 border-slate-200/60",
    accent: "bg-slate-500",
  },
  hotel: {
    icon: Hotel,
    label: "住宿",
    color: "text-purple-600",
    bg: "bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200/60",
    accent: "bg-purple-500",
  },
  activity: {
    icon: Ticket,
    label: "活动",
    color: "text-emerald-600",
    bg: "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/60",
    accent: "bg-emerald-500",
  },
};

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      <Star className="h-3 w-3 fill-current" />
      <span className="text-xs font-bold">{rating.toFixed(1)}</span>
    </span>
  );
}

export default function ActivityCard({
  activity,
  index,
}: {
  activity: Activity;
  index: number;
}) {
  const config = TYPE_CONFIG[activity.type] || TYPE_CONFIG.activity;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={`relative rounded-2xl border p-4 ${config.bg} transition-all hover:shadow-lg hover:-translate-y-0.5`}
    >
      <div className="flex items-start gap-3">
        {/* Time + Icon Column */}
        <div className="flex flex-col items-center gap-1.5 pt-0.5">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5 ${config.color}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-muted-foreground shadow-sm">
            {activity.time}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-foreground text-[15px] leading-tight">
                  {activity.title}
                </h4>
                {activity.rating && <RatingStars rating={activity.rating} />}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {activity.highlight || activity.description}
              </p>
            </div>
          </div>

          {/* Tags */}
          {activity.tags && activity.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {activity.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 bg-white/60 font-normal"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Key Info Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {activity.address && (
              <span className="flex items-center gap-1 col-span-2">
                <MapPin className="h-3 w-3 shrink-0 text-red-400" />
                <span className="truncate">{activity.address}</span>
              </span>
            )}
            {activity.openTime && (
              <span className="flex items-center gap-1">
                <CalendarClock className="h-3 w-3 shrink-0 text-blue-400" />
                {activity.openTime}
              </span>
            )}
            {activity.duration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0 text-green-400" />
                建议 {activity.duration}
              </span>
            )}
            {activity.cost && (
              <span className="flex items-center gap-1">
                <Wallet className="h-3 w-3 shrink-0 text-amber-400" />
                {activity.cost}
                {activity.costDetail && (
                  <span className="text-muted-foreground/60">
                    ({activity.costDetail})
                  </span>
                )}
              </span>
            )}
            {activity.bestTime && (
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3 shrink-0 text-purple-400" />
                {activity.bestTime}
              </span>
            )}
          </div>

          {/* Why Recommend */}
          {activity.whyRecommend && (
            <div className="flex items-start gap-1.5 rounded-xl bg-primary/5 px-3 py-2 ring-1 ring-primary/10">
              <Star className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
              <div className="text-xs">
                <span className="font-semibold text-primary">推荐理由：</span>
                <span className="text-foreground/80">{activity.whyRecommend}</span>
              </div>
            </div>
          )}

          {/* Must-Try Items (for food/attraction) */}
          {activity.mustTry && activity.mustTry.length > 0 && (
            <div className="flex items-start gap-1.5 rounded-xl bg-white/70 px-3 py-2 ring-1 ring-black/5">
              <Flame className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-500" />
              <div className="text-xs">
                <span className="font-semibold text-foreground">
                  {activity.type === "food" ? "必点" : "必看"}：
                </span>
                <span className="text-muted-foreground">
                  {activity.mustTry.join(" · ")}
                </span>
              </div>
            </div>
          )}

          {/* Caveat Warning */}
          {activity.caveat && (
            <div className="flex items-start gap-1.5 rounded-xl bg-red-50/80 px-3 py-2 ring-1 ring-red-200/50">
              <ShieldCheck className="h-3.5 w-3.5 mt-0.5 shrink-0 text-red-400" />
              <div className="text-xs">
                <span className="font-semibold text-red-600">注意：</span>
                <span className="text-red-500/80">{activity.caveat}</span>
              </div>
            </div>
          )}

          {/* Insider Tip */}
          {activity.insiderTip && (
            <div className="flex items-start gap-1.5 rounded-xl bg-amber-100/50 px-3 py-2 ring-1 ring-amber-200/50">
              <ShieldCheck className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600" />
              <div className="text-xs">
                <span className="font-semibold text-amber-700">本地人建议：</span>
                <span className="text-amber-800/80">{activity.insiderTip}</span>
              </div>
            </div>
          )}

          {/* Transit Info */}
          {activity.transitFrom && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
              <ArrowRight className="h-3 w-3" />
              <span>{activity.transitFrom}</span>
            </div>
          )}

          {/* Booking Tip */}
          {activity.bookingTip && (
            <div className="text-[11px] text-primary/80 font-medium">
              {activity.bookingTip}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
