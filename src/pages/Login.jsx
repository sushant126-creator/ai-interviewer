import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/Registration.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(
      (registeredUser) =>
        registeredUser.email === email &&
        registeredUser.password === password
    );

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
      alert("Login Successfull");
      navigate("/");
    } else {
      alert("Invalid Credentials");
    }
  };

  return (
    <div className="reg-page">
      {/* Left panel */}
      <aside className="reg-left">
        <div className="reg-left-text">
          <h1>
            Welcome Back to
            <br />
            Personal Interviewer
          </h1>
          <p>Log in and continue your interview practice</p>
        </div>
      </aside>

      {/* Right panel */}
      <main className="reg-right reg-right-center">
        <form className="reg-form" onSubmit={handleLogin}>
          <h2 className="reg-title">Student Login</h2>
          <p className="reg-subtitle">Please fill your credentials</p>

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="reg-button">
            Login Now
          </button>

          <p className="reg-switch">
            Don't have an account? <Link to="/registration">Register</Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default Login;