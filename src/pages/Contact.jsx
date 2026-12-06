import { useState } from "react";
import "./pages.css";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
    setStatus(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error?.message || "Your message could not be submitted.");
      }

      setStatus({
        type: "success",
        message: result?.message || "Your message was sent and stored.",
      });
      setForm({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Your message could not be submitted.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pg contact">
      <div>
        <h1>Contact us</h1>
        <p className="lead">
          Have a question, found a bug, or have an idea? Send us a message and
          it will be stored and emailed to the support inbox.
        </p>
        <ul className="plain">
          <li>Messages are stored in the project database.</li>
          <li>Email delivery requires the server&apos;s SMTP settings.</li>
        </ul>
      </div>

      <form className="form" onSubmit={submit}>
        <label>
          Name
          <input name="name" autoComplete="name" value={form.name} onChange={update} required />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update}
            required
          />
        </label>
        <label>
          Message
          <textarea name="message" rows="5" value={form.message} onChange={update} required />
        </label>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Sending..." : "Send message"}
        </button>
        {status && (
          <p
            className={status.type === "error" ? "contact-error" : "ok"}
            role={status.type === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {status.message}
          </p>
        )}
      </form>
    </main>
  );
}