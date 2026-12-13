import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Search,
  SlidersHorizontal,
  ArrowDownUp,
  ChevronDown,
  Lock,
  CheckCircle2,
  Circle,
  Clock3,
  Code2,
  RefreshCw,
  X,
  Tag,
  ListFilter,
  Sparkles,
  Hash,
  ArrowUpRight,
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";
import { baseURL } from "../services/BaseURL";
import Swal from "sweetalert2";

const difficultyStyles = {
  beginner: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  intermediate: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  advance: "border-rose-500/20 bg-rose-500/10 text-rose-400",
  expert: "border-violet-500/20 bg-violet-500/10 text-violet-400",
};

const statusStyles = {
  untouched: "text-slate-500",
  tried: "text-amber-400",
  solved: "text-emerald-400",
};

const difficultyOrder = {
  beginner: 1,
  intermediate: 2,
  advance: 3,
  expert: 4,
};

const getTags = (tags) => {
  if (!tags) return [];

  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  return String(tags)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const formatDifficulty = (difficulty = "beginner") => {
  const value = difficulty.toLowerCase();

  if (value === "advance") return "Advanced";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatStatus = (status = "untouched") => {
  const value = status.toLowerCase();

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function StatusIcon({ status }) {
  if (status === "solved") {
    return <CheckCircle2 size={15} className="text-emerald-400" />;
  }

  if (status === "tried") {
    return <Clock3 size={15} className="text-amber-400" />;
  }

  return <Circle size={15} className="text-slate-600" />;
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <div className="min-w-0 space-y-2">
      <label className="text-xs font-medium text-slate-400">{label}</label>

      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-lg border border-white/[0.08] bg-[#0D1017] px-3 py-2.5 pr-9 text-sm text-slate-200 outline-none transition hover:border-white/15 focus:border-blue-500/60"
        >
          {children}
        </select>

        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
        />
      </div>
    </div>
  );
}

export default function Challenges() {
  const { authUser, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const isLoggedIn = Boolean(authUser);

  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  const [minRating, setMinRating] = useState("");
  const [maxRating, setMaxRating] = useState("");

  const [sortBy, setSortBy] = useState("id-asc");
  const [showFilters, setShowFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchChallenges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // This endpoint is public, so guests can browse challenges.
      const response = await fetch(`${baseURL}/challenge/all`);

      if (!response.ok) {
        throw new Error("Unable to load challenges.");
      }

      const data = await response.json();

      setChallenges(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChallenges();
  }, [fetchChallenges]);

  const allTags = useMemo(() => {
    const tags = challenges.flatMap((challenge) => getTags(challenge.tags));

    return [...new Set(tags)].sort((a, b) => a.localeCompare(b));
  }, [challenges]);

  // Filtering and sorting.
  const filteredChallenges = useMemo(() => {
    let result = [...challenges];

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((challenge) => {
        const searchableText = [
          challenge.id,
          challenge.title,
          challenge.writers,
          challenge.description,
          ...getTags(challenge.tags),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(searchValue);
      });
    }

    if (selectedTag !== "all") {
      result = result.filter((challenge) =>
        getTags(challenge.tags).some(
          (tag) => tag.toLowerCase() === selectedTag.toLowerCase(),
        ),
      );
    }

    if (selectedStatus !== "all") {
      result = result.filter(
        (challenge) =>
          (challenge.status || "untouched").toLowerCase() === selectedStatus,
      );
    }

    if (selectedDifficulty !== "all") {
      result = result.filter(
        (challenge) =>
          (challenge.difficulty || "beginner").toLowerCase() ===
          selectedDifficulty,
      );
    }

    if (minRating !== "") {
      result = result.filter(
        (challenge) => Number(challenge.difficulty_rating) >= Number(minRating),
      );
    }

    if (maxRating !== "") {
      result = result.filter(
        (challenge) => Number(challenge.difficulty_rating) <= Number(maxRating),
      );
    }

    switch (sortBy) {
      case "id-desc":
        result.sort((a, b) => b.id - a.id);
        break;

      case "rating-asc":
        result.sort(
          (a, b) => Number(a.difficulty_rating) - Number(b.difficulty_rating),
        );
        break;

      case "rating-desc":
        result.sort(
          (a, b) => Number(b.difficulty_rating) - Number(a.difficulty_rating),
        );
        break;

      case "title-asc":
        result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;

      case "title-desc":
        result.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
        break;

      case "difficulty-asc":
        result.sort(
          (a, b) =>
            (difficultyOrder[a.difficulty] || 0) -
            (difficultyOrder[b.difficulty] || 0),
        );
        break;

      case "difficulty-desc":
        result.sort(
          (a, b) =>
            (difficultyOrder[b.difficulty] || 0) -
            (difficultyOrder[a.difficulty] || 0),
        );
        break;

      case "newest":
        result.sort(
          (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
        );
        break;

      case "oldest":
        result.sort(
          (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0),
        );
        break;

      case "id-asc":
      default:
        result.sort((a, b) => a.id - b.id);
        break;
    }

    return result;
  }, [
    challenges,
    search,
    selectedTag,
    selectedStatus,
    selectedDifficulty,
    minRating,
    maxRating,
    sortBy,
  ]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredChallenges.length / pageSize);

  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedChallenges = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;

    return filteredChallenges.slice(startIndex, startIndex + pageSize);
  }, [filteredChallenges, safeCurrentPage, pageSize]);

  const startItem =
    filteredChallenges.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;

  const endItem = Math.min(
    safeCurrentPage * pageSize,
    filteredChallenges.length,
  );

  const pageNumbers = useMemo(() => {
    const maxVisible = 5;

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    start = Math.max(1, end - maxVisible + 1);

    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [currentPage, totalPages]);

  const stats = useMemo(() => {
    const solved = challenges.filter(
      (item) => (item.status || "untouched").toLowerCase() === "solved",
    ).length;

    const tried = challenges.filter(
      (item) => (item.status || "untouched").toLowerCase() === "tried",
    ).length;

    const untouched = challenges.filter(
      (item) => (item.status || "untouched").toLowerCase() === "untouched",
    ).length;

    return {
      total: challenges.length,
      solved,
      tried,
      untouched,
    };
  }, [challenges]);

  const hasActiveFilters =
    search ||
    selectedTag !== "all" ||
    selectedStatus !== "all" ||
    selectedDifficulty !== "all" ||
    minRating !== "" ||
    maxRating !== "";

  const clearFilters = () => {
    setSearch("");
    setSelectedTag("all");
    setSelectedStatus("all");
    setSelectedDifficulty("all");
    setMinRating("");
    setMaxRating("");
    setSortBy("id-asc");
  };

  const handleChallengeClick = async (challengeId) => {
    if (!isLoggedIn) {
      const result = await Swal.fire({
        title: "Login Required",
        text: "You need to log in to access this coding challenge. Sign in to start solving problems and track your progress.",
        icon: "info",

        showCancelButton: true,
        confirmButtonText: "Login Now",
        cancelButtonText: "Maybe Later",

        confirmButtonColor: "#2563EB",
        cancelButtonColor: "#374151",

        background: "#111318",
        color: "#F1F5F9",

        customClass: {
          popup: "dacp-swal-popup",
          title: "dacp-swal-title",
          htmlContainer: "dacp-swal-text",
          confirmButton: "dacp-swal-confirm",
          cancelButton: "dacp-swal-cancel",
        },

        buttonsStyling: true,
        reverseButtons: true,
      });

      if (result.isConfirmed) {
        navigate("/login", {
          state: { from: `/challenges/${challengeId}` },
        });
      }

      return;
    }

    navigate(`/challenges/${challengeId}`);
  };

  return (
    <main className="min-h-screen bg-[#08090D] px-4 py-8 text-slate-200 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400">
                <Code2 size={17} />
              </span>

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
                Developer Zone
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Coding Challenges
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Practice problem solving, strengthen your DSA skills, and improve
              your programming abilities.
            </p>
          </div>

          {!isLoggedIn && !authLoading && (
            <Link
              to="/login"
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-blue-500/25 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/15"
            >
              <Lock size={15} />
              Login to solve problems
            </Link>
          )}
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Problems</span>
              <Hash size={16} className="text-blue-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-white">
              {stats.total}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Solved</span>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-emerald-400">
              {stats.solved}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Attempted</span>
              <Clock3 size={16} className="text-amber-400" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-amber-400">
              {stats.tried}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Untouched</span>
              <Circle size={16} className="text-slate-500" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-300">
              {stats.untouched}
            </p>
          </div>
        </section>

        {/* Search and controls */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by problem, ID, writer or tag..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#111318] py-3 pl-11 pr-10 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500/50"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters((prev) => !prev)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition lg:flex-none ${
                  showFilters
                    ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                    : "border-white/[0.08] bg-[#111318] text-slate-300 hover:border-white/20"
                }`}
              >
                <SlidersHorizontal size={16} />
                Filters
                {hasActiveFilters && (
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                )}
              </button>

              <div className="relative flex-1 lg:flex-none">
                <ArrowDownUp
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="h-full w-full appearance-none rounded-xl border border-white/[0.08] bg-[#111318] py-3 pl-9 pr-8 text-sm text-slate-300 outline-none transition hover:border-white/20 focus:border-blue-500/50 lg:w-52"
                >
                  <option value="id-asc">Default order</option>
                  <option value="id-desc">Problem ID: High to Low</option>
                  <option value="rating-asc">Rating: Low to High</option>
                  <option value="rating-desc">Rating: High to Low</option>
                  <option value="title-asc">Title: A to Z</option>
                  <option value="title-desc">Title: Z to A</option>
                  <option value="difficulty-asc">
                    Difficulty: Easy to Hard
                  </option>
                  <option value="difficulty-desc">
                    Difficulty: Hard to Easy
                  </option>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>
            </div>
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="rounded-xl border border-white/[0.08] bg-[#111318] p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListFilter size={16} className="text-blue-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Filter Challenges
                  </h3>
                </div>

                <button
                  onClick={clearFilters}
                  className="text-xs font-medium text-blue-400 transition hover:text-blue-300"
                >
                  Reset all
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <FilterSelect
                  label="Problem Tags"
                  value={selectedTag}
                  onChange={setSelectedTag}
                >
                  <option value="all">All Tags</option>
                  {allTags.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </FilterSelect>

                <FilterSelect
                  label="Problem Status"
                  value={selectedStatus}
                  onChange={setSelectedStatus}
                >
                  <option value="all">All Statuses</option>
                  <option value="untouched">Untouched</option>
                  <option value="tried">Tried</option>
                  <option value="solved">Solved</option>
                </FilterSelect>

                <FilterSelect
                  label="Difficulty Level"
                  value={selectedDifficulty}
                  onChange={setSelectedDifficulty}
                >
                  <option value="all">All Difficulties</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advance">Advanced</option>
                  <option value="expert">Expert</option>
                </FilterSelect>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-400">
                    Rating Range
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={minRating}
                      onChange={(event) => setMinRating(event.target.value)}
                      placeholder="Min"
                      className="min-w-0 w-full rounded-lg border border-white/[0.08] bg-[#0D1017] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500/60"
                    />

                    <span className="text-slate-600">—</span>

                    <input
                      type="number"
                      min="0"
                      value={maxRating}
                      onChange={(event) => setMaxRating(event.target.value)}
                      placeholder="Max"
                      className="min-w-0 w-full rounded-lg border border-white/[0.08] bg-[#0D1017] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500/60"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Challenge list */}
        <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318]">
          <div className="flex flex-col justify-between gap-2 border-b border-white/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div>
              <h2 className="text-sm font-semibold text-white">
                All Challenges
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Showing {filteredChallenges.length} of {challenges.length}{" "}
                problems
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles size={14} className="text-blue-400" />
              Practice consistently. Improve continuously.
            </div>
          </div>

          {/* Column heading */}
          <div className="hidden grid-cols-[minmax(0,1fr)_110px_125px_110px_42px] items-center gap-3 border-b border-white/[0.06] bg-[#0D1017] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 md:grid">
            <span>Problem</span>
            <span className="text-center">Rating</span>
            <span className="text-center">Difficulty</span>
            <span className="text-center">Status</span>
            <span />
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <RefreshCw size={22} className="animate-spin text-blue-400" />
              <p className="text-sm text-slate-400">Loading challenges...</p>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <p className="text-sm font-medium text-rose-400">{error}</p>

              <button
                onClick={fetchChallenges}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          ) : filteredChallenges.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-slate-500">
                <Search size={20} />
              </div>

              <h3 className="font-semibold text-white">No challenges found</h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter options.
              </p>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div>
              {paginatedChallenges.map((challenge, index) => {
                const status = (challenge.status || "untouched").toLowerCase();

                const difficulty = (
                  challenge.difficulty || "beginner"
                ).toLowerCase();

                const tags = getTags(challenge.tags);

                return (
                  <button
                    key={challenge.id}
                    type="button"
                    onClick={() => handleChallengeClick(challenge.id)}
                    className={`group grid w-full grid-cols-1 gap-3 px-4 py-4 text-left transition hover:bg-blue-500/[0.045] md:grid-cols-[minmax(0,1fr)_110px_125px_110px_42px] md:items-center md:gap-3 md:px-5 ${
                      index % 2 === 0 ? "bg-white/[0.025]" : "bg-transparent"
                    }`}
                  >
                    {/* Problem title and tags */}
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/[0.045] text-xs font-semibold tabular-nums text-slate-500 transition group-hover:bg-blue-500/10 group-hover:text-blue-400">
                          {challenge.id}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-200 transition group-hover:text-blue-400">
                            {challenge.title}
                          </p>

                          {challenge.writers && (
                            <p className="mt-1 truncate text-xs text-slate-600">
                              By {challenge.writers}
                            </p>
                          )}

                          {tags.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {tags.slice(0, 4).map((tag, tagIndex) => (
                                <span
                                  key={`${tag}-${tagIndex}`}
                                  className="inline-flex items-center gap-1 rounded border border-white/[0.07] bg-white/[0.025] px-2 py-0.5 text-[10px] text-slate-400"
                                >
                                  <Tag size={9} />
                                  {tag}
                                </span>
                              ))}

                              {tags.length > 4 && (
                                <span className="px-1 py-0.5 text-[10px] text-slate-500">
                                  +{tags.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center justify-between md:justify-center">
                      <span className="text-xs text-slate-500 md:hidden">
                        Rating
                      </span>

                      <span className="text-sm font-medium tabular-nums text-slate-300">
                        {challenge.difficulty_rating ?? "—"}
                      </span>
                    </div>

                    {/* Difficulty */}
                    <div className="flex items-center justify-between md:justify-center">
                      <span className="text-xs text-slate-500 md:hidden">
                        Difficulty
                      </span>

                      <span
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                          difficultyStyles[difficulty] ||
                          "border-slate-500/20 bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {formatDifficulty(difficulty)}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between md:justify-center">
                      <span className="text-xs text-slate-500 md:hidden">
                        Status
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          statusStyles[status] || "text-slate-500"
                        }`}
                      >
                        <StatusIcon status={status} />
                        {formatStatus(status)}
                      </span>
                    </div>

                    {/* Guest lock / logged-in arrow */}
                    <div className="flex items-center justify-end md:justify-center">
                      {!isLoggedIn ? (
                        <Lock
                          size={15}
                          className="text-slate-600 transition group-hover:text-blue-400"
                        />
                      ) : (
                        <ArrowUpRight
                          size={17}
                          className="text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-blue-400"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && filteredChallenges.length > 0 && (
            <div className="flex flex-col gap-4 border-t border-white/[0.07] bg-[#0D1017] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              {/* Results information */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  Showing{" "}
                  <span className="font-semibold text-slate-300">
                    {startItem}-{endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-300">
                    {filteredChallenges.length}
                  </span>{" "}
                  problems
                </span>

                <span className="hidden text-slate-700 sm:inline">|</span>

                <div className="flex items-center gap-2">
                  <span>Rows:</span>

                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value));
                    }}
                    className="rounded-md border border-white/10 bg-[#111318] px-2 py-1.5 text-xs text-slate-300 outline-none focus:border-blue-500/50"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>
              </div>

              {/* Page navigation */}
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Previous */}
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Previous
                </button>

                {/* First page */}
                {pageNumbers[0] > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCurrentPage(1)}
                      className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
                    >
                      1
                    </button>

                    {pageNumbers[0] > 2 && (
                      <span className="px-1 text-xs text-slate-600">...</span>
                    )}
                  </>
                )}

                {/* Visible page numbers */}
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-9 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      currentPage === page
                        ? "border-blue-500/40 bg-blue-600 text-white shadow-lg shadow-blue-600/10"
                        : "border-white/[0.08] text-slate-400 hover:border-white/20 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {/* Last page */}
                {pageNumbers[pageNumbers.length - 1] < totalPages && (
                  <>
                    {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                      <span className="px-1 text-xs text-slate-600">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setCurrentPage(totalPages)}
                      className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                {/* Next */}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Guest notice */}
        {!isLoggedIn && !authLoading && (
          <div className="flex items-start gap-3 rounded-xl border border-blue-500/15 bg-blue-500/[0.045] p-4">
            <Lock size={17} className="mt-0.5 shrink-0 text-blue-400" />

            <div>
              <p className="text-sm font-medium text-slate-200">
                Login required to access challenges
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                You can browse and filter the problem list as a guest. Sign in
                to open and practice individual challenges.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
