export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-white">
      <h1 className="text-3xl font-bold mb-6">
        Modern Indian History Recall
      </h1>

      <a
        href="/quiz/governor-generals"
        className="px-6 py-3 bg-black text-white rounded-lg"
      >
        Start Governor-Generals Chronology Quiz
      </a>
    </main>
  );
}

