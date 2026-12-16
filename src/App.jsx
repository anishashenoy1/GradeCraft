
import { useState } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Target,
  ChartNoAxesCombined,
  CalendarDays,
  ClipboardCheck,
  FileText,
  Settings,
  Bell,
  Search,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  Sparkles,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  studentData,
  dashboardStats,
  performanceData,
  courses,
} from "./data/dashboardData";
import { calculateSGPA } from "./utils/gpaCalculator";
const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Semesters", icon: GraduationCap },
  { name: "My Courses", icon: BookOpen },
  { name: "Grade Predictor", icon: Target },
  { name: "GPA Planner", icon: ChartNoAxesCombined },
  { name: "Analytics & Insights", icon: TrendingUp },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Calendar & Tasks", icon: CalendarDays },
  { name: "Reports", icon: FileText },
];


function StatCard({ title, value, subtitle, icon: Icon, trend, positive = true }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-[#151522] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-400">
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-5 flex items-end justify-between gap-2">
        <div>
          <h3 className="text-3xl font-semibold tracking-tight text-white">{value}</h3>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs ${positive ? "text-emerald-400" : "text-rose-400"}`}>
            {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0d0d16] text-slate-200">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/8 bg-[#11111d] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/8 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <GraduationCap size={23} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">GradeCraft</h1>
              <p className="text-[10px] tracking-widest text-slate-500">YOUR ACADEMIC COMPANION</p>
            </div>
          </div>
          <button className="text-slate-400 lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-500">
            WORKSPACE
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-violet-600/15 font-medium text-violet-300"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-violet-500/15 bg-violet-500/8 p-4">
            <div className="mb-3 flex items-center gap-2 text-violet-300">
              <Sparkles size={17} />
              <span className="text-sm font-semibold">Your next milestone</span>
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Keep your academic goals on track. Small improvements add up!
            </p>
            <button
              onClick={() => setActivePage("GPA Planner")}
              className="mt-4 w-full rounded-lg bg-violet-600 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              View GPA Planner
            </button>
          </div>

          <button
            onClick={() => setActivePage("Settings")}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <Settings size={18} />
            Settings
          </button>

          <div className="mt-3 flex items-center gap-3 border-t border-white/8 px-2 pt-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
              A
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">Student Account</p>
              <p className="text-xs text-slate-500">Undergraduate</p>
            </div>
            <ChevronDown size={16} className="text-slate-500" />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/8 bg-[#0d0d16]/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-400 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-xs text-slate-500">Workspace / Overview</p>
              <h2 className="text-lg font-semibold text-white">{activePage}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 md:flex">
              <Search size={16} className="text-slate-500" />
              <input
                placeholder="Search anything..."
                className="w-36 bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
              />
              <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500">⌘ K</span>
            </div>
            <button className="relative rounded-xl border border-white/8 p-2.5 text-slate-400 hover:text-white">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400" />
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-white">Academic Year</p>
              <p className="text-[11px] text-slate-500">2026–27</p>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">
          {/* Welcome */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-violet-400">THURSDAY, DECEMBER 4, 2026</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Welcome back, Student <span className="inline-block">👋</span>
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Here's what's happening with your academic journey.
              </p>
            </div>
            <button className="flex items-center justify-center gap-2 self-start rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 sm:self-auto">
              <Plus size={17} />
              Add course
            </button>
          </section>

          {/* Stats */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardStats.map((stat, index) => {
  const icons = [
    GraduationCap,
    ChartNoAxesCombined,
    BookOpen,
    Target,
  ];

  return (
    <StatCard
      key={stat.title}
      title={stat.title}
      value={stat.value}
      subtitle={stat.subtitle}
      icon={icons[index]}
    />
  );
})}
          </section>

          {/* Chart and goal */}
          <section className="grid gap-5 xl:grid-cols-3">
            <div className="rounded-2xl border border-white/8 bg-[#151522] p-5 sm:p-6 xl:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">Academic performance</h3>
                  <p className="mt-1 text-xs text-slate-500">Your SGPA journey across semesters</p>
                </div>
                <span className="rounded-lg border border-white/8 px-3 py-1.5 text-xs text-slate-400">
                  All semesters <ChevronDown size={13} className="ml-1 inline" />
                </span>
              </div>

              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="sgpaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#29283a" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="semester" axisLine={false} tickLine={false} tick={{ fill: "#77758c", fontSize: 12 }} dy={10} />
                    <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fill: "#77758c", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: "#1b1a2a", border: "1px solid #37334d", borderRadius: 12, color: "#fff" }}
                      labelStyle={{ color: "#a78bfa" }}
                    />
                    <Area type="monotone" dataKey="sgpa" stroke="#a78bfa" strokeWidth={3} fill="url(#sgpaFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-white/8 bg-[#151522] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                  <Target size={18} />
                </div>
                <h3 className="font-semibold text-white">Your academic goal</h3>
              </div>
              <p className="mt-6 text-sm text-slate-400">Target CGPA</p>
              <h2 className="mt-1 text-4xl font-bold text-white">8.70</h2>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/8">
                <div className="h-full w-[92.5%] rounded-full bg-gradient-to-r from-violet-600 to-indigo-400" />
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-500">
                <span>Current: 8.05</span>
                <span>Target: 8.70</span>
              </div>
              <div className="mt-6 rounded-xl bg-white/[0.03] p-4">
                <p className="text-xs text-slate-400">Progress towards goal</p>
                <p className="mt-1 text-xl font-semibold text-emerald-400">92.5%</p>
                <p className="mt-1 text-xs text-slate-500">Based on current CGPA relative to target</p>
              </div>
              <button
                onClick={() => setActivePage("GPA Planner")}
                className="mt-auto flex items-center justify-center gap-2 pt-6 text-sm font-medium text-violet-300 hover:text-violet-200"
              >
                Open GPA Planner <ArrowUpRight size={16} />
              </button>
            </div>
          </section>

          {/* Courses and tasks */}
          <section className="grid gap-5 xl:grid-cols-3">
            <div className="rounded-2xl border border-white/8 bg-[#151522] p-5 sm:p-6 xl:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">Your courses</h3>
                  <p className="mt-1 text-xs text-slate-500">A snapshot of your current semester</p>
                </div>
                <button
                  onClick={() => setActivePage("My Courses")}
                  className="text-xs font-medium text-violet-300 hover:text-violet-200"
                >
                  View all <ArrowUpRight size={14} className="ml-1 inline" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                {courses.map((course) => (
                  <div key={course.code}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-white">{course.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{course.code} · {course.credits} credits</p>
                      </div>
                      <span className="rounded-lg bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-300">
                        {course.grade}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                    <p className="mt-1 text-right text-[10px] text-slate-500">{course.progress}% tracked</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-[#151522] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Upcoming tasks</h3>
                  <p className="mt-1 text-xs text-slate-500">Stay ahead of deadlines</p>
                </div>
                <CalendarDays size={19} className="text-violet-400" />
              </div>
              <div className="mt-6 space-y-5">
                {[
                  { title: "DS Lab submission", date: "Tomorrow", color: "bg-rose-400" },
                  { title: "DA assignment", date: "Dec 8", color: "bg-amber-400" },
                  { title: "DCCN quiz", date: "Dec 11", color: "bg-emerald-400" },
                ].map((task) => (
                  <div key={task.title} className="flex items-start gap-3">
                    <div className={`mt-1.5 h-2 w-2 rounded-full ${task.color}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-200">{task.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{task.date}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActivePage("Calendar & Tasks")}
                className="mt-7 flex items-center gap-2 text-sm font-medium text-violet-300 hover:text-violet-200"
              >
                View calendar <ArrowUpRight size={15} />
              </button>
            </div>
          </section>

          <footer className="pb-3 pt-2 text-center text-xs text-slate-600">
            GradeCraft · Build your academic journey, one step at a time.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
