import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

function ElectionDashboard() {
  const { id } = useParams();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, [id]);

  async function fetchDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/api/elections/${id}/dashboard`);
      const data = response.data?.data ?? response.data;
      setElection(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load election dashboard.");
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

  const totalVotes = (position) => {
    if (!position?.candidates) return 0;
    return position.candidates.reduce((sum, candidate) => sum + voteCountForCandidate(candidate), 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="rounded-3xl bg-white p-10 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-slate-900">Loading election dashboard...</p>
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
              <h1 className="text-3xl font-bold text-slate-900">Election Dashboard</h1>
              <p className="mt-2 text-sm text-slate-500">Stats for the selected election.</p>
            </div>
            <Link
              to="/admin"
              className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to list
            </Link>
          </div>

          <div className="mt-8 grid gap-6">
            <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Election</p>
                  <h2 className="text-2xl font-semibold text-slate-900">{election.title || election.name || "Untitled Election"}</h2>
                  {election.electionCode && <p className="mt-1 text-sm text-slate-500">Code: {election.electionCode}</p>}
                </div>
                <div className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-200">
                  Positions: {Array.isArray(election.positions) ? election.positions.length : 0}
                </div>
              </div>
            </section>

            {Array.isArray(election.positions) ? election.positions.map((position, index) => (
              <section key={`${position.positionName}-${index}`} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Position</p>
                    <h3 className="text-xl font-semibold text-slate-900">{position.positionName || `Position ${index + 1}`}</h3>
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-200">
                    Total votes: {totalVotes(position)}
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
                    <p className="text-sm text-slate-500">No candidates available.</p>
                  )}
                </div>
              </section>
            )) : (
              <p className="text-sm text-slate-500">No positions found for this election.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ElectionDashboard;
