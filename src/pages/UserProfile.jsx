import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  UserRound,
  Mail,
  Phone,
  AtSign,
  ShieldCheck,
  Pencil,
  LockKeyhole,
  Save,
  X,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
  Terminal,
  Fingerprint,
  CalendarDays,
  Star,
  Trophy,
  Code2,
  LayoutDashboard,
  Trash2,
  AlertTriangle,
  Camera,
  ChartNoAxesCombined,
} from "lucide-react";

import Swal from "sweetalert2";
import { AuthContext } from "../context/AuthContext";
import { baseURL } from "../services/BaseURL";
import DeveloperRating from "../components/DeveloperRating";

const API_URL = `${baseURL}/user_profile`;
const UPDATE_USER_URL = `${baseURL}/update_user`;
const UPDATE_PASSWORD_URL = `${baseURL}/update_password`;
const DELETE_ACCOUNT_URL = `${baseURL}/remove_own_account`;

const initialProfile = {
  id: null,
  firstname: "",
  lastname: "",
  username: "",
  email: "",
  phone_number: "",
  profile_image: "",
  role: "",
  is_active: false,
  rating: 0,
  max_rating: 0,
  total_problem: 0,
  total_contest: 0,
  created_at: "",
};

const swalTheme = {
  background: "#111318",
  color: "#e2e8f0",
  confirmButtonColor: "#3B82F6",
  customClass: {
    popup: "dacp-swal",
    title: "dacp-swal-title",
    confirmButton: "dacp-swal-button",
  },
};

const UserProfile = () => {
  const { accessToken } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");

  const [profile, setProfile] = useState(initialProfile);
  const [formData, setFormData] = useState(initialProfile);

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // -----------------------------------------
  // Fetch Profile
  // -----------------------------------------

  const fetchProfile = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Failed to load your profile.");
      }

      const safeProfile = {
        ...initialProfile,
        ...data,
      };

      delete safeProfile.hash_password;

      setProfile(safeProfile);

      setFormData({
        firstname: safeProfile.firstname || "",
        lastname: safeProfile.lastname || "",
        username: safeProfile.username || "",
        email: safeProfile.email || "",
        phone_number: safeProfile.phone_number || "",
        profile_image: safeProfile.profile_image || "",
      });
    } catch (error) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Unable to Load Profile",
        text: error.message || "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // -----------------------------------------
  // Input Handlers
  // -----------------------------------------

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetProfileForm = () => {
    setFormData({
      firstname: profile.firstname || "",
      lastname: profile.lastname || "",
      username: profile.username || "",
      email: profile.email || "",
      phone_number: profile.phone_number || "",
      profile_image: profile.profile_image || "",
    });
  };

  // -----------------------------------------
  // Update Personal Information
  // -----------------------------------------

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    const result = await Swal.fire({
      ...swalTheme,
      icon: "question",
      title: "Save Profile Changes?",
      text: "Do you want to update your personal information?",
      showCancelButton: true,
      confirmButtonText: "Yes, Save Changes",
      cancelButtonText: "Keep Editing",
      cancelButtonColor: "#475569",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setSavingProfile(true);

    try {
      const payload = {
        firstname: formData.firstname.trim(),
        lastname: formData.lastname.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone_number.trim(),
        profile_image: formData.profile_image.trim() || null,
      };

      const response = await fetch(UPDATE_USER_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Failed to update profile.",
        );
      }

      setProfile((prev) => ({
        ...prev,
        ...payload,
      }));

      setEditing(false);

      await Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Profile Updated!",
        text: "Your personal information has been updated.",
      });

      await fetchProfile();
    } catch (error) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Update Failed",
        text: error.message || "Something went wrong.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // -----------------------------------------
  // Update Password
  // -----------------------------------------

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (passwordData.new_password.length < 8) {
      Swal.fire({
        ...swalTheme,
        icon: "warning",
        title: "Password Too Short",
        text: "Your new password must contain at least 8 characters.",
      });
      return;
    }

    if (passwordData.current_password === passwordData.new_password) {
      Swal.fire({
        ...swalTheme,
        icon: "warning",
        title: "Choose a Different Password",
        text: "Your new password must be different from your current password.",
      });
      return;
    }

    const result = await Swal.fire({
      ...swalTheme,
      icon: "warning",
      title: "Change Password?",
      text: "You will use your new password the next time you log in.",
      showCancelButton: true,
      confirmButtonText: "Yes, Change Password",
      cancelButtonText: "Cancel",
      cancelButtonColor: "#475569",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setSavingPassword(true);

    try {
      const response = await fetch(UPDATE_PASSWORD_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(passwordData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Failed to change password.",
        );
      }

      setPasswordData({
        current_password: "",
        new_password: "",
      });

      setShowCurrentPassword(false);
      setShowNewPassword(false);

      await Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Password Changed!",
        text: "Your password has been updated successfully.",
      });
    } catch (error) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Password Update Failed",
        text: error.message || "Please check your current password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  // -----------------------------------------
  // Delete Account
  // -----------------------------------------

  const handleDeleteAccount = async () => {
    const confirmation = await Swal.fire({
      ...swalTheme,
      icon: "warning",
      iconColor: "#f87171",
      title: "Permanently Delete Account?",
      html: `
        <div style="color:#94a3b8;font-size:14px;line-height:1.7">
          This action cannot be undone.
          <br/>
          Your DACP account will be permanently deleted.
          <br/>
          <strong style="color:#f87171">
            Please make sure you really want to continue.
          </strong>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Continue",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#475569",
      reverseButtons: true,
    });

    if (!confirmation.isConfirmed) return;

    // Ask for current password
    const passwordResult = await Swal.fire({
      ...swalTheme,
      title: "Verify Your Identity",
      text: "Enter your current password to permanently delete your account.",
      input: "password",
      inputPlaceholder: "Enter your current password",
      inputAttributes: {
        autocomplete: "current-password",
        autocapitalize: "off",
        required: true,
      },
      showCancelButton: true,
      confirmButtonText: "Delete My Account",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#475569",
      reverseButtons: true,
      preConfirm: (password) => {
        if (!password || !password.trim()) {
          Swal.showValidationMessage("Current password is required.");
          return false;
        }

        return password;
      },
    });

    if (!passwordResult.isConfirmed) return;

    setDeletingAccount(true);

    try {
      const response = await fetch(DELETE_ACCOUNT_URL, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          current_password: passwordResult.value,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Account deletion failed.",
        );
      }

      await Swal.fire({
        ...swalTheme,
        icon: "success",
        title: "Account Deleted",
        text: "Your DACP account has been permanently deleted.",
        confirmButtonText: "Continue",
      });

      // Clear authentication and redirect
      localStorage.removeItem("user_token");
      window.location.href = "/login";
    } catch (error) {
      Swal.fire({
        ...swalTheme,
        icon: "error",
        title: "Account Deletion Failed",
        text: error.message || "Please try again.",
      });
    } finally {
      setDeletingAccount(false);
    }
  };

  // -----------------------------------------
  // Profile Information
  // -----------------------------------------

  const fullName =
    `${profile.firstname || ""} ${profile.lastname || ""}`.trim() ||
    "DACP Developer";

  const initials =
    `${profile.firstname?.[0] || ""}${profile.lastname?.[0] || ""}`.toUpperCase() ||
    profile.username?.[0]?.toUpperCase() ||
    "D";

  const memberSince = profile.created_at
    ? String(profile.created_at).slice(0, 4)
    : "—";

  const developerRating = Number(profile.rating) || 0;

  const maxRating = Math.max(developerRating, Number(profile.max_rating) || 0);

  // -----------------------------------------
  // Styles
  // -----------------------------------------

  const inputClass =
    "mt-2 w-full rounded-lg border border-white/10 bg-[#0D1017] px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass = "text-sm font-medium text-slate-300";

  const tabs = [
    {
      id: "overview",
      label: "Profile Overview",
      description: "Your profile and account statistics",
      icon: LayoutDashboard,
    },
    {
      id: "personal",
      label: "Personal Information",
      description: "Manage your personal details",
      icon: UserRound,
    },
    {
      id: "security",
      label: "Password & Security",
      description: "Manage your login credentials",
      icon: LockKeyhole,
    },
    {
      id: "danger",
      label: "Danger Zone",
      description: "Permanently delete your account",
      icon: AlertTriangle,
    },
  ];

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#08090D]">
        <div className="flex flex-col items-center gap-4">
          <LoaderCircle className="animate-spin text-blue-400" size={32} />
          <p className="text-sm text-slate-400">
            Loading your developer profile...
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // Authentication
  // -----------------------------------------

  if (!accessToken) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#08090D] px-4">
        <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111318] p-8 text-center">
          <LockKeyhole size={32} className="mx-auto text-blue-400" />

          <h2 className="mt-5 text-xl font-bold text-white">
            Authentication Required
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please log in to manage your DACP account.
          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#08090D] px-4 py-10 text-slate-200 sm:px-6 lg:px-8">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 right-0 h-96 w-96 rounded-full bg-blue-600/[0.07] blur-[130px]" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-violet-600/[0.05] blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-400">
            <Terminal size={17} />
            Developer Account
            <span className="text-slate-700">/</span>
            <span className="text-slate-500">Settings</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Account Settings
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Manage your developer profile, personal information, account
            security, and preferences.
          </p>
        </div>

        {/* Profile Banner */}
        <section className="relative mb-8 overflow-hidden rounded-xl border border-white/[0.08] bg-[#111318]">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:32px_32px]" />

          <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-r from-blue-600/15 via-violet-600/10 to-transparent" />

          <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            {/* Avatar */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-400/30 bg-blue-500/10 text-2xl font-bold text-blue-300">
              {initials}

              {profile.profile_image && (
                <img
                  src={profile.profile_image}
                  alt={fullName}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>

            {/* User Details */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold text-white">{fullName}</h2>

                {profile.is_active && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 size={13} />
                    Active
                  </span>
                )}
              </div>

              <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                <AtSign size={15} className="text-blue-400" />
                {profile.username}
              </p>

              <div className="mt-3">
                <DeveloperRating rating={developerRating} />
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-xs font-semibold text-blue-300 sm:self-center">
              <ShieldCheck size={16} />
              DACP Developer
            </div>
          </div>
        </section>

        {/* Main Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Sidebar */}
          <aside className="space-y-5 lg:col-span-3 lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-3">
              <p className="px-3 pb-3 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Account Settings
              </p>

              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setEditing(false);
                        resetProfileForm();
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition ${
                        active
                          ? tab.id === "danger"
                            ? "border-red-500/20 bg-red-500/10 text-red-400"
                            : "border-blue-500/25 bg-blue-500/10 text-blue-300"
                          : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                      }`}
                    >
                      <Icon size={18} />

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">
                          {tab.label}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {tab.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Help Card */}
            <div className="rounded-xl border border-white/[0.07] bg-[#111318] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10">
                <ShieldCheck size={20} className="text-violet-400" />
              </div>

              <h3 className="mt-4 text-sm font-bold text-white">
                Need Account Help?
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Visit our Help Center if you need assistance with your DACP
                account.
              </p>

              <button
                type="button"
                onClick={() => navigate("/help-center")}
                className="mt-4 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Visit Help Center →
              </button>
            </div>
          </aside>

          {/* Right Content */}
          <section className="min-w-0 lg:col-span-9">
            {/* Content Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {tabs.find((tab) => tab.id === activeTab)?.label}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {tabs.find((tab) => tab.id === activeTab)?.description}
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">
                {profile.role || "Developer"}
              </span>
            </div>

            {/* ================================= */}
            {/* 1. PROFILE OVERVIEW */}
            {/* ================================= */}

            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Profile Details */}
                <section className="rounded-xl border border-white/[0.07] bg-[#111318] p-5 sm:p-7">
                  <div className="mb-6 flex items-center gap-3 border-b border-white/[0.07] pb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
                      <UserRound size={20} className="text-blue-400" />
                    </div>

                    <div>
                      <h3 className="font-bold text-white">Profile Details</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Your public developer identity
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">Full Name</p>
                      <p className="mt-2 text-sm font-semibold text-slate-200">
                        {fullName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Username</p>
                      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
                        <AtSign size={14} className="text-blue-400" />
                        {profile.username || "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Email Address</p>
                      <p className="mt-2 flex items-center gap-2 break-all text-sm font-semibold text-slate-200">
                        <Mail size={14} className="text-blue-400" />
                        {profile.email || "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Phone Number</p>
                      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
                        <Phone size={14} className="text-blue-400" />
                        {profile.phone_number || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Account Role</p>
                      <p className="mt-2 text-sm font-semibold capitalize text-slate-200">
                        {profile.role || "Developer"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Member Since</p>
                      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
                        <CalendarDays size={14} className="text-blue-400" />
                        {memberSince}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("personal")}
                    className="mt-7 inline-flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20"
                  >
                    <Pencil size={15} />
                    Edit Personal Information
                  </button>
                </section>

                {/* Account Overview */}
                <section className="rounded-xl border border-white/[0.07] bg-[#111318] p-5 sm:p-7">
                  <div className="mb-6 flex items-center gap-3 border-b border-white/[0.07] pb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10">
                      <ChartNoAxesCombined
                        size={20}
                        className="text-violet-400"
                      />
                    </div>

                    <div>
                      <h3 className="font-bold text-white">Account Overview</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Your DACP performance and account statistics
                      </p>
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg border border-blue-500/15 bg-blue-500/[0.05] p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Problems Solved
                        </span>
                        <Code2 size={19} className="text-blue-400" />
                      </div>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {Number(profile.total_problem || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-emerald-500/15 bg-emerald-500/[0.05] p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Contests Participated
                        </span>
                        <Trophy size={19} className="text-emerald-400" />
                      </div>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {Number(profile.total_contest || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-500/15 bg-amber-500/[0.05] p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Current Rating
                        </span>
                        <Star size={19} className="text-amber-400" />
                      </div>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {developerRating.toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-lg border border-violet-500/15 bg-violet-500/[0.05] p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Maximum Rating
                        </span>
                        <Trophy size={19} className="text-violet-400" />
                      </div>

                      <p className="mt-3 text-2xl font-bold text-white">
                        {maxRating.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Account Information */}
                  <div className="mt-6 space-y-5 border-t border-white/[0.07] pt-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm text-slate-500">
                        <Fingerprint size={15} />
                        Account ID
                      </span>

                      <span className="text-sm font-semibold text-blue-300">
                        {profile.id ?? "—"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm text-slate-500">
                        <ShieldCheck size={15} />
                        Account Status
                      </span>

                      <span
                        className={`text-xs font-semibold ${
                          profile.is_active
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {profile.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ================================= */}
            {/* 2. PERSONAL INFORMATION */}
            {/* ================================= */}

            {activeTab === "personal" && (
              <section className="rounded-xl border border-white/[0.07] bg-[#111318] p-5 sm:p-7">
                <div className="mb-7 flex items-center justify-between gap-3 border-b border-white/[0.07] pb-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
                      <UserRound size={20} className="text-blue-400" />
                    </div>

                    <div>
                      <h3 className="font-bold text-white">
                        Personal Information
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Update your developer account details
                      </p>
                    </div>
                  </div>

                  {!editing && (
                    <button
                      type="button"
                      onClick={() => {
                        resetProfileForm();
                        setEditing(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-sm font-semibold text-blue-300 transition hover:bg-blue-500/20"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleUpdateProfile}>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* First Name */}
                    <div>
                      <label className={labelClass} htmlFor="firstname">
                        First Name
                      </label>
                      <input
                        id="firstname"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Enter first name"
                        required
                        disabled={!editing || savingProfile}
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className={labelClass} htmlFor="lastname">
                        Last Name
                      </label>
                      <input
                        id="lastname"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Enter last name"
                        required
                        disabled={!editing || savingProfile}
                      />
                    </div>

                    {/* Username */}
                    <div>
                      <label className={labelClass} htmlFor="username">
                        Username
                      </label>
                      <div className="relative">
                        <AtSign
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                        />
                        <input
                          id="username"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          className={`${inputClass} pl-10`}
                          placeholder="Enter username"
                          required
                          disabled={!editing || savingProfile}
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className={labelClass} htmlFor="email">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                        />
                        <input
                          id="email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={`${inputClass} pl-10`}
                          placeholder="Enter email"
                          required
                          disabled={!editing || savingProfile}
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="sm:col-span-2">
                      <label className={labelClass} htmlFor="phone_number">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                        />
                        <input
                          id="phone_number"
                          type="tel"
                          name="phone_number"
                          value={formData.phone_number}
                          onChange={handleInputChange}
                          className={`${inputClass} pl-10`}
                          placeholder="Enter phone number"
                          disabled={!editing || savingProfile}
                        />
                      </div>
                    </div>

                    {/* Profile Image */}
                    <div className="sm:col-span-2">
                      <label className={labelClass} htmlFor="profile_image">
                        Profile Image URL
                      </label>

                      <div className="relative">
                        <Camera
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
                        />
                        <input
                          id="profile_image"
                          type="url"
                          name="profile_image"
                          value={formData.profile_image}
                          onChange={handleInputChange}
                          className={`${inputClass} pl-10`}
                          placeholder="https://example.com/profile.jpg"
                          disabled={!editing || savingProfile}
                        />
                      </div>

                      {editing && formData.profile_image && (
                        <div className="mt-4 flex items-center gap-4 rounded-lg border border-white/10 bg-[#0D1017] p-4">
                          <img
                            src={formData.profile_image}
                            alt="Profile Preview"
                            className="h-16 w-16 rounded-lg object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-200">
                              Image Preview
                            </p>
                            <p className="mt-1 break-all text-xs text-slate-500">
                              {formData.profile_image}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {editing && (
                    <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/[0.07] pt-5">
                      <button
                        type="button"
                        disabled={savingProfile}
                        onClick={() => {
                          resetProfileForm();
                          setEditing(false);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5"
                      >
                        <X size={16} />
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                      >
                        {savingProfile ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Save size={17} />
                        )}
                        {savingProfile ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  )}
                </form>
              </section>
            )}

            {/* ================================= */}
            {/* 3. PASSWORD & SECURITY */}
            {/* ================================= */}

            {activeTab === "security" && (
              <div className="space-y-6">
                <section className="rounded-xl border border-white/[0.07] bg-[#111318] p-5 sm:p-7">
                  <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
                      <LockKeyhole size={20} className="text-blue-400" />
                    </div>

                    <div>
                      <h3 className="font-bold text-white">Change Password</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Update your password to keep your account secure
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleUpdatePassword} className="space-y-5">
                    {/* Current Password */}
                    <div>
                      <label htmlFor="current_password" className={labelClass}>
                        Current Password
                      </label>

                      <div className="relative">
                        <input
                          id="current_password"
                          type={showCurrentPassword ? "text" : "password"}
                          name="current_password"
                          value={passwordData.current_password}
                          onChange={handlePasswordChange}
                          className={`${inputClass} pr-12`}
                          placeholder="Enter current password"
                          autoComplete="current-password"
                          required
                          disabled={savingPassword}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowCurrentPassword((prev) => !prev)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-blue-400"
                        >
                          {showCurrentPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* New Password */}
                    <div>
                      <label htmlFor="new_password" className={labelClass}>
                        New Password
                      </label>

                      <div className="relative">
                        <input
                          id="new_password"
                          type={showNewPassword ? "text" : "password"}
                          name="new_password"
                          value={passwordData.new_password}
                          onChange={handlePasswordChange}
                          className={`${inputClass} pr-12`}
                          placeholder="Enter new password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                          disabled={savingPassword}
                        />

                        <button
                          type="button"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-blue-400"
                        >
                          {showNewPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>

                      <p className="mt-2 text-xs text-slate-500">
                        Use at least 8 characters for your new password.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        savingPassword ||
                        !passwordData.current_password ||
                        !passwordData.new_password
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {savingPassword ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <LockKeyhole size={17} />
                      )}
                      {savingPassword ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </section>

                {/* Security Information */}
                <section className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-5">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={21}
                      className="shrink-0 text-emerald-400"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-emerald-300">
                        Account Security
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-slate-500">
                        Never share your password with anyone. Use a strong,
                        unique password to protect your developer account.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ================================= */}
            {/* 4. DANGER ZONE */}
            {/* ================================= */}

            {activeTab === "danger" && (
              <div className="space-y-6">
                <section className="overflow-hidden rounded-xl border border-red-500/20 bg-[#111318]">
                  <div className="border-b border-red-500/15 bg-red-500/[0.06] p-5 sm:p-7">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                        <AlertTriangle size={21} className="text-red-400" />
                      </div>

                      <div>
                        <h3 className="font-bold text-red-400">Danger Zone</h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Irreversible account actions
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-7">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="max-w-xl">
                        <h4 className="text-base font-bold text-white">
                          Permanently Delete Your Account
                        </h4>

                        <p className="mt-3 text-sm leading-7 text-slate-400">
                          Once you delete your DACP account, this action cannot
                          be undone. Your account access will be permanently
                          removed.
                        </p>

                        <ul className="mt-4 space-y-2 text-xs leading-6 text-slate-500">
                          <li className="flex items-start gap-2">
                            <X
                              size={14}
                              className="mt-1 shrink-0 text-red-400"
                            />
                            You will lose access to your DACP account.
                          </li>

                          <li className="flex items-start gap-2">
                            <X
                              size={14}
                              className="mt-1 shrink-0 text-red-400"
                            />
                            Your profile will no longer be available.
                          </li>

                          <li className="flex items-start gap-2">
                            <X
                              size={14}
                              className="mt-1 shrink-0 text-red-400"
                            />
                            This action cannot be reversed.
                          </li>
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deletingAccount}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingAccount ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                        {deletingAccount ? "Deleting..." : "Delete Account"}
                      </button>
                    </div>

                    <div className="mt-7 rounded-lg border border-red-500/15 bg-red-500/[0.04] p-4">
                      <div className="flex items-start gap-3">
                        <LockKeyhole
                          size={18}
                          className="mt-0.5 shrink-0 text-red-400"
                        />
                        <div>
                          <p className="text-sm font-semibold text-red-300">
                            Password Verification Required
                          </p>
                          <p className="mt-1 text-xs leading-6 text-slate-500">
                            For your protection, DACP will ask for your current
                            password before deleting your account. Your account
                            will only be deleted if the password matches.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default UserProfile;
