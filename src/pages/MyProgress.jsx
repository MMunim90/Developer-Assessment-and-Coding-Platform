
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Activity,
  Award,
  BarChart3,
  CalendarDays,
  Clock3,
  Code2,
  Flame,
  Gauge,
  LoaderCircle,
  RefreshCw,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Tags,
  AlertCircle,
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import {baseURL} from "../services/BaseURL";
import DeveloperRating from "../components/DeveloperRating";

// Rating graph inspired by the reference image.
const RatingGraph = ({ rating = 0 }) => {
  const safeRating = Math.max(0, Math.min(3000, Number(rating) || 0));

  const chartTop = 25;
  const chartBottom = 250;
  const chartLeft = 75;
  const chartRight = 850;
  const chartHeight = chartBottom - chartTop;

  const yForRating = (value) =>
    chartBottom - (value / 3000) * chartHeight;

  const ratingBands = [
    { min: 0, max: 1200, color: "#64748b", opacity: 0.16 },
    { min: 1200, max: 1400, color: "#22c55e", opacity: 0.55 },
    { min: 1400, max: 1600, color: "#14b8a6", opacity: 0.48 },
    { min: 1600, max: 1900, color: "#6366f1", opacity: 0.55 },
    { min: 1900, max: 2100, color: "#c026d3", opacity: 0.55 },
    { min: 2100, max: 2300, color: "#f97316", opacity: 0.45 },
    { min: 2300, max: 2400, color: "#ef4444", opacity: 0.45 },
    { min: 2400, max: 2600, color: "#eab308", opacity: 0.45 },
    { min: 2600, max: 3000, color: "#f43f5e", opacity: 0.45 },
  ];

  const ratingTicks = [0, 1200, 1400, 1600, 1900, 2100, 2400, 3000];
  const currentY = yForRating(safeRating);

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 900 310"
        className="h-auto min-w-[650px] w-full"
        role="img"
        aria-label={`Rating graph showing current rating ${safeRating}`}
      >
        {/* Chart background */}
        <rect
          x={chartLeft}
          y={chartTop}
          width={chartRight - chartLeft}
          height={chartHeight}
          rx="4"
          fill="#0D1017"
        />

        {/* Rating tier bands */}
        {ratingBands.map((band) => {
          const y = yForRating(band.max);
          const height = yForRating(band.min) - y;

          return (
            <rect
              key={band.min}
              x={chartLeft}
              y={y}
              width={chartRight - chartLeft}
              height={height}
              fill={band.color}
              opacity={band.opacity}
            />
          );
        })}

        {/* Horizontal grid lines and labels */}
        {ratingTicks.map((tick) => {
          const y = yForRating(tick);

          return (
            <g key={tick}>
              <line
                x1={chartLeft}
                y1={y}
                x2={chartRight}
                y2={y}
                stroke="#ffffff"
                strokeOpacity="0.13"
                strokeDasharray="4 5"
              />

              <text
                x="62"
                y={y + 4}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="12"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Chart border */}
        <rect
          x={chartLeft}
          y={chartTop}
          width={chartRight - chartLeft}
          height={chartHeight}
          rx="4"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.15"
        />

        {/* Current rating indicator */}
        <line
          x1={chartLeft}
          y1={currentY}
          x2={chartRight}
          y2={currentY}
          stroke="#facc15"
          strokeWidth="2"
          strokeDasharray="7 5"
        />

        {/* Current rating point */}
        <circle
          cx={chartRight}
          cy={currentY}
          r="7"
          fill="#facc15"
          stroke="#ffffff"
          strokeWidth="2"
        />

        {/* Rating label */}
        <g>
          <rect
            x={chartRight - 125}
            y={Math.max(chartTop + 3, currentY - 31)}
            width="115"
            height="23"
            rx="5"
            fill="#111318"
            stroke="#facc15"
            strokeOpacity="0.55"
          />

          <text
            x={chartRight - 67}
            y={Math.max(chartTop + 19, currentY - 15)}
            textAnchor="middle"
            fill="#facc15"
            fontSize="12"
            fontWeight="700"
          >
            Rating: {safeRating}
          </text>
        </g>

        {/* X-axis */}
        <text
          x={(chartLeft + chartRight) / 2}
          y="285"
          textAnchor="middle"
          fill="#64748b"
          fontSize="12"
        >
          Current rating overview
        </text>

        <text
          x={chartLeft}
          y="300"
          fill="#64748b"
          fontSize="10"
        >
          0
        </text>

        <text
          x={chartRight}
          y="300"
          textAnchor="end"
          fill="#64748b"
          fontSize="10"
        >
          3000
        </text>
      </svg>
    </div>
  );
};

const MyProgress = () => {
  const { accessToken, loading: authLoading } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProgress = useCallback(async () => {
    if (!accessToken) {
      setProfile(null);
      setPageLoading(false);
      return;
    }

    setPageLoading(true);
    setError("");

    try {
      const response = await fetch(`${baseURL}/user_profile`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to load your progress."
        );
      }

      setProfile(data);
    } catch (err) {
      console.error("Progress fetch error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setPageLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!authLoading) {
      fetchProgress();
    }
  }, [authLoading, fetchProgress]);

  const rating = Number(profile?.rating) || 0;
  const maxRating = Number(profile?.max_rating) || 0;

  const progressStats = useMemo(
    () => [
      {
        title: "Problems Solved",
        value: profile?.total_problem ?? "—",
        description: "Total successfully solved problems",
        icon: Code2,
        color: "text-blue-400",
        background: "bg-blue-500/10",
        border: "border-blue-500/15",
      },
      {
        title: "Contests Participated",
        value: profile?.total_contest ?? "—",
        description: "Total contests participated",
        icon: Trophy,
        color: "text-amber-400",
        background: "bg-amber-500/10",
        border: "border-amber-500/15",
      },
      {
        title: "Average Problem Rating",
        value: "—",
        description: "Average rating of solved problems",
        icon: Gauge,
        color: "text-violet-400",
        background: "bg-violet-500/10",
        border: "border-violet-500/15",
      },
      {
        title: "Tags Solved",
        value: "—",
        description: "Unique problem tags completed",
        icon: Tags,
        color: "text-emerald-400",
        background: "bg-emerald-500/10",
        border: "border-emerald-500/15",
      },
    ],
    [profile]
  );

  if (authLoading || pageLoading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">
        <LoaderCircle
          size={34}
          className="animate-spin text-blue-400"
        />
        <p className="mt-4 text-sm text-slate-400">
          Loading your progress...
        </p>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111318] px-6 text-center">
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
          <Activity size={30} className="text-blue-400" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-white">
          Login Required
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Please login to view your developer progress and rating.
        </p>

        <Link
          to="/login"
          className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Login to Continue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2">
              <TrendingUp size={19} className="text-blue-400" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Developer Analytics
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Progress
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Track your coding journey, rating growth, and problem-solving performance.
          </p>
        </div>

        <button
          onClick={fetchProgress}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-white/10 bg-[#111318] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-blue-500/30 hover:text-blue-400 sm:self-center"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />

          <div>
            <p className="text-sm font-semibold text-red-400">
              Unable to load progress
            </p>
            <p className="mt-1 text-xs text-slate-400">{error}</p>
          </div>
        </div>
      )}

      {profile && (
        <>
          {/* Rating Overview */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Current Rating */}
            <div className="relative overflow-hidden rounded-xl border border-blue-500/20 bg-[#111318] p-5 xl:col-span-2">
              <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-blue-500/[0.07] blur-3xl" />

              <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Activity size={15} className="text-blue-400" />
                    Current Developer Rating
                  </div>

                  <div className="mt-4 flex flex-wrap items-end gap-3">
                    <h2 className="text-5xl font-extrabold tracking-tight text-white">
                      {rating}
                    </h2>

                    <span className="mb-1 text-xs text-slate-500">
                      points
                    </span>
                  </div>

                  <div className="mt-4">
                    <DeveloperRating rating={rating} />
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0D1017] p-4 sm:min-w-44">
                  <div className="rounded-lg bg-amber-500/10 p-3">
                    <Trophy size={22} className="text-amber-400" />
                  </div>

                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Highest Rating
                    </p>

                    <p className="mt-1 text-2xl font-bold text-white">
                      {maxRating}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative mt-6 flex items-center gap-2 border-t border-white/[0.06] pt-4">
                <Star size={14} className="text-amber-400" />
                <p className="text-xs text-slate-400">
                  Your personal best rating is{" "}
                  <span className="font-semibold text-white">
                    {maxRating}
                  </span>
                  .
                </p>
              </div>
            </div>

            {/* Rating Rank */}
            <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#111318] p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Current Rank
                  </span>

                  <Award size={19} className="text-violet-400" />
                </div>

                <div className="mt-6">
                  <DeveloperRating rating={rating} />
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-400">
                  Your developer rank is determined by your current platform rating.
                </p>
              </div>

              <div className="mt-6 border-t border-white/[0.06] pt-4">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Rating difference from personal best
                </p>

                <p className="mt-2 text-xl font-bold text-white">
                  {Math.max(0, maxRating - rating)}{" "}
                  <span className="text-xs font-medium text-slate-500">
                    points
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Rating Graph */}
          <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318]">
            <div className="flex flex-col justify-between gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} className="text-blue-400" />
                  <h2 className="text-base font-bold text-white">
                    Rating History
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Your rating position across the developer rating tiers.
                </p>
              </div>

              <span className="w-fit rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-[10px] font-semibold text-blue-400">
                Current Rating: {rating}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <RatingGraph rating={rating} />

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-slate-400">
                    Pupil
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-teal-400" />
                  <span className="text-[10px] text-slate-400">
                    Specialist
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-indigo-400" />
                  <span className="text-[10px] text-slate-400">
                    Expert
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-fuchsia-400" />
                  <span className="text-[10px] text-slate-400">
                    Candidate Master
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-amber-400" />
                  <span className="text-[10px] text-slate-400">
                    Master+
                  </span>
                </div>
              </div>

              <p className="mt-4 text-[11px] leading-5 text-slate-500">
                Historical rating records are not available yet. This graph
                currently displays your latest rating against the platform's
                rating tiers. A rating-history API can be connected later to
                display the progression line.
              </p>
            </div>
          </section>

          {/* Problem Solving Statistics */}
          <section>
            <div className="mb-4">
              <h2 className="text-base font-bold text-white">
                Problem Solving Statistics
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                An overview of your coding and problem-solving activity.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {progressStats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-white/[0.07] bg-[#111318] p-5 transition hover:border-white/[0.14]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`rounded-lg border ${stat.border} ${stat.background} p-2.5`}
                      >
                        <Icon size={19} className={stat.color} />
                      </div>

                      <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-600">
                        {stat.value === "—" ? "Coming Soon" : "Live Data"}
                      </span>
                    </div>

                    <p className="mt-5 text-2xl font-bold text-white">
                      {stat.value}
                    </p>

                    <h3 className="mt-1 text-xs font-semibold text-slate-300">
                      {stat.title}
                    </h3>

                    <p className="mt-2 text-[10px] leading-5 text-slate-500">
                      {stat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Additional Performance Overview */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Rating Performance */}
            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-5">
              <div className="flex items-center gap-2">
                <Target size={18} className="text-violet-400" />
                <h2 className="text-sm font-bold text-white">
                  Rating Performance
                </h2>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-slate-400">
                      Current Rating
                    </span>
                    <span className="font-semibold text-white">
                      {rating}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{
                        width: `${Math.min((rating / 3000) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-slate-400">
                      Personal Best
                    </span>
                    <span className="font-semibold text-white">
                      {maxRating}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all"
                      style={{
                        width: `${Math.min((maxRating / 3000) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <p className="mt-5 border-t border-white/[0.06] pt-4 text-[11px] leading-5 text-slate-500">
                Rating indicators use a 0–3000 display scale. They are visual
                references, not a prediction of future performance.
              </p>
            </div>

            {/* Coming Soon Analytics */}
            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-5">
              <div className="flex items-center gap-2">
                <Flame size={18} className="text-amber-400" />
                <h2 className="text-sm font-bold text-white">
                  More Performance Analytics
                </h2>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  {
                    icon: Tags,
                    title: "Topic-wise Progress",
                    description: "Track solved problems by algorithm and topic.",
                  },
                  {
                    icon: Gauge,
                    title: "Problem Difficulty",
                    description: "Analyze your solved problems by rating.",
                  },
                  {
                    icon: CalendarDays,
                    title: "Activity History",
                    description: "View your daily and monthly coding activity.",
                  },
                  {
                    icon: Clock3,
                    title: "Consistency Tracking",
                    description: "Monitor your coding streak and practice habits.",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3"
                    >
                      <div className="rounded-lg bg-white/[0.04] p-2">
                        <Icon size={16} className="text-slate-400" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-200">
                          {item.title}
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-slate-500">
                          {item.description}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[9px] font-medium text-slate-500">
                        Planned
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Quick Navigation */}
          <section className="rounded-xl border border-blue-500/15 bg-gradient-to-r from-blue-500/[0.08] to-violet-500/[0.04] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-white">
                  Keep Improving Your Skills
                </h2>

                <p className="mt-2 max-w-lg text-xs leading-5 text-slate-400">
                  Practice more problems and participate in programming
                  contests to improve your problem-solving skills and rating.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/challenges"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Code2 size={15} />
                  Solve Problems
                </Link>

                <Link
                  to="/contests"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
                >
                  <Trophy size={15} />
                  Join Contests
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default MyProgress;
