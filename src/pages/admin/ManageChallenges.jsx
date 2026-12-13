import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Code2,
  Trophy,
  Layers3,
  ChevronDown,
  X,
  LoaderCircle,
  AlertCircle,
  BookOpen,
  CalendarDays,
  Filter,
} from "lucide-react";
import Swal from "sweetalert2";

import { AuthContext } from "../../context/AuthContext";
import { baseURL } from "../../services/BaseURL";

const initialForm = {
  title: "",
  writers: "",
  description: "",
  difficulty_rating: "",
  difficulty: "beginner",
  tags: "",
};

const difficultyStyles = {
  beginner: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  intermediate: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  advance: "border-rose-500/20 bg-rose-500/10 text-rose-400",
  expert: "border-violet-500/20 bg-violet-500/10 text-violet-400",
};

const formatDate = (dateString) => {
  if (!dateString) return "—";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ManageChallenges = () => {
  const { accessToken } = useContext(AuthContext);

  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // Fetch all challenges.
  const fetchChallenges = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${baseURL}/challenge/all`);

      if (!response.ok) {
        throw new Error("Failed to fetch challenges.");
      }

      const data = await response.json();
      setChallenges(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Challenge fetch error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChallenges();
  }, [fetchChallenges]);

  // Challenge statistics.
  const stats = useMemo(
    () => ({
      total: challenges.length,
      beginner: challenges.filter(
        (item) => item.difficulty?.toLowerCase() === "beginner",
      ).length,
      intermediate: challenges.filter(
        (item) => item.difficulty?.toLowerCase() === "intermediate",
      ).length,
      advance: challenges.filter(
        (item) => item.difficulty?.toLowerCase() === "advance",
      ).length,
      expert: challenges.filter(
        (item) => item.difficulty?.toLowerCase() === "expert",
      ).length,
    }),
    [challenges],
  );

  // Search and difficulty filtering.
  const filteredChallenges = useMemo(() => {
    return challenges
      .filter((challenge) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
          challenge.title?.toLowerCase().includes(search) ||
          challenge.writers?.toLowerCase().includes(search) ||
          challenge.tags?.toLowerCase().includes(search) ||
          String(challenge.id).includes(search);

        const matchesDifficulty =
          difficultyFilter === "all" ||
          challenge.difficulty?.toLowerCase() === difficultyFilter;

        return matchesSearch && matchesDifficulty;
      })
      .sort((a, b) => b.id - a.id);
  }, [challenges, searchTerm, difficultyFilter]);

  // Open create modal.
  const openCreateModal = () => {
    setEditingChallenge(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  // Open edit modal.
  const openEditModal = (challenge) => {
    setEditingChallenge(challenge);

    setFormData({
      title: challenge.title || "",
      writers: challenge.writers || "",
      description: challenge.description || "",
      difficulty_rating: challenge.difficulty_rating ?? "",
      difficulty: challenge.difficulty || "beginner",
      tags: challenge.tags || "",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingChallenge(null);
    setFormData(initialForm);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update challenge.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accessToken) {
      Swal.fire({
        icon: "error",
        title: "Authentication Required",
        text: "Please login as an administrator.",
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    const rating = Number(formData.difficulty_rating);

    if (!Number.isInteger(rating) || rating <= 0) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Rating",
        text: "Difficulty rating must be a positive integer.",
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    const payload = {
      title: formData.title.trim(),
      writers: formData.writers.trim(),
      description: formData.description.trim(),
      difficulty_rating: rating,
      difficulty: formData.difficulty,
      tags: formData.tags.trim(),
    };

    setSaving(true);

    try {
      const isEditing = Boolean(editingChallenge);

      const url = isEditing
        ? `${baseURL}/admin/update_challenge/${editingChallenge.id}`
        : `${baseURL}/admin/create_challenge`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save challenge.");
      }

      setShowModal(false);
      setEditingChallenge(null);
      setFormData(initialForm);

      await fetchChallenges();

      Swal.fire({
        icon: "success",
        title: isEditing ? "Challenge Updated!" : "Challenge Created!",
        text:
          data.message ||
          (isEditing
            ? "Challenge updated successfully."
            : "New challenge added successfully."),
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "dacp-swal",
          title: "dacp-swal-title",
          htmlContainer: "dacp-swal-text",
          confirmButton: "dacp-swal-button",
        },
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: err.message,
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "dacp-swal",
          title: "dacp-swal-title",
          htmlContainer: "dacp-swal-text",
          confirmButton: "dacp-swal-button",
        },
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete challenge.
  const handleDelete = async (challenge) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete Challenge?",
      html: `
        <p style="color:#94a3b8;font-size:13px">
          Are you sure you want to delete
          <strong style="color:#f1f5f9">${challenge.title}</strong>?
          This action cannot be undone.
        </p>
      `,
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      background: "#111318",
      color: "#e2e8f0",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#334155",
      customClass: {
        popup: "dacp-swal",
        title: "dacp-swal-title",
        confirmButton: "dacp-swal-button",
        cancelButton: "dacp-swal-button",
      },
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `${baseURL}/admin/delete_challenge/${challenge.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Failed to delete challenge.");
      }

      setChallenges((previous) =>
        previous.filter((item) => item.id !== challenge.id),
      );

      Swal.fire({
        icon: "success",
        title: "Challenge Deleted",
        text: data.message || "Challenge deleted successfully.",
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "dacp-swal",
          title: "dacp-swal-title",
          htmlContainer: "dacp-swal-text",
          confirmButton: "dacp-swal-button",
        },
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: err.message,
        background: "#111318",
        color: "#e2e8f0",
        confirmButtonColor: "#2563eb",
        customClass: {
          popup: "dacp-swal",
          title: "dacp-swal-title",
          htmlContainer: "dacp-swal-text",
          confirmButton: "dacp-swal-button",
        },
      });
    }
  };

  const statCards = [
    {
      label: "Total Challenges",
      value: stats.total,
      icon: Layers3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/15",
    },
    {
      label: "Beginner",
      value: stats.beginner,
      icon: Code2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/15",
    },
    {
      label: "Intermediate",
      value: stats.intermediate,
      icon: BookOpen,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/15",
    },
    {
      label: "Advanced",
      value: stats.advance,
      icon: Trophy,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
      border: "border-rose-500/15",
    },
    {
      label: "Expert",
      value: stats.expert,
      icon: Trophy,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      border: "border-violet-500/15",
    },
  ];

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2">
              <Code2 size={19} className="text-blue-400" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              Administration
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Manage Challenges
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Create, organize, update and manage coding challenges.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-blue-500 sm:self-center"
        >
          <Plus size={16} />
          Create Challenge
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.07] bg-[#111318] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-400">
                  {stat.label}
                </p>

                <div
                  className={`rounded-lg border ${stat.border} ${stat.bg} p-2`}
                >
                  <Icon size={17} className={stat.color} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-white">{stat.value}</p>

              <p className="mt-1 text-[11px] text-slate-500">
                Available challenges
              </p>
            </div>
          );
        })}
      </div>

      {/* Challenge Management */}
      <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318]">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-bold text-white">All Challenges</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage your platform's coding problem collection.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                placeholder="Search challenges..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0D1017] py-2.5 pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/40 sm:w-56"
              />
            </div>

            {/* Difficulty Filter */}
            <div className="relative">
              <Filter
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-white/10 bg-[#0D1017] py-2.5 pl-9 pr-9 text-xs text-slate-300 outline-none focus:border-blue-500/40 sm:w-40"
              >
                <option value="all">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advance">Advanced</option>
                <option value="expert">Expert</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            <button
              onClick={fetchChallenges}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0D1017] px-3 py-2.5 text-xs font-medium text-slate-400 transition hover:border-blue-500/30 hover:text-blue-400 disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex flex-col gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle size={18} className="text-red-400" />
              <p className="text-xs text-red-300">{error}</p>
            </div>

            <button
              onClick={fetchChallenges}
              className="text-xs font-semibold text-red-400 hover:text-red-300"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center">
            <LoaderCircle size={30} className="animate-spin text-blue-400" />
            <p className="mt-4 text-xs text-slate-500">Loading challenges...</p>
          </div>
        ) : !error && filteredChallenges.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl border border-blue-500/15 bg-blue-500/10 p-4">
              <Code2 size={27} className="text-blue-400" />
            </div>

            <h3 className="mt-5 text-base font-bold text-white">
              {challenges.length === 0
                ? "No challenges available"
                : "No matching challenges"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
              {challenges.length === 0
                ? "Start building your challenge library by creating your first coding challenge."
                : "Try changing your search term or difficulty filter."}
            </p>

            {challenges.length === 0 && (
              <button
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                <Plus size={15} />
                Create First Challenge
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-[#0D1017]">
                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Challenge
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Writer
                    </th>
                    <th className="px-5 py-4 text-left">Tags</th>
                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Difficulty
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Rating
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Created
                    </th>
                    <th className="px-5 py-4 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.05]">
                  {filteredChallenges.map((challenge) => (
                    <tr
                      key={challenge.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      {/* Challenge */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-blue-500/15 bg-blue-500/10">
                            <Code2 size={16} className="text-blue-400" />
                          </div>

                          <div className="min-w-0 max-w-[230px]">
                            <p className="truncate text-xs font-semibold text-slate-200">
                              {challenge.title}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">
                              ID: #{challenge.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Writer */}
                      <td className="px-5 py-4">
                        <span className="text-xs text-slate-400">
                          {challenge.writers || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-xs flex-wrap gap-2">
                          {challenge.tags
                            ?.split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean)
                            .map((tag, index) => (
                              <span
                                key={`${tag}-${index}`}
                                className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-400"
                              >
                                {tag}
                              </span>
                            ))}
                        </div>
                      </td>

                      {/* Difficulty */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${
                            difficultyStyles[
                              challenge.difficulty?.toLowerCase()
                            ] ||
                            "border-slate-500/20 bg-slate-500/10 text-slate-400"
                          }`}
                        >
                          {challenge.difficulty || "Unknown"}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="px-5 py-4">
                        <span className="rounded-md border border-violet-500/15 bg-violet-500/[0.07] px-2.5 py-1 text-xs font-bold tabular-nums text-violet-400">
                          {challenge.difficulty_rating ?? "—"}
                        </span>
                      </td>

                      {/* Created */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <CalendarDays size={13} className="text-slate-500" />
                          {formatDate(challenge.created_at)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(challenge)}
                            title="Edit Challenge"
                            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-slate-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            onClick={() => handleDelete(challenge)}
                            title="Delete Challenge"
                            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-slate-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex flex-col justify-between gap-2 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-[11px] text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-300">
                  {filteredChallenges.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-300">
                  {challenges.length}
                </span>{" "}
                challenges
              </p>

              <p className="text-[10px] text-slate-600">
                DACP Admin Management
              </p>
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#111318] shadow-2xl shadow-black/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2">
                  {editingChallenge ? (
                    <Pencil size={18} className="text-blue-400" />
                  ) : (
                    <Plus size={18} className="text-blue-400" />
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold text-white">
                    {editingChallenge ? "Edit Challenge" : "Create Challenge"}
                  </h2>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {editingChallenge
                      ? `Update challenge #${editingChallenge.id}`
                      : "Add a new coding challenge to DACP"}
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {/* Title */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Challenge Title <span className="text-red-400">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  maxLength={200}
                  placeholder="e.g. Two Sum Problem"
                  className="w-full rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                />
              </div>

              {/* Writer */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Challenge Writer <span className="text-red-400">*</span>
                </label>

                <input
                  type="text"
                  name="writers"
                  value={formData.writers}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. DACP Editorial Team"
                  className="w-full rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Description <span className="text-red-400">*</span>
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  placeholder="Write a short description of the challenge..."
                  className="w-full resize-y rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  Problem Tags
                </label>

                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="Array, String, Two Pointers, Binary Search"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500"
                />

                <p className="text-xs text-slate-500">
                  Separate multiple tags with commas.
                </p>
              </div>

              {/* Difficulty Rating + Difficulty */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300">
                    Difficulty Rating <span className="text-red-400">*</span>
                  </label>

                  <input
                    type="number"
                    name="difficulty_rating"
                    value={formData.difficulty_rating}
                    onChange={handleInputChange}
                    required
                    min="1"
                    step="1"
                    placeholder="e.g. 800"
                    className="w-full rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/50"
                  />

                  <p className="mt-1.5 text-[10px] text-slate-600">
                    Must be a positive integer.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-300">
                    Difficulty Level <span className="text-red-400">*</span>
                  </label>

                  <select
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleInputChange}
                    required
                    className="w-full appearance-none rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/50"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advance">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-white/10 px-5 py-3 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.04] hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={15} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingChallenge ? (
                        <Pencil size={15} />
                      ) : (
                        <Plus size={15} />
                      )}

                      {editingChallenge ? "Save Changes" : "Create Challenge"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageChallenges;
