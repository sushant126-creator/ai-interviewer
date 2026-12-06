import { useState } from "react";
import { Link } from "react-router-dom";
import { getInterviews } from "../lib/storage";
import "./PastInterviews.css";

const PastInterviews = () => {
  const [savedInterviews] = useState(getInterviews);
  const interviews = Array.isArray(savedInterviews)
    ? savedInterviews.filter(
        (interview) => interview && typeof interview === "object" && !Array.isArray(interview)
      )
    : [];
  const [expandedId, setExpandedId] = useState(null);

  if (interviews.length === 0) {
    return (
      <main className="pi-page">
        <header className="pi-header">
          <h1>Past interviews</h1>
          <p className="pi-summary">Your completed practice sessions will appear here.</p>
        </header>
        <div className="pi-empty">
          <h2>No interviews yet</h2>
          <p>Start a practice interview to see your results and feedback here.</p>
          <Link className="pi-btn" to="/">Start an interview</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pi-page">
      <header className="pi-header">
        <h1>Past interviews</h1>
        <p className="pi-summary">{interviews.length} completed practice sessions</p>
      </header>

      <ul className="pi-list">
        {interviews.map((interview, index) => {
          const id = interview.id || `${interview.date || "interview"}-${index}`;
          const results = Array.isArray(interview.results)
            ? interview.results.filter(
                (result) => result && typeof result === "object" && !Array.isArray(result)
              )
            : [];
          const average = Number.isFinite(interview.average)
            ? interview.average
            : results.length
              ? results.reduce((sum, result) => sum + (Number(result.score) || 0), 0) /
                results.length
              : 0;
          const scoreLevel = average >= 8 ? "high" : average >= 5 ? "mid" : "low";
          const date = new Date(interview.date);
          const dateLabel = Number.isNaN(date.getTime())
            ? "Date unavailable"
            : date.toLocaleString();
          const isExpanded = expandedId === id;

          return (
            <li className="pi-card" key={id}>
              <div className="pi-row">
                <div className="pi-main">
                  <h3>{interview.setup?.companyType || "Practice interview"}</h3>
                  <p className="pi-meta">
                    {dateLabel} · {interview.setup?.experience || "Experience not recorded"}
                  </p>
                  <p className="pi-meta">
                    Skills: {interview.setup?.skills || "Not recorded"} · {results.length} answers
                  </p>
                </div>
                <span className={`pi-score ${scoreLevel}`}>{average.toFixed(1)}/10</span>
                {results.length > 0 && (
                  <button
                    className="pi-toggle"
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : id)}
                  >
                    {isExpanded ? "Hide feedback" : "View feedback"}
                  </button>
                )}
              </div>

              {isExpanded && (
                <div className="pi-feedback">
                  {results.map((result, resultIndex) => (
                    <section key={`${result.question}-${resultIndex}`}>
                      <p><strong>{result.question}</strong> · {result.score}/10</p>
                      {result.answer && <p>Your answer: {result.answer}</p>}
                      {result.feedback && <p>{result.feedback}</p>}
                      {result.improvement && <p><strong>Tip:</strong> {result.improvement}</p>}
                    </section>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
};

export default PastInterviews;
