"use client";

import { useState, useEffect } from "react";

const governors = [
  { display: "Warren Hastings", match: "hastings", years: "1774 - 1785" },
  { display: "Lord Cornwallis", match: "cornwallis", years: "1786 - 1793" },
  { display: "Sir John Shore", match: "shore", years: "1793 - 1798" },
  { display: "Lord Wellesley", match: "wellesley", years: "1798 - 1805" },
  { display: "Sir George Barlow", match: "barlow", years: "1805 - 1807" },
  { display: "Lord Minto I", match: "minto1", years: "1807 - 1813" },
  { display: "Lord Hastings", match: "hastings", years: "1813 - 1823" },
  { display: "Lord Amherst", match: "amherst", years: "1823 - 1828" },
  { display: "Lord William Bentinck", match: "bentinck", years: "1828 - 1835" },
  { display: "Lord Metcalfe", match: "metcalfe", years: "1835 - 1836" },
  { display: "Lord Auckland", match: "auckland", years: "1836 - 1842" },
  { display: "Lord Ellenborough", match: "ellenborough", years: "1842 - 1844" },
  { display: "Lord Hardinge I", match: "hardinge1", years: "1844 - 1848" },
  { display: "Lord Dalhousie", match: "dalhousie", years: "1848 - 1856" },
  { display: "Lord Canning", match: "canning", years: "1856 - 1857" },
];

function normalize(input: string) {
  let value = input
    .toLowerCase()
    .replace("lord", "")
    .replace("sir", "")
    .replace(/\s+/g, " ")
    .trim();

  if (value.endsWith("i")) value = value.slice(0, -1) + "1";
  if (value === "hardinge") return "hardinge1";

  return value;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s
    .toString()
    .padStart(2, "0")}`;
}

export default function Quiz() {
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<(null | "green" | "yellow")[]>(
    Array(governors.length).fill(null)
  );
  const [timeLeft, setTimeLeft] = useState(120);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const [flashRed, setFlashRed] = useState(false);
  const [mode, setMode] = useState<"number" | "percent">("number");
  const [finished, setFinished] = useState(false);

  const completed = answers.filter((a) => a !== null).length;
  const progress = (completed / governors.length) * 100;

  useEffect(() => {
    if (completed === governors.length) setFinished(true);
  }, [completed]);

  useEffect(() => {
    if (paused || finished) return;

    if (timeLeft === 0) {
      setFinished(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, timeLeft, finished]);

  const handleSubmit = () => {
    if (locked || paused || finished) return;

    const normalized = normalize(input);

    const index = governors.findIndex(
  (g, i) =>
    (
      normalize(g.match) === normalized ||
      normalize(g.display) === normalized
    ) &&
    answers[i] === null
);

    if (index === -1) {
      setFlashRed(true);
      if (navigator.vibrate) navigator.vibrate(150);
      setTimeout(() => setFlashRed(false), 250);
      setInput("");
      return;
    }

    const firstEmpty = answers.findIndex((a) => a === null);
    const newAnswers = [...answers];

    newAnswers[index] =
      index === firstEmpty ? "green" : "yellow";

    setAnswers(newAnswers);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-gray-100 flex justify-center items-start py-6 md:py-12">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-lg p-6 md:p-10 mx-4">

        {/* HEADER */}
        <h1 className="text-3xl md:text-4xl font-extrabold mb-10 text-center">
          <span className="text-orange-500">Governor-Generals</span>
          <span className="text-gray-800"> (Company Rule)</span>
        </h1>

        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-6">

          <div className="text-lg font-bold text-gray-900 text-center md:text-left">
            ⏱ {formatTime(timeLeft)}
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <button
              onClick={() => setPaused(true)}
              className="px-4 py-2 rounded-md bg-orange-500 text-white hover:bg-orange-600 transition"
            >
              Pause
            </button>

            <button
              onClick={() => {
                setAnswers(Array(governors.length).fill(null));
                setTimeLeft(120);
                setPaused(false);
                setFinished(false);
              }}
              className="px-4 py-2 rounded-md bg-orange-100 text-orange-700 hover:bg-orange-200 transition"
            >
              Restart
            </button>

            <button
              onClick={() => setFinished(true)}
              className="px-4 py-2 rounded-md bg-orange-500 text-white hover:bg-orange-600 transition"
            >
              Finish
            </button>

            <button
              onClick={() => setLocked(!locked)}
              className="px-4 py-2 rounded-md bg-orange-100 text-orange-700 hover:bg-orange-200 transition"
            >
              {locked ? "Unlock" : "Lock"}
            </button>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-4">
            <select
              value={mode}
              onChange={(e) =>
                setMode(e.target.value as "number" | "percent")
              }
              className="border border-gray-400 bg-white text-gray-900 font-medium px-3 py-1 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="number">Numerical</option>
              <option value="percent">Percentage</option>
            </select>

            <div className="text-lg font-semibold">
              {mode === "number"
                ? `${completed}/${governors.length}`
                : `${Math.round(progress)}%`}
            </div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="w-full bg-gray-200 h-3 rounded-full mb-8 overflow-hidden">
          <div
            className="bg-orange-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* INPUT */}
        <div className="flex flex-col md:flex-row justify-center gap-3 mb-8">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            placeholder="Type name in order"
            className={`border border-gray-400 text-gray-900 placeholder-gray-500
px-4 py-2 w-full md:w-80 rounded-md md:rounded-l
focus:outline-none focus:ring-2 focus:ring-orange-500
${flashRed ? "bg-red-200" : "bg-white"}`}
          />
          <button
            onClick={handleSubmit}
            className="bg-orange-500 text-white px-6 py-2 rounded-md md:rounded-r hover:bg-orange-600 transition w-full md:w-auto"
          >
            Submit
          </button>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {governors.map((gov, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <div
                className={`flex-1 min-h-[38px] md:h-10 rounded-md border flex items-center justify-center font-medium transition ${
                  answers[index] === "green"
                    ? "bg-green-200 border-green-500 text-green-900"
                    : answers[index] === "yellow"
                    ? "bg-yellow-200 border-yellow-500 text-yellow-900"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                {answers[index] ? gov.display : ""}
              </div>

              <div className="text-gray-500 text-xs md:text-sm whitespace-nowrap">
                {gov.years}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PAUSE OVERLAY */}
      {paused && (
        <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50">
          <div className="bg-white/90 rounded-2xl p-10 w-[90%] max-w-sm text-center shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-orange-500">
              Paused
            </h2>
            <button
              onClick={() => setPaused(false)}
              className="px-6 py-3 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition"
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {/* FINISH MODAL */}
     {finished && (
  <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50">
    <div className="bg-white/95 rounded-2xl p-6 w-[95%] max-w-md shadow-2xl max-h-[85vh] overflow-y-auto">

      <h2 className="text-2xl font-bold mb-4 text-orange-500 text-center">
        Quiz Complete
      </h2>

      <div className="text-center mb-4">
        <div className="text-lg font-semibold">
          Score: {completed} / {governors.length}
        </div>
        <div className="text-sm text-gray-600">
          {Math.round(progress)}%
        </div>
      </div>

      <div className="border-t pt-4 space-y-2">
        {governors.map((gov, index) => {
          const userStatus = answers[index];

          return (
            <div
              key={index}
              className={`flex justify-between text-sm px-2 py-1 rounded ${
                userStatus ? "bg-green-50" : "bg-red-50"
              }`}
            >
              <span className={userStatus ? "text-green-700" : "text-red-700"}>
                {gov.display}
              </span>
              <span className="text-gray-500">
                {gov.years}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => {
            setAnswers(Array(governors.length).fill(null));
            setTimeLeft(120);
            setFinished(false);
            setPaused(false);
            setLocked(false);
          }}
          className="px-6 py-3 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition"
        >
          Play Again
        </button>
      </div>

    </div>
  </div>
)}
    </main>
  );
}