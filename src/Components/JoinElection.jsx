import { useState } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Election", href: "/election" },
  { label: "Contact Developer", href: "/contact-developer" },
];

export default function JoinElection() {
  const [electionCode, setElectionCode] = useState("");
  const [error, setError] = useState("");

  const handleJoinElection = (e) => {
    e.preventDefault();

    if (!electionCode.trim()) {
      setError("Please enter an election code.");
      return;
    }

    setError("");

    // TODO: Replace this with your API call or navigation logic
    console.log("Joining election with code:", electionCode);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        

        {/* Page Title */}
        <section className="mx-auto mt-7 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Join an Election
          </h1>

          <p className="mx-auto mt-3 max-w-md text-[12px] leading-5 text-slate-400">
            Enter the election code provided by your administrator to participate
            in an election.
          </p>
        </section>

        {/* Join Election Card */}
        <form
          onSubmit={handleJoinElection}
          className="mx-auto mt-11 w-full max-w-[510px] rounded-2xl border border-slate-100 bg-white px-6 py-8 shadow-[0_14px_35px_rgba(15,23,42,0.13)] sm:px-8"
        >
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 11l2 2 4-5" />
              <path d="M5 5h14v14H5z" />
            </svg>
          </div>

          <div className="mt-7">
            <label
              htmlFor="electionCode"
              className="mb-2 block text-left text-[10px] font-extrabold uppercase tracking-wide text-slate-600"
            >
              Election Code
            </label>

            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>

              <input
                id="electionCode"
                type="text"
                value={electionCode}
                onChange={(e) => setElectionCode(e.target.value)}
                placeholder="Enter election code"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {error && (
              <p className="mt-2 text-left text-xs font-medium text-red-500">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            Join Election
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </button>

          <p className="mt-4 text-center text-[11px] text-slate-400">
            You must have permission from the election administrator to
            participate.
          </p>
        </form>
      </div>
    </main>
  );
}
