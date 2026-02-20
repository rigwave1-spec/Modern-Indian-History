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
    .replace(/\s+/g, "")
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
  if (completed === governors.length) {
    setFinished(true);
  }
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
        normalize(g.match) === normalized && answers[i] === null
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
    <main className="min-h-screen bg-gray-100 flex justify-center items-start py-12">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-xl p-10">

        {/* HEADER */}
        <h1 className="text-4xl font-extrabold mb-10 text-center tracking-tight">
          <span className="text-orange-500">Governor-Generals</span>
          <span className="text-gray-800"> (Company Rule)</span>
        </h1>

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-6">

          <div className="text-lg font-semibold">
            ⏱ {formatTime(timeLeft)}
          </div>

          <div className="flex gap-3">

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
              }}
              className="px-4 py-2 rounded-md bg-orange-100 text-orange-700 hover:bg-orange-200 transition"
            >
              Restart
            </button>

            <button
              onClick={() => {
  setFinished(true);
}}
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

          <div className="flex items-center gap-4">

            <select
              value={mode}
              onChange={(e) =>
                setMode(e.target.value as "number" | "percent")
              }
              className="border px-3 py-1 rounded"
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
        <div className="flex justify-center mb-10">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            placeholder="Type name in order"
            className={`border rounded-l px-4 py-2 w-80 ${
              flashRed ? "bg-red-200" : ""
            }`}
          />
          <button
            onClick={handleSubmit}
            className="bg-orange-500 text-white px-6 py-2 rounded-r hover:bg-orange-600 transition"
          >
            Submit
          </button>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-2 gap-6 justify-items-center">

          {governors.map((gov, index) => (
            <div
              key={index}
              className="flex items-center justify-between w-96 text-sm gap-4"
            >
              <div
                className={`w-56 h-10 rounded-md border flex items-center justify-center font-medium transition ${
                  answers[index] === "green"
                    ? "bg-green-200 border-green-500 text-green-900"
                    : answers[index] === "yellow"
                    ? "bg-yellow-200 border-yellow-500 text-yellow-900"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                {answers[index] ? gov.display : ""}
              </div>

              <div className="text-gray-500 w-28 text-right">
                {gov.years}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* PAUSE OVERLAY */}
      {paused && (
  <div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50">
    <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-12 w-96 text-center shadow-2xl border border-white/40">

      <h2 className="text-3xl font-bold mb-6 text-orange-500">
        Paused
      </h2>

      <button
        onClick={() => setPaused(false)}
        className="px-6 py-3 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition cursor-pointer active:scale-95"
      >
        Resume
      </button>

    </div>
  </div>
)}

      {finished && (
<div className="fixed inset-0 backdrop-blur-md bg-white/30 flex items-center justify-center z-50">
<div className="bg-white/90 backdrop-blur-lg rounded-2xl p-12 w-96 text-center shadow-2xl border border-white/40">
      <h2 className="text-3xl font-bold mb-6 text-orange-500">
        Quiz Complete
      </h2>

      <div className="text-xl mb-4">
        Score: {completed} / {governors.length}
      </div>

      <div className="text-lg mb-6">
        {Math.round(progress)}%
      </div>

      {completed === governors.length && (
        <div className="text-green-600 font-semibold mb-4">
          Perfect Run.
        </div>
      )}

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
)}

    </main>
  );
}
