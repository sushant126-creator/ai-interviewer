import React, { useState } from "react";
import { generateQuestions } from "../lib/ai";
import { useAsync } from "../hooks/useAsync";
import ErrorBox from "./ErrorBox";
import InterviewSession from "./InterviewSession";
import "../styles/form.css";

const QUICK_SKILLS = [
  "React",
  "JavaScript",
  "Java",
  "Python",
  "SQL",
  "Node.js",
  "HTML/CSS",
  "DSA",
];

const COMPANIES = [
  { value: "Startup", emoji: "🚀", desc: "Fast-paced, broad skills" },
  { value: "Product-based company", emoji: "🏢", desc: "DSA and system design" },
  { value: "Service-based company", emoji: "🤝", desc: "Fundamentals and projects" },
  { value: "MNC", emoji: "🌍", desc: "Mixed technical and HR" },
];

const LEVELS = ["Fresher", "1-2 years", "3-5 years", "5+ years"];
const COUNTS = [3, 5, 8, 10];

const Mainform = ({ obj }) => {
  // Profile skills can be a string or an array, so handle both safely
  const rawSkills = obj?.educationDetails?.skills || obj?.skills || "";
  const profileSkills = Array.isArray(rawSkills)
    ? rawSkills.join(", ")
    : String(rawSkills);

  const [skills, setSkills] = useState(profileSkills);
  const [companyType, setCompanyType] = useState("");
  const [experience, setExperience] = useState("");
  const [count, setCount] = useState(5);
  const [validationError, setValidationError] = useState("");
  const [interview, setInterview] = useState(null);
  const { loading, error, run } = useAsync(generateQuestions);

  const skillList = skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  const isSelected = (skill) =>
    skillList.some((item) => item.toLowerCase() === skill.toLowerCase());

  function toggleSkill(skill) {
    setValidationError("");
    const next = isSelected(skill)
      ? skillList.filter((item) => item.toLowerCase() !== skill.toLowerCase())
      : [...skillList, skill];
    setSkills(next.join(", "));
  }

  async function startInterview() {
    setValidationError("");

    const selectedSkills = [...new Set(skillList)].join(", ");

    if (!selectedSkills || !companyType || !experience) {
      setValidationError(
        "Choose at least one skill, a company type, and an experience level."
      );
      return;
    }

    const setup = { skills: selectedSkills, companyType, experience, count };
    const questions = await run(setup);
    if (questions) {
      setInterview({ setup, questions });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    startInterview();
  }

  if (interview) {
    return (
      <InterviewSession
        questions={interview.questions}
        setup={interview.setup}
        onExit={() => setInterview(null)}
      />
    );
  }

  return (
    <section className="extra-form" aria-labelledby="extra-title">
      <header className="extra-head">
        <div className="extra-icon" aria-hidden="true">✦</div>
        <div>
          <h2 id="extra-title">Set up your interview</h2>
          <p>Choose your focus and we will prepare tailored questions.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="field-block">
          <label className="field-label" htmlFor="skills">
            Technical skills <small>Choose quick skills or enter your own</small>
          </label>
          <input
            id="skills"
            className="text-input"
            value={skills}
            onChange={(event) => {
              setValidationError("");
              setSkills(event.target.value);
            }}
            placeholder="e.g. React, Node.js, SQL"
          />
          <div className="chips" role="group" aria-label="Quick skill choices">
            {QUICK_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                className={`chip${isSelected(skill) ? " on" : ""}`}
                aria-pressed={isSelected(skill)}
                onClick={() => toggleSkill(skill)}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">Company type</span>
          <div className="option-grid" role="group" aria-label="Company type">
            {COMPANIES.map((company) => (
              <button
                key={company.value}
                type="button"
                className={`option-card${companyType === company.value ? " on" : ""}`}
                aria-pressed={companyType === company.value}
                onClick={() => {
                  setValidationError("");
                  setCompanyType(company.value);
                }}
              >
                <span className="emoji" aria-hidden="true">{company.emoji}</span>
                <strong>{company.value}</strong>
                <span className="desc">{company.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">Experience level</span>
          <div className="segmented" role="group" aria-label="Experience level">
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={`seg${experience === level ? " on" : ""}`}
                aria-pressed={experience === level}
                onClick={() => {
                  setValidationError("");
                  setExperience(level);
                }}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">Number of questions</span>
          <div className="segmented" role="group" aria-label="Number of questions">
            {COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                className={`seg${count === n ? " on" : ""}`}
                aria-pressed={count === n}
                onClick={() => setCount(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {validationError && (
          <p className="form-error" role="alert">{validationError}</p>
        )}
        <ErrorBox error={error} onRetry={startInterview} />

        <button className="start-btn" type="submit" disabled={loading}>
          {loading && <span className="spinner" aria-hidden="true" />}
          {loading ? "Preparing your questions…" : "Start Interview"}
        </button>
      </form>
    </section>
  );
};

export default Mainform;