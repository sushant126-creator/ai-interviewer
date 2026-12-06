import { useState } from "react";
import { useAsync } from "../hooks/useAsync";
import { evaluateAnswer } from "../lib/ai";
import { saveInterview } from "../lib/storage";
import ErrorBox from "./ErrorBox";
import "../styles/interview.css";

export default function InterviewSession({ questions, setup, onExit }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState([]); // one item per answered question
  const [feedback, setFeedback] = useState(null); // feedback for the current question
  const [finished, setFinished] = useState(false);
  const { loading, error, run } = useAsync(evaluateAnswer);

  const question = questions[index];
  const isLast = index === questions.length - 1;

  async function submit() {
    if (!answer.trim()) return;
    const result = await run({ question, answer });
    if (result) {
      setFeedback(result);
      setResults((r) => [...r, { question, answer, ...result }]);
    }
  }

  function next() {
    if (isLast) {
      finish(results);
    } else {
      setIndex((i) => i + 1);
      setAnswer("");
      setFeedback(null);
    }
  }

  function skip() {
    const skipped = { question, answer: "", score: 0, feedback: "Skipped.", improvement: "" };
    const all = [...results, skipped];
    setResults(all);
    if (isLast) finish(all);
    else {
      setIndex((i) => i + 1);
      setAnswer("");
      setFeedback(null);
    }
  }

  function finish(all) {
    const average = all.reduce((sum, r) => sum + r.score, 0) / all.length;
    saveInterview({ setup, results: all, average: Math.round(average * 10) / 10 });
    setResults(all);
    setFinished(true);
  }

  if (finished) return <Results results={results} onExit={onExit} />;

  return (
    <section className="iv-card" aria-label="Interview">
      <div className="iv-progress" role="progressbar" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={index + 1}>
        <div className="iv-progress-bar" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <p className="iv-count">Question {index + 1} of {questions.length}</p>
      <h2 className="iv-question">{question}</h2>

      <textarea
        className="iv-answer"
        rows={6}
        maxLength={3000}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={loading || !!feedback}
        placeholder="Type your answer here…"
        aria-label="Your answer"
      />
      <p className="iv-hint">{answer.length}/3000</p>

      <ErrorBox error={error} onRetry={submit} />

      {!feedback ? (
        <div className="iv-actions">
          <button className="iv-primary" onClick={submit} disabled={loading || !answer.trim()}>
            {loading ? "Evaluating…" : "Submit answer"}
          </button>
          <button className="iv-ghost" onClick={skip} disabled={loading}>Skip</button>
        </div>
      ) : (
        <div className="iv-feedback" aria-live="polite">
          <p className="iv-score">Score: {feedback.score}/10</p>
          <p>{feedback.feedback}</p>
          {feedback.improvement && <p className="iv-tip"><strong>Tip:</strong> {feedback.improvement}</p>}
          <button className="iv-primary" onClick={next}>
            {isLast ? "See results" : "Next question"}
          </button>
        </div>
      )}
    </section>
  );
}

function Results({ results, onExit }) {
  const average = results.reduce((sum, r) => sum + r.score, 0) / results.length;
  const best = [...results].sort((a, b) => b.score - a.score)[0];
  const weakest = [...results].sort((a, b) => a.score - b.score)[0];

  return (
    <section className="iv-card" aria-label="Interview results">
      <h2 className="iv-question">Your results</h2>
      <p className="iv-big">{average.toFixed(1)}<span>/10</span></p>
      <p className="iv-hint">
        Strongest: “{best.question}”<br />
        Needs work: “{weakest.question}”
      </p>

      <ol className="iv-list">
        {results.map((r, i) => (
          <li key={i}>
            <p className="iv-q"><strong>{r.question}</strong> <span className="iv-pill">{r.score}/10</span></p>
            {r.answer && <p className="iv-a">{r.answer}</p>}
            <p>{r.feedback}</p>
            {r.improvement && <p className="iv-tip">Tip: {r.improvement}</p>}
          </li>
        ))}
      </ol>

      <div className="iv-actions">
        <button className="iv-primary" onClick={onExit}>New interview</button>
      </div>
    </section>
  );
}