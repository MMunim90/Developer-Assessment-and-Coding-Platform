import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Trophy,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  LoaderCircle,
  RefreshCw,
  Code2,
  Search,
  CheckCircle2,
  Timer,
  History,
  AlertCircle,
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import { baseURL } from "../services/BaseURL";

const formatDate = (dateString) => {
  if (!dateString) return "Date not available";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getContestStatus = (status) => {
  const normalizedStatus = status?.toLowerCase();

  if (normalizedStatus === "running") {
    return {
      label: "Running",
      className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
      icon: Timer,
    };
  }

  if (normalizedStatus === "past") {
    return {
      label: "Completed",
      className: "border-slate-500/20 bg-slate-500/10 text-slate-400",
      icon: History,
    };
  }

  return {
    label: "Upcoming",
    className: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    icon: CalendarDays,
  };
};

const MyContests = () => {
  const { accessToken, loading: authLoading } = useContext(AuthContext);

  const [contests, setContests] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyContests = useCallback(async () => {
    if (!accessToken) {
      setContests([]);
      setPageLoading(false);
      return;
    }

    setPageLoading(true);
    setError("");

    try {
      // Fetch the user's contest registrations.
      const registrationResponse = await fetch(
        `${baseURL}/all_register_contests`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!registrationResponse.ok) {
        const errorData = await registrationResponse.json().catch(() => ({}));
        throw new Error(
          errorData.detail || "Unable to fetch your registered contests.",
        );
      }

      const registrations = await registrationResponse.json();

      // Extract registered contest IDs.
      const registeredContestIds = registrations.map((item) =>
        Number(item.contest_id),
      );

      if (registeredContestIds.length === 0) {
        setContests([]);
        return;
      }

      // Fetch all contest details.
      const contestResponse = await fetch(`${baseURL}/contests/all`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!contestResponse.ok) {
        throw new Error("Unable to fetch contest details.");
      }

      const allContests = await contestResponse.json();

      // Keep only contests registered by the current user.
      const myRegisteredContests = allContests
        .filter((contest) => registeredContestIds.includes(Number(contest.id)))
        .sort(
          (a, b) =>
            new Date(b.start_at).getTime() - new Date(a.start_at).getTime(),
        );

      setContests(myRegisteredContests);
    } catch (err) {
      console.error("My contests error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setPageLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!authLoading) {
      fetchMyContests();
    }
  }, [authLoading, fetchMyContests]);

  const contestStats = useMemo(() => {
    return {
      total: contests.length,
      upcoming: contests.filter(
        (contest) => contest.status?.toLowerCase() === "upcoming",
      ).length,
      running: contests.filter(
        (contest) => contest.status?.toLowerCase() === "running",
      ).length,
      completed: contests.filter(
        (contest) => contest.status?.toLowerCase() === "past",
      ).length,
    };
  }, [contests]);

  if (authLoading || pageLoading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">
        <LoaderCircle size={34} className="animate-spin text-blue-400" />
        <p className="mt-4 text-sm text-slate-400">Loading your contests...</p>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111318] px-6 text-center">
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
          <Trophy size={30} className="text-blue-400" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-white">Login Required</h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Please login to view your registered programming contests.
        </p>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Login to Continue
          <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2">
              <Trophy size={19} className="text-blue-400" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Developer Zone
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Contests
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Track and manage all your registered programming contests.
          </p>
        </div>

        <button
          onClick={fetchMyContests}
          disabled={pageLoading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-white/10 bg-[#111318] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-blue-500/30 hover:text-blue-400 disabled:opacity-50 sm:self-center"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-col gap-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-400" />

            <div>
              <p className="text-sm font-semibold text-red-400">
                Unable to load contests
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-400">{error}</p>
            </div>
          </div>

          <button
            onClick={fetchMyContests}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10"
          >
            <RefreshCw size={13} />
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Total Registered
                </span>
                <Trophy size={18} className="text-blue-400" />
              </div>

              <p className="mt-4 text-2xl font-bold text-white">
                {contestStats.total}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Your registered contests
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Upcoming
                </span>
                <CalendarDays size={18} className="text-blue-400" />
              </div>

              <p className="mt-4 text-2xl font-bold text-blue-400">
                {contestStats.upcoming}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Waiting to start
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Running
                </span>
                <Timer size={18} className="text-emerald-400" />
              </div>

              <p className="mt-4 text-2xl font-bold text-emerald-400">
                {contestStats.running}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                Currently active
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Completed
                </span>
                <CheckCircle2 size={18} className="text-slate-400" />
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-300">
                {contestStats.completed}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">Past contests</p>
            </div>
          </div>

          {/* Contest List Header */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-white">
                Registered Contests
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your contest participation history.
              </p>
            </div>

            <span className="w-fit rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-400">
              {contests.length} {contests.length === 1 ? "Contest" : "Contests"}
            </span>
          </div>

          {/* Empty State */}
          {contests.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111318] px-6 text-center">
              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
                <Search size={28} className="text-blue-400" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-white">
                No registered contests yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                You haven't registered for any programming contests. Explore
                available contests and join your next competition.
              </p>

              <Link
                to="/contests"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                Explore Contests
                <ArrowUpRight size={15} />
              </Link>
            </div>
          ) : (
            /* Contest Cards */
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {contests.map((contest) => {
                const status = getContestStatus(contest.status);
                const StatusIcon = status.icon;

                return (
                  <div
                    key={contest.id}
                    className="group overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318] transition duration-300 hover:border-blue-500/25"
                  >
                    {/* Card Accent */}
                    <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-violet-500 to-transparent opacity-70" />

                    <div className="p-5">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/15 bg-blue-500/10">
                            <Code2 size={21} className="text-blue-400" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              Contest #{contest.id}
                            </p>

                            <h3 className="mt-1 line-clamp-1 text-base font-bold text-white transition group-hover:text-blue-400">
                              {contest.title}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.className}`}
                        >
                          <StatusIcon size={12} />
                          {status.label}
                        </span>
                      </div>

                      {/* Category */}
                      {contest.category && (
                        <div className="mt-4">
                          <span className="rounded-md border border-violet-500/15 bg-violet-500/[0.07] px-2.5 py-1 text-[10px] font-medium text-violet-400">
                            {contest.category}
                          </span>
                        </div>
                      )}

                      {/* Description */}
                      <p className="mt-4 line-clamp-2 min-h-10 text-xs leading-5 text-slate-400">
                        {contest.description ||
                          "Take part in this programming contest and challenge your problem-solving skills."}
                      </p>

                      {/* Contest Information */}
                      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-4 sm:grid-cols-2">
                        <div className="flex items-start gap-2.5">
                          <CalendarDays
                            size={15}
                            className="mt-0.5 shrink-0 text-blue-400"
                          />

                          <div>
                            <p className="text-[10px] text-slate-500">
                              Start Date
                            </p>
                            <p className="mt-1 text-xs font-medium text-slate-300">
                              {formatDate(contest.start_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <Clock3
                            size={15}
                            className="mt-0.5 shrink-0 text-violet-400"
                          />

                          <div>
                            <p className="text-[10px] text-slate-500">
                              Duration
                            </p>
                            <p className="mt-1 text-xs font-medium text-slate-300">
                              {contest.length ?? 0} hours
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Registration Badge and Action */}
                      <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                          <CheckCircle2 size={15} />
                          Successfully Registered
                        </div>

                        <Link
                          to={`/contests`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-blue-400 transition hover:border-blue-500/40 hover:bg-blue-500/15"
                        >
                          All Contests
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyContests;
