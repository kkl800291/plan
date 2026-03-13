import TravelForm from "@/components/travel-form";
import { Compass, MapPin, Clock, Sparkles } from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "智能规划",
    desc: "深度理解你的需求，AI 加持生成",
  },
  {
    icon: MapPin,
    title: "排雷推荐",
    desc: "过滤坑点，只推荐真正值得去的",
  },
  {
    icon: Clock,
    title: "一键成行",
    desc: "告别繁琐攻略，几秒搞定行程",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Compass className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold tracking-tight">
              行迹
            </span>
          </div>
          <nav className="text-sm text-muted-foreground">
            智能行程规划
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
        <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              输入目的地，
              <span className="text-primary">行迹帮你搞定一切</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
              只需告诉我们你想去哪里、什么时候出发、喜欢什么，
              行迹将在几秒内为你生成一份详尽的旅行行程
            </p>
          </div>

          {/* Feature Cards */}
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-center shadow-sm border"
              >
                <f.icon className="h-6 w-6 text-primary" />
                <div className="font-semibold">{f.title}</div>
                <div className="text-xs text-muted-foreground">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold">开始规划你的旅程</h2>
            <p className="mt-2 text-muted-foreground">
              填写以下信息，行迹将为你量身打造专属行程
            </p>
          </div>
          <TravelForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>行迹 Xingji · 让每一次出行都成为美好回忆</p>
      </footer>
    </div>
  );
}
