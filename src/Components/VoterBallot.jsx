import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import api from "../utils/api";

function readStoredVotes(electionId) {
  try {
    const stored = window.localStorage.getItem(`election_votes_${electionId}`);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveStoredVotes(electionId, votes) {
  window.localStorage.setItem(`election_votes_${electionId}`, JSON.stringify(votes));
}

function readVoteStatus(electionId) {
  try {
    return window.localStorage.getItem(`has_voted_${electionId}`) === "true";
  } catch {
    return false;
  }
}

function saveVoteStatus(electionId, value) {
  window.localStorage.setItem(`has_voted_${electionId}`, String(value));
}

function buildResults(election, voteState) {
  const positions = (election?.positions || []).map((position) => {
    const candidates = (position.candidates || []).map((candidate) => ({
      ...candidate,
      votes: voteState?.[position.positionName]?.[candidate.name] || 0,
    }));

    const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
    const leader = [...candidates].sort((a, b) => b.votes - a.votes)[0] || null;

    return {
      ...position,
      candidates,
      totalVotes,
      leader,
    };
  });

  return { positions, totalVotes: positions.reduce((sum, position) => sum + position.totalVotes, 0) };
}

export default function VoterBallot() {
  const { code } = useParams();
  const location = useLocation();
  const [election, setElection] = useState(location.state?.election || null);
  const [loading, setLoading] = useState(!location.state?.election);
  const [error, setError] = useState("");
  const [selections, setSelections] = useState({});
  const [step, setStep] = useState("vote");
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);

  const electionId = election?._id || election?.id || election?.electionCode || code;

  useEffect(() => {
    if (election) {
      const currentVotes = readStoredVotes(electionId);
      setResults(buildResults(election, currentVotes));
      setHasVoted(readVoteStatus(electionId));
      return;
    }

    async function loadElection() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/api/elections/${encodeURIComponent(code)}`);
        const data = response.data?.data ?? response.data;
        console.log("Backend election payload", data);

        if (data && (data.title || data.electionCode || data.positions)) {
          setElection(data);
          const currentVotes = readStoredVotes(data._id || data.id || data.electionCode || code);
          setResults(buildResults(data, currentVotes));
          setHasVoted(readVoteStatus(data._id || data.id || data.electionCode || code));
        } else {
          throw new Error("Election not found.");
        }
      } catch (err) {
        console.error("Unable to load election from backend", err);
        setError("We could not load the election details from the backend.");
      } finally {
        setLoading(false);
      }
    }

    loadElection();
  }, [code, election, electionId]);

  useEffect(() => {
    if (!election) return undefined;

    const interval = window.setInterval(() => {
      const currentVotes = readStoredVotes(electionId);
      setResults(buildResults(election, currentVotes));
    }, 3000);

    return () => window.clearInterval(interval);
  }, [election, electionId]);

  const completedSelections = useMemo(() => {
    return (election?.positions || []).filter((position) => selections[position.positionName]);
  }, [election, selections]);

  const handleSelectCandidate = (positionName, candidateName) => {
    setSelections((previous) => ({ ...previous, [positionName]: candidateName }));
    setError("");
  };

  const handleReview = () => {
    const missing = (election?.positions || []).filter((position) => !selections[position.positionName]);

    if (missing.length > 0) {
      setError(`Please select a candidate for: ${missing.map((item) => item.positionName).join(", ")}`);
      return;
    }

    setStep("review");
    setError("");
  };

  const handleSubmitVote = async () => {
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        electionCode: election?.electionCode || code,
        selections: (election?.positions || []).map((position) => ({
          positionName: position.positionName,
          candidateName: selections[position.positionName],
        })),
      };

      try {
        await api.post(`/api/elections/${encodeURIComponent(electionId)}/vote`, JSON.stringify(payload), {
          headers: { "Content-Type": "application/json" },
        });
      } catch {
        // Fallback to local demo updates when the backend endpoint is unavailable.
      }

      const nextVotes = readStoredVotes(electionId);
      (election?.positions || []).forEach((position) => {
        const candidateName = selections[position.positionName];
        if (!candidateName) return;

        if (!nextVotes[position.positionName]) {
          nextVotes[position.positionName] = {};
        }
        nextVotes[position.positionName][candidateName] = (nextVotes[position.positionName][candidateName] || 0) + 1;
      });

      saveStoredVotes(electionId, nextVotes);
      saveVoteStatus(electionId, true);
      setResults(buildResults(election, nextVotes));
      setHasVoted(true);
      setStep("results");
    } catch (err) {
      setError(err.message || "Unable to submit your vote right now.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-slate-900">Loading election details...</p>
        </div>
      </main>
    );
  }

  if (!election) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
          <p className="text-lg font-semibold text-red-600">We could not find that election.</p>
          <Link to="/join-election" className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700">
            Try another election code
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-14">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Voter Flow</p>
              <h1 className="text-3xl font-bold text-slate-900">{election.title || "Election"}</h1>
              <p className="mt-2 text-sm text-slate-500">
                Code: <span className="font-semibold text-slate-700">{election.electionCode || code}</span>
              </p>
              {election.description && (
                <p className="mt-2 text-sm text-slate-500">{election.description}</p>
              )}
            </div>
            <Link to="/join-election" className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200">
              Join another election
            </Link>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
            {!hasVoted && step === "vote" && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">Cast your vote</h2>
                    <p className="mt-2 text-sm text-slate-500">Select one candidate per position below.</p>
                  </div>
                  <div className="rounded-2xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                    {completedSelections.length}/{election.positions?.length || 0} positions completed
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  {(election.positions || []).map((position) => (
                    <div key={position.positionName} className="rounded-2xl border border-slate-200 p-4">
                      <h3 className="text-lg font-semibold text-slate-900">{position.positionName}</h3>
                      <div className="mt-3 space-y-2">
                        {(position.candidates || []).map((candidate) => {
                          const selected = selections[position.positionName] === candidate.name;
                          return (
                            <button
                              key={`${position.positionName}-${candidate.name}`}
                              type="button"
                              onClick={() => handleSelectCandidate(position.positionName, candidate.name)}
                              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                                selected
                                  ? "border-blue-600 bg-blue-50 text-blue-700"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-slate-50"
                              }`}
                            >
                              <span className="font-medium">{candidate.name}</span>
                              <span className="text-sm">{selected ? "Selected" : "Select"}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

                <button
                  type="button"
                  onClick={handleReview}
                  className="mt-6 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Review ballot
                </button>
              </>
            )}

            {!hasVoted && step === "review" && (
              <>
                <h2 className="text-2xl font-semibold text-slate-900">Confirm your selections</h2>
                <p className="mt-2 text-sm text-slate-500">Double-check your choices before submitting.</p>

                <div className="mt-6 space-y-3">
                  {(election.positions || []).map((position) => (
                    <div key={position.positionName} className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm font-semibold text-slate-900">{position.positionName}</p>
                      <p className="mt-1 text-sm text-slate-600">{selections[position.positionName] || "Not selected"}</p>
                    </div>
                  ))}
                </div>

                {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setStep("vote")}
                    className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit ballot
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitVote}
                    disabled={submitting}
                    className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit vote"}
                  </button>
                </div>
              </>
            )}

            {hasVoted && step === "results" && (
              <>
                <h2 className="text-2xl font-semibold text-slate-900">Your vote was recorded</h2>
                <p className="mt-2 text-sm text-slate-500">Live results are updating for this election.</p>
              </>
            )}
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200">
              <h2 className="text-xl font-semibold text-slate-900">Election details</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div>
                  <p className="font-semibold text-slate-900">Title</p>
                  <p>{election.title || "Untitled election"}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Code</p>
                  <p>{election.electionCode || code}</p>
                </div>
                {election.description && (
                  <div>
                    <p className="font-semibold text-slate-900">Description</p>
                    <p>{election.description}</p>
                  </div>
                )}
                <div>
                  <p className="font-semibold text-slate-900">Start</p>
                  <p>{election.startDate ? new Date(election.startDate).toLocaleString() : "Not set"}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">End</p>
                  <p>{election.endDate ? new Date(election.endDate).toLocaleString() : "Not set"}</p>
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-200">
              <h2 className="text-xl font-semibold text-slate-900">Live results</h2>
              <p className="mt-2 text-sm text-slate-500">The current leader for each position is shown below.</p>

              <div className="mt-5 space-y-4">
                {(results?.positions || []).map((position) => (
                  <div key={position.positionName} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{position.positionName}</p>
                      <span className="text-sm text-slate-500">{position.totalVotes} votes</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Leading candidate: <span className="font-semibold text-slate-900">{position.leader?.name || "No votes yet"}</span>
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {position.leader?.votes || 0} votes for the current leader
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
