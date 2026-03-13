"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Calendar,
  Users,
  Wallet,
  Sparkles,
  Loader2,
  Plane,
  TrainFront,
  Car,
  Shuffle,
  Navigation,
} from "lucide-react";
import type { TravelPreferences } from "@/types/itinerary";

const INTEREST_OPTIONS = [
  { label: "自然风光", value: "nature", emoji: "🏔️" },
  { label: "历史文化", value: "culture", emoji: "🏛️" },
  { label: "美食探店", value: "food", emoji: "🍜" },
  { label: "购物休闲", value: "shopping", emoji: "🛍️" },
  { label: "亲子乐园", value: "family", emoji: "🎢" },
  { label: "户外探险", value: "adventure", emoji: "🧗" },
  { label: "摄影打卡", value: "photography", emoji: "📸" },
  { label: "寺庙祈福", value: "temple", emoji: "🛕" },
  { label: "海滨度假", value: "beach", emoji: "🏖️" },
  { label: "夜生活", value: "nightlife", emoji: "🌃" },
];

const BUDGET_OPTIONS = [
  { label: "经济实惠", value: "economy" as const, desc: "控制预算，高性价比" },
  { label: "舒适出行", value: "moderate" as const, desc: "品质与价格兼顾" },
  { label: "豪华体验", value: "luxury" as const, desc: "顶级享受，不设上限" },
];

export default function TravelForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<TravelPreferences>({
    destination: "",
    departureCity: "",
    travelMode: "flexible",
    startDate: "",
    endDate: "",
    travelers: 2,
    budget: "moderate",
    interests: [],
  });

  const toggleInterest = (value: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(value)
        ? prev.interests.filter((i) => i !== value)
        : [...prev.interests, value],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.destination || !form.startDate || !form.endDate) return;
    setLoading(true);
    sessionStorage.setItem("pendingPreferences", JSON.stringify(form));
    router.push("/generate");
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-2xl space-y-8"
    >
      {/* 出发地 + 目的地 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-base font-semibold">
            <Navigation className="h-4 w-4 text-primary" />
            出发城市
          </Label>
          <Input
            placeholder="例如：北京、上海..."
            value={form.departureCity}
            onChange={(e) => setForm({ ...form, departureCity: e.target.value })}
            className="h-12 text-base"
            required
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-base font-semibold">
            <MapPin className="h-4 w-4 text-primary" />
            目的地
          </Label>
          <Input
            placeholder="例如：杭州、大理、东京..."
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="h-12 text-base"
            required
          />
        </div>
      </div>

      {/* 出行方式 */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-base font-semibold">
          <Plane className="h-4 w-4 text-primary" />
          出行方式
        </Label>
        <div className="grid grid-cols-4 gap-3">
          {[
            { value: "flight" as const, label: "飞机", icon: Plane },
            { value: "train" as const, label: "高铁", icon: TrainFront },
            { value: "drive" as const, label: "自驾", icon: Car },
            { value: "flexible" as const, label: "不限", icon: Shuffle },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm({ ...form, travelMode: opt.value })}
              className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all ${
                form.travelMode === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <opt.icon className={`h-5 w-5 ${
                form.travelMode === opt.value ? "text-primary" : "text-muted-foreground"
              }`} />
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 日期 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-base font-semibold">
            <Calendar className="h-4 w-4 text-primary" />
            出发日期
          </Label>
          <Input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="h-12 text-base"
            required
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-base font-semibold">
            <Calendar className="h-4 w-4 text-primary" />
            返回日期
          </Label>
          <Input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="h-12 text-base"
            required
          />
        </div>
      </div>

      {/* 人数 */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-base font-semibold">
          <Users className="h-4 w-4 text-primary" />
          出行人数
        </Label>
        <div className="flex items-center gap-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setForm({ ...form, travelers: n })}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 text-base font-medium transition-all ${
                form.travelers === n
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {n}
            </button>
          ))}
          <span className="text-sm text-muted-foreground">
            {form.travelers > 4 ? "5人以上" : `${form.travelers}人`}
          </span>
        </div>
      </div>

      {/* 预算 */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-base font-semibold">
          <Wallet className="h-4 w-4 text-primary" />
          预算档位
        </Label>
        <div className="grid grid-cols-3 gap-3">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm({ ...form, budget: opt.value })}
              className={`rounded-xl border-2 p-3 text-left transition-all ${
                form.budget === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <div className="font-semibold">{opt.label}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {opt.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 兴趣标签 */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2 text-base font-semibold">
          <Sparkles className="h-4 w-4 text-primary" />
          旅行偏好
          <span className="text-xs font-normal text-muted-foreground">
            （可多选）
          </span>
        </Label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((opt) => (
            <Badge
              key={opt.value}
              variant={
                form.interests.includes(opt.value) ? "default" : "outline"
              }
              className={`cursor-pointer px-3 py-1.5 text-sm transition-all ${
                form.interests.includes(opt.value)
                  ? "bg-primary hover:bg-primary/90"
                  : "hover:border-primary/50 hover:bg-primary/5"
              }`}
              onClick={() => toggleInterest(opt.value)}
            >
              <span className="mr-1">{opt.emoji}</span>
              {opt.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* 提交按钮 */}
      <Button
        type="submit"
        size="lg"
        disabled={loading || !form.destination}
        className="h-14 w-full text-lg font-semibold"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            正在规划行程...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            生成我的专属行程
          </>
        )}
      </Button>
    </motion.form>
  );
}
