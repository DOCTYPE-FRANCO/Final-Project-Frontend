import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import api from "../utils/api";

function AdminDashboard() {
  const location = useLocation();
  const { code } = useParams();
  const [election, setElection] = useState(location.state?.election || null);
  const [loading, setLoading] = useState(!Boolean(location.state?.election));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!election) {
      fetchElectionSummary();
    }
  }, [election]);

  async function fetchElectionSummary() {
    setLoading(true);
    setError("");

    try {
      const electionCode = location.state?.election?.electionCode || code;
      if (!electionCode) {
        throw new Error("Election code is required to load the dashboard.");
      }

      const response = await api.get(`/api/elections/${electionCode}`);
      const data = response.data?.data ?? response.data;
      const result = Array.isArray(data) ? data[0] : data;
      setElection(result || null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load election dashboard.");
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
        </div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-14">
        <div className="rounded-3xl bg-white p-10 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-slate-900">No election data available yet.</p>
          <p className="mt-2 text-sm text-slate-500">Create an election first, then return to this dashboard.</p>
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
              <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="mt-2 text-sm text-slate-500">
                Election: <span className="font-semibold text-slate-900">{election.title || election.name || "Untitled election"}</span>
              </p>
              {election.electionCode && (
                <p className="text-sm text-slate-500">Election code: {election.electionCode}</p>
              )}
            </div>
            <div className="rounded-3xl bg-blue-50 p-4 text-sm font-semibold text-blue-700">
              Total positions: {Array.isArray(election.positions) ? election.positions.length : 0}
            </div>
          </div>

          <div className="mt-8 grid gap-6">
            {Array.isArray(election.positions) ? election.positions.map((position, index) => (
              <section key={`${position.positionName}-${index}`} className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Position</p>
                    <h2 className="text-2xl font-semibold text-slate-900">{position.positionName || `Position ${index + 1}`}</h2>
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

export default AdminDashboard;
