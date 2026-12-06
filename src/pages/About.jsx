import "./pages.css";

export default function About() {
  return (
    <main className="pg">
      <h1>About InterviewPro</h1>
      <p className="lead">
        InterviewPro helps students and job seekers get comfortable with
        interviews by practising with an AI interviewer whenever they like.
      </p>

      <h2>Why we built it</h2>
      <p>
        Mock interviews with a friend or mentor are hard to schedule, and
        feedback is often vague. InterviewPro gives you realistic questions on
        demand and specific, honest feedback on every answer.
      </p>

      <h2>What you can practise</h2>
      <ul className="plain">
        <li>Technical rounds for developers, analysts and engineers</li>
        <li>Behavioral questions using the STAR method</li>
        <li>HR and introduction rounds</li>
      </ul>

      <h2>Your data and privacy</h2>
      <p>
        Registration details and interview history are stored in this
        browser&apos;s local storage. Interview setup details and answers are
        sent to the configured AI provider to generate questions and feedback.
        Contact messages are stored on the server and emailed to the configured
        support inbox. Do not include sensitive personal information in your
        interview answers or contact messages.
      </p>
    </main>
  );
}