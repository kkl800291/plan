"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Check, Loader2, Sparkles, MapPin, UtensilsCrossed, Route, Wallet, ListChecks, Plane } from "lucide-react";
import type { TravelPreferences } from "@/types/itinerary";

const PROGRESS_STEPS = [
  { icon: Plane, label: "规划城际交通方案" },
  { icon: MapPin, label: "筛选目的地优质景点与体验" },
  { icon: UtensilsCrossed, label: "搜索本地人推荐的隐藏好店" },
  { icon: Route, label: "编排每日行程与交通衔接" },
  { icon: Wallet, label: "核算预算并生成实用贴士" },
  { icon: ListChecks, label: "整理行李清单与注意事项" },
];

function detectStep(text: string): number {
  if (text.includes('"packingList"') || text.includes('"tips"')) return 5;
  if (text.includes('"totalBudget"')) return 4;
  if (text.includes('"dailyPlans"')) return 3;
  if (text.includes('"mustTry"') || text.includes('"whyRecommend"')) return 2;
  if (text.includes('"travelSegment"')) return 1;
  if (text.includes('"destination"')) return 0;
  return 0;
}

interface Suggestion {
  type: string;
  label: string;
  detail: string;
}

interface PrecheckResult {
  feasible: boolean;
  reason?: string;
  travelHours?: number;
  suggestions?: Suggestion[];
}

export default function GeneratePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [phase, setPhase] = useState<"precheck" | "generating" | "warning">("precheck");
  const [precheck, setPrecheck] = useState<PrecheckResult | null>(null);
  const fullTextRef = useRef("");

  const updateProgress = useCallback((text: string) => {
    const step = detectStep(text);
    setCurrentStep(step);

    const dayMatches = text.match(/"day"\s*:\s*(\d+)/g);
    if (dayMatches && dayMatches.length > 0) {
      const lastDay = dayMatches[dayMatches.length - 1].match(/(\d+)/);
      if (lastDay) {
        setStatusText(`正在规划第 ${lastDay[1]} 天行程...`);
      }
    }
  }, []);

  const startGeneration = useCallback(async (prefs: TravelPreferences, controller: AbortController) => {
    setPhase("generating");
    try {
      const res = await fetch("/api/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
        signal: controller.signal,
      });

      if (!res.ok) {
        setError("AI 服务暂时不可用，请稍后重试");
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done: readerDone, value } = await reader.read();
        if (readerDone) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);
          if (data === "[DONE]") continue;

          try {
            const json = JSON.parse(data);
            if (json.content) {
              fullTextRef.current += json.content;
              updateProgress(fullTextRef.current);
            }
          } catch {
            // skip
          }
        }
      }

      let jsonStr = fullTextRef.current.trim();
      if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      }

      try {
        const itinerary = JSON.parse(jsonStr);
        sessionStorage.setItem("itinerary", JSON.stringify(itinerary));
        sessionStorage.setItem("preferences", JSON.stringify(prefs));
        sessionStorage.removeItem("pendingPreferences");
        setCurrentStep(PROGRESS_STEPS.length);
        setDone(true);

        setTimeout(() => {
          router.push("/itinerary");
        }, 1200);
      } catch {
        setError("AI 返回的内容格式有误，请重新生成");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("网络连接中断，请检查网络后重试");
      }
    }
  }, [router, updateProgress]);

  useEffect(() => {
    const prefsStr = sessionStorage.getItem("pendingPreferences");
    if (!prefsStr) {
      router.push("/");
      return;
    }

    const prefs: TravelPreferences = JSON.parse(prefsStr);
    const controller = new AbortController();

    (async () => {
      // Step 1: Precheck feasibility
      setPhase("precheck");
      try {
        const precheckRes = await fetch("/api/precheck", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prefs),
          signal: controller.signal,
        });

        if (precheckRes.ok) {
          const precheckData: PrecheckResult = await precheckRes.json();
          console.log("[Precheck result]", precheckData);

          if (precheckData.feasible === false) {
            setPrecheck(precheckData);
            setPhase("warning");
            return;
          }
        } else {
          console.warn("[Precheck] API returned status:", precheckRes.status);
        }
      } catch (e) {
        console.warn("[Precheck] Failed, proceeding to generation:", e);
      }

      // Step 2: Generate itinerary
      await startGeneration(prefs, controller);
    })();

    return () => {
      controller.abort();
    };
  }, [router, startGeneration]);

  // Warning UI for infeasible trips
  if (phase === "warning" && precheck) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg space-y-6"
        >
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-lg">
              <Route className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-amber-700">行程可能不太可行</h1>
            <p className="mt-2 text-muted-foreground">{precheck.reason}</p>
            {precheck.travelHours && (
              <p className="mt-1 text-sm text-amber-600">
                预计单程交通时间：约 {precheck.travelHours} 小时
              </p>
            )}
          </div>

          {precheck.suggestions && precheck.suggestions.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-center text-sm font-semibold text-muted-foreground">
                我们建议你
              </h3>
              {precheck.suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => router.push("/")}
                  className="w-full rounded-xl border bg-white p-4 text-left transition-all hover:shadow-md hover:border-primary/30"
                >
                  <div className="font-semibold text-foreground">{s.label}</div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {s.detail}
                  </p>
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => router.push("/")}
              className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:scale-[1.02]"
            >
              返回修改方案
            </button>
            <button
              onClick={() => {
                const prefsStr = sessionStorage.getItem("pendingPreferences");
                if (prefsStr) {
                  const prefs = JSON.parse(prefsStr);
                  const ctrl = new AbortController();
                  startGeneration(prefs, ctrl);
                }
              }}
              className="flex-1 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-muted-foreground transition-all hover:border-primary/30"
            >
              仍然生成
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Precheck loading
  if (phase === "precheck") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center space-y-4"
        >
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">正在评估行程可行性...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg space-y-8"
      >
        {/* Header */}
        <div className="text-center">
          <motion.div
            animate={done ? { scale: [1, 1.2, 1] } : { rotate: 360 }}
            transition={
              done
                ? { duration: 0.5 }
                : { duration: 3, repeat: Infinity, ease: "linear" }
            }
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg"
          >
            {done ? (
              <Check className="h-8 w-8" />
            ) : (
              <Compass className="h-8 w-8" />
            )}
          </motion.div>
          <h1 className="text-2xl font-bold">
            {done ? "行程规划完成！" : error ? "生成遇到问题" : "行迹正在为你规划行程"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {done
              ? "即将跳转到你的专属行程..."
              : error
              ? error
              : "正在结合本地达人经验，为你打造专属旅行方案"}
          </p>
          {statusText && !done && !error && (
            <p className="mt-1 text-sm font-medium text-primary animate-pulse">
              {statusText}
            </p>
          )}
        </div>

        {/* Progress Steps */}
        {!error && (
          <div className="space-y-3">
            {PROGRESS_STEPS.map((step, idx) => {
              const isActive = idx === currentStep && !done;
              const isCompleted = idx < currentStep || done;
              const Icon = step.icon;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
                    isActive
                      ? "bg-primary/10 ring-1 ring-primary/20"
                      : isCompleted
                      ? "bg-emerald-50"
                      : "bg-muted/50"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                        ? "bg-emerald-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" />
                    ) : isActive ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      isActive
                        ? "text-primary"
                        : isCompleted
                        ? "text-emerald-700"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="ml-auto"
                    >
                      <Sparkles className="h-4 w-4 text-primary" />
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Error Retry */}
        {error && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => router.push("/")}
            className="mx-auto block rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:scale-105"
          >
            返回重新规划
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
