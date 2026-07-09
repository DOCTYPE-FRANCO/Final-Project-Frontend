import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

function ElectionResults() {
  const { id } = useParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchResults();
  }, [id]);

  async function fetchResults() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/api/elections/${id}/results`);
      const data = response.data?.data ?? response.data;
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load election results.");
    } finally {
      setLoading(false);
    }
  }

  const voteCountForCandidate = (candidate) => {
    if (typeof candidate.votes === "number") return candidate.votes;
    if (typeof candidate.voteCount === "number") return candidate.voteCount;
    if (candidate.voters && Array.isArray(candidate.voters)) return candidate.voters.length;
    return 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="rounded-3xl bg-white p-10 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-slate-900">Loading election results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="rounded-3xl bg-white p-10 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-red-600">{error}</p>
          <Link to="/admin" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700">Back to election list</Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14">
      <div className="mx-auto w-full max-w-6xl">
        <div className="rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Election Results</h1>
              <p className="mt-2 text-sm text-slate-500">Per-position and per-candidate vote counts.</p>
            </div>
            <Link
              to="/admin"
              className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to list
            </Link>
          </div>

          <div className="mt-8 space-y-6">
            {results && Array.isArray(results.positions) ? results.positions.map((position, index) => (
              <section key={`${position.positionName}-${index}`} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Position</p>
                    <h2 className="text-2xl font-semibold text-slate-900">{position.positionName || `Position ${index + 1}`}</h2>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-200">
                    Candidates: {Array.isArray(position.candidates) ? position.candidates.length : 0}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {Array.isArray(position.candidates) ? position.candidates.map((candidate, candIndex) => (
                    <div key={`${candidate.name || candIndex}-${candIndex}`} className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-100 border border-slate-200">
                      <p className="text-sm text-slate-500">Candidate</p>
                      <p className="mt-2 text-lg font-semibold text-slate-900">{candidate.name || `Candidate ${candIndex + 1}`}</p>
                      <p className="mt-3 text-sm text-slate-600">Votes: <span className="font-semibold text-slate-900">{voteCountForCandidate(candidate)}</span></p>
                    </div>
                  )) : (
                    <p className="text-sm text-slate-500">No candidates found for this position.</p>
                  )}
                </div>
              </section>
            )) : (
              <p className="text-sm text-slate-500">No results available yet.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ElectionResults;
