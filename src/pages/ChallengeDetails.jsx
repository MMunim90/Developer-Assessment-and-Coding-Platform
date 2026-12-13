import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import CodeMirror from "@uiw/react-codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Code2,
  Copy,
  FileText,
  LoaderCircle,
  Maximize2,
  Play,
  RotateCcw,
  Send,
  Tag,
  Terminal,
  UserRound,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

import { AuthContext } from "../context/AuthContext";
import { baseURL } from "../services/BaseURL";

const difficultyStyles = {
  beginner: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  intermediate: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  advance: "text-orange-400 bg-orange-400/10 border-orange-400/20",
  expert: "text-red-400 bg-red-400/10 border-red-400/20",
};

const starterCode = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your solution here

    return 0;
}`;

const languages = [
  { label: "C++ (GCC 17)", value: "cpp" },
  { label: "C (GCC 17)", value: "c" },
  { label: "Python 3", value: "python" },
  { label: "Java", value: "java" },
  { label: "JavaScript", value: "javascript" },
];

const languageTemplates = {
  cpp: starterCode,
  c: `#include <stdio.h>

int main() {
    // Write your solution here

    return 0;
}`,
  python: `def solve():
    # Write your solution here
    pass


if __name__ == "__main__":
    solve()`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // Write your solution here
    }
}`,
  javascript: `function solve() {
    // Write your solution here
}

solve();`,
};

const getTags = (tags) => {
  if (!tags) return [];

  if (Array.isArray(tags)) return tags;

  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function ChallengeDetails() {
  const { challengeId } = useParams();
  const navigate = useNavigate();
  const {
    authUser,
    accessToken,
    loading: authLoading,
  } = useContext(AuthContext);

  const [challenge, setChallenge] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState(languageTemplates.cpp);
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const editorRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const fetchChallenge = useCallback(async () => {
    if (!accessToken) return;

    setPageLoading(true);
    setPageError("");

    try {
      const response = await fetch(`${baseURL}/challenge/${challengeId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(errorData.detail || "Unable to load this challenge.");
      }

      const data = await response.json();
      setChallenge(data);
    } catch (error) {
      setPageError(error.message || "Something went wrong.");
    } finally {
      setPageLoading(false);
    }
  }, [challengeId, accessToken]);

  useEffect(() => {
    if (!authLoading && !authUser) {
      navigate("/login", {
        state: { from: `/challenges/${challengeId}` },
        replace: true,
      });
      return;
    }

    if (accessToken) {
      fetchChallenge();
    }
  }, [
    authLoading,
    authUser,
    accessToken,
    challengeId,
    navigate,
    fetchChallenge,
  ]);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setCode(languageTemplates[newLanguage]);
  };

  const handleResetCode = async () => {
    const result = await Swal.fire({
      title: "Reset code?",
      text: "Your current code will be replaced with the starter template.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Reset Code",
      cancelButtonText: "Keep Editing",
      confirmButtonColor: "#2563EB",
      background: "#111318",
      color: "#F1F5F9",
      customClass: {
        popup: "dacp-swal-popup",
        title: "dacp-swal-title",
        confirmButton: "dacp-swal-confirm",
        cancelButton: "dacp-swal-cancel",
      },
    });

    if (result.isConfirmed) {
      setCode(languageTemplates[language]);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      Swal.fire({
        title: "Copy failed",
        text: "Your browser could not copy the code.",
        icon: "error",
        background: "#111318",
        color: "#F1F5F9",
      });
    }
  };

  const handleEditorScroll = () => {
    if (lineNumbersRef.current && editorRef.current) {
      lineNumbersRef.current.scrollTop = editorRef.current.scrollTop;
    }
  };

  const showComingSoon = (action) => {
    Swal.fire({
      title: `${action} coming soon`,
      text: "The code execution and submission system has not been connected to the backend yet.",
      icon: "info",
      confirmButtonText: "Got it",
      confirmButtonColor: "#2563EB",
      background: "#111318",
      color: "#F1F5F9",
      customClass: {
        popup: "dacp-swal-popup",
        title: "dacp-swal-title",
        confirmButton: "dacp-swal-confirm",
      },
    });
  };

  const tags = getTags(challenge?.tags);
  const difficulty = challenge?.difficulty?.toLowerCase() || "beginner";

  const lineCount = Math.max(code.split("\n").length, 1);

  if (authLoading || pageLoading) {
    return (
      <div className="min-h-screen bg-[#08090D] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoaderCircle className="animate-spin text-blue-500" size={34} />
          <p className="text-sm text-slate-500">Loading challenge...</p>
        </div>
      </div>
    );
  }

  if (!authUser) return null;

  if (pageError) {
    return (
      <div className="min-h-screen bg-[#08090D] flex items-center justify-center px-5">
        <div className="w-full max-w-md rounded-xl border border-white/[0.07] bg-[#111318] p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-400" size={38} />

          <h2 className="text-xl font-semibold text-white">
            Unable to load challenge
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-400">{pageError}</p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => navigate("/challenges")}
              className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
            >
              Go Back
            </button>

            <button
              onClick={fetchChallenge}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!challenge) return null;

  return (
    <div className="min-h-screen bg-[#08090D] text-slate-200">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#08090D]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[66px] max-w-[1800px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              to="/challenges"
              className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={17} />
              <span className="hidden sm:inline">Challenges</span>
            </Link>

            <div className="h-5 w-px bg-white/10" />

            <div className="flex items-center gap-2">
              <Code2 className="text-blue-400" size={20} />
              <span className="font-bold tracking-tight text-white">DACP</span>
              <span className="hidden rounded border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-400 sm:inline">
                Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Editor ready
            </div>

            <button
              onClick={() => navigate("/challenges")}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/5"
            >
              All Problems
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-[1800px] p-3 sm:p-5 lg:p-6">
        <div
          className={`grid items-start gap-5 ${
            editorExpanded ? "grid-cols-1" : "grid-cols-1 xl:grid-cols-2"
          }`}
        >
          {/* LEFT: Problem Description */}
          {!editorExpanded && (
            <section className="min-w-0 overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318]">
              {/* Problem Header */}
              <div className="border-b border-white/[0.07] p-5 sm:p-7">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-400">
                    Problem #{challenge.id}
                  </span>

                  <span
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${
                      difficultyStyles[difficulty] || difficultyStyles.beginner
                    }`}
                  >
                    {difficulty === "advance" ? "Advanced" : difficulty}
                  </span>

                  <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400">
                    {challenge.difficulty_rating} Rating
                  </span>
                </div>

                <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                  {challenge.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <UserRound size={14} />
                    <span>{challenge.writers || "DACP Editorial Team"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock3 size={14} />
                    <span>Added {formatDate(challenge.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Problem Content */}
              <div className="space-y-8 p-5 sm:p-7">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <FileText size={17} className="text-blue-400" />
                    <h2 className="text-sm font-semibold text-white">
                      Problem Description
                    </h2>
                  </div>

                  <div className="text-sm leading-8 text-slate-300">
                    {challenge.description ? (
                      <p className="whitespace-pre-wrap">
                        {challenge.description}
                      </p>
                    ) : (
                      <p className="text-slate-500">
                        No problem description is available.
                      </p>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <Tag size={16} className="text-blue-400" />
                    <h2 className="text-sm font-semibold text-white">
                      Related Topics
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {tags.length > 0 ? (
                      tags.map((tag, index) => (
                        <span
                          key={`${tag}-${index}`}
                          className="rounded-md border border-white/[0.08] bg-[#0D1017] px-3 py-1.5 text-xs text-slate-400 transition hover:border-blue-500/30 hover:text-blue-400"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">
                        No topics added.
                      </span>
                    )}
                  </div>
                </div>

                {/* Problem Information */}
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <Terminal size={17} className="text-blue-400" />
                    <h2 className="text-sm font-semibold text-white">
                      Problem Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-white/[0.06] bg-[#0D1017] p-4">
                      <p className="text-[11px] text-slate-500">Problem ID</p>
                      <p className="mt-2 text-lg font-semibold text-white">
                        #{challenge.id}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/[0.06] bg-[#0D1017] p-4">
                      <p className="text-[11px] text-slate-500">Rating</p>
                      <p className="mt-2 text-lg font-semibold text-blue-400">
                        {challenge.difficulty_rating}
                      </p>
                    </div>

                    <div className="rounded-lg border border-white/[0.06] bg-[#0D1017] p-4">
                      <p className="text-[11px] text-slate-500">Difficulty</p>
                      <p className="mt-2 text-lg font-semibold capitalize text-white">
                        {difficulty === "advance" ? "Advanced" : difficulty}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Future Test Cases Section */}
                <div className="rounded-lg border border-dashed border-white/10 bg-[#0D1017]/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10">
                      <CheckCircle2 size={17} className="text-blue-400" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-200">
                        Test Cases
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Test cases and sample input/output will be available
                        here.
                      </p>
                    </div>
                  </div>

                  <span className="mt-4 inline-block rounded border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    Coming Soon
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* RIGHT: Code Editor */}
          <section
            className={`min-w-0 overflow-hidden rounded-xl border border-white/[0.07] bg-[#111318] ${
              editorExpanded ? "min-h-[calc(100vh-120px)]" : ""
            }`}
          >
            {/* Editor Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
                  <Code2 size={18} className="text-blue-400" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Code Editor
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Write your solution
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditorExpanded(!editorExpanded)}
                title={editorExpanded ? "Exit expanded view" : "Expand editor"}
                className="rounded-lg border border-white/[0.08] p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                {editorExpanded ? <X size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>

            {/* Language and Editor Tools */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0D1017] px-4 py-3 sm:px-5">
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="appearance-none rounded-lg border border-white/10 bg-[#151922] py-2 pl-3 pr-9 text-xs font-medium text-slate-200 outline-none transition focus:border-blue-500/50"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  title="Copy code"
                  className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  {copied ? (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  ) : (
                    <Copy size={14} />
                  )}
                  <span className="hidden sm:inline">
                    {copied ? "Copied" : "Copy"}
                  </span>
                </button>

                <button
                  onClick={handleResetCode}
                  title="Reset code"
                  className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 py-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <RotateCcw size={14} />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            </div>

            {/* Editor */}
            <div className="relative flex min-h-[480px] bg-[#0B0E14] sm:min-h-[600px]">
              {/* Line Numbers */}
              <div
                ref={lineNumbersRef}
                className="w-12 shrink-0 overflow-hidden border-r border-white/[0.05] bg-[#0B0E14] py-5 text-right font-mono text-xs leading-[22px] text-slate-600 sm:w-14"
              >
                {Array.from({ length: lineCount }, (_, index) => (
                  <div key={index} className="pr-3">
                    {index + 1}
                  </div>
                ))}
              </div>

              {/* Syntax Highlighted Code Editor */}
              <div className="w-full min-w-0">
                <CodeMirror
                  value={code}
                  height="600px"
                  theme={oneDark}
                  extensions={[cpp()]}
                  onChange={(value) => setCode(value)}
                  basicSetup={{
                    lineNumbers: false,
                    foldGutter: true,
                    highlightActiveLine: true,
                    bracketMatching: true,
                    autocompletion: true,
                    indentOnInput: true,
                    tabSize: 4,
                  }}
                  className="dacp-code-editor text-sm"
                />
              </div>
            </div>

            {/* Editor Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#0D1017] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Editing
                </span>

                <span>{code.split("\n").length} lines</span>

                <span className="hidden sm:inline">UTF-8</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => showComingSoon("Run")}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
                >
                  <Play size={14} />
                  Run
                </button>

                <button
                  onClick={() => showComingSoon("Submit")}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/10 transition hover:bg-blue-500"
                >
                  <Send size={14} />
                  Submit
                </button>
              </div>
            </div>

            {/* Execution Notice */}
            <div className="flex items-start gap-2 border-t border-white/[0.05] px-4 py-3 sm:px-5">
              <AlertCircle
                size={14}
                className="mt-0.5 shrink-0 text-slate-500"
              />
              <p className="text-[11px] leading-5 text-slate-500">
                Code execution and submission are not connected yet. Your code
                currently stays in this editor only.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
