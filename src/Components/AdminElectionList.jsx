import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../utils/api";

function AdminElectionList() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();
  const createdElectionId = location.state?.createdElectionId;
  const createdElection = location.state?.createdElection;

  useEffect(() => {
    fetchElections();
  }, []);

  async function fetchElections() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/elections");
      const data = response.data?.data ?? response.data;
      const list = Array.isArray(data) ? data : [];

      // If we received a createdElection via navigation state and it's not in the list, prepend it
      if (createdElection) {
        const createdId = String(createdElection._id || createdElection.id || createdElection.electionId || createdElection.electionCode);
        const exists = list.some((it) => String(it._id || it.id || it.electionId || it.electionCode) === createdId);
        if (!exists) {
          list.unshift(createdElection);
        }
      }

      setElections(list);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load elections list.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14">
      <div className="mx-auto w-full max-w-6xl">
        <div className="rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Election List</h1>
              <p className="mt-2 text-sm text-slate-500">Your available elections and quick access to dashboard and results.</p>
            </div>
            <Link
              to="/election"
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Create new election
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 text-center text-slate-600">Loading elections...</div>
          ) : error ? (
            <div className="mt-10 rounded-3xl bg-red-50 p-5 text-sm text-red-700">{error}</div>
          ) : elections.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-slate-50 p-8 text-sm text-slate-500">
              No elections found. Create one to get started.
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {elections.map((election) => {
                const isNew = String(election._id || election.id || election.electionId) === String(createdElectionId);

                return (
                  <section
                    key={election._id || election.id || election.electionId || election.electionCode}
                    className={`rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm ${isNew ? "border-blue-400 bg-blue-50" : ""}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-slate-500">Election</p>
                        <h2 className="text-2xl font-semibold text-slate-900">{election.title || election.name || "Untitled Election"}</h2>
                        <p className="mt-2 text-sm text-slate-500">Code: {election.electionCode || "N/A"}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/admin/elections/${election._id || election.id || election.electionId}/dashboard`}
                          className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                        >
                          Dashboard
                        </Link>
                        <Link
                          to={`/admin/elections/${election._id || election.id || election.electionId}/results`}
                          className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                          Results
                        </Link>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">
                        <p className="font-semibold text-slate-900">Positions</p>
                        <p className="mt-2 text-xl">{Array.isArray(election.positions) ? election.positions.length : 0}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">
                        <p className="font-semibold text-slate-900">Start</p>
                        <p className="mt-2">{election.startDate ? new Date(election.startDate).toLocaleString() : "—"}</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">
                        <p className="font-semibold text-slate-900">End</p>
                        <p className="mt-2">{election.endDate ? new Date(election.endDate).toLocaleString() : "—"}</p>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default AdminElectionList;
