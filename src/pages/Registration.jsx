import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Registration.css";


const Registration = () => {
  const navigate = useNavigate();

  // Basic details
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState("user");

  // Educational details
  const [qualification, setQualification] = useState("");
  const [passingYear, setPassingYear] = useState("");
  const [skills, setSkills] = useState("");

  // College details
  const [college, setCollege] = useState("");
  const [university, setUniversity] = useState("");

  // Account
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function formSubmission(e) {
    e.preventDefault();

    if (!/^\d{10}$/.test(phone)) {
      setError("Phone number must be exactly 10 digits");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const alreadyExists = users.find((user) => user.email === email);
    if (alreadyExists) {
      setError("This email is already registered");
      return;
    }

    users.push({
      name,
      email,
      phone,
      dob,
      gender,
      address,
      role,
      qualification,
      passingYear,
      skills,
      college,
      university,
      password,
    });
    localStorage.setItem("users", JSON.stringify(users));

    setError("");
      alert("Registration Successful");
    navigate("/login");
  }

  return (
    <div className="reg-page">
      {/* Left panel */}
      <aside className="reg-left">
        <div className="reg-left-text">
          <h1>
            Welcome to
            <br />
            Personal Interviewer
          </h1>
          <p>Register yourself and take your first step towards your IT career</p>
        </div>
      </aside>

      {/* Right panel */}
      <main className="reg-right">
        <form className="reg-form" onSubmit={formSubmission}>
          <h2 className="reg-title">Student Registration</h2>
          <p className="reg-subtitle">Please fill your details</p>

          <h3 className="reg-section">1. Basic Details</h3>

          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="registration-role">Register as</label>
          <select
            id="registration-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <label htmlFor="phone">Mobile Number</label>
          <input
            id="phone"
            type="tel"
            placeholder="Enter your mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={10}
            required
          />

          <label htmlFor="dob">Date of birth</label>
          <input
            id="dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
          />

          <label htmlFor="gender">Gender</label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            required
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            placeholder="Enter your address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            required
          />

          <h3 className="reg-section">2. Educational Details</h3>

          <label htmlFor="qualification">Highest Qualification</label>
          <select
            id="qualification"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            required
          >
            <option value="">Select Qualification</option>
            <option value="diploma">Diploma</option>
            <option value="bsc">B.Sc</option>
            <option value="bca">BCA</option>
            <option value="btech">B.E / B.Tech</option>
            <option value="mca">MCA</option>
            <option value="mtech">M.E / M.Tech</option>
          </select>

          <label htmlFor="passingYear">Passing Year</label>
          <input
            id="passingYear"
            type="number"
            placeholder="Enter passing year"
            min="1990"
            max="2035"
            value={passingYear}
            onChange={(e) => setPassingYear(e.target.value)}
            required
          />

          <label htmlFor="skills">Technical Skills</label>
          <textarea
            id="skills"
            placeholder="Java, React, SQL...."
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            rows={3}
            required
          />

          <h3 className="reg-section">3. College Details</h3>

          <label htmlFor="college">College Name</label>
          <input
            id="college"
            type="text"
            placeholder="Enter college name"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            required
          />

          <label htmlFor="university">University</label>
          <input
            id="university"
            type="text"
            placeholder="Enter university name"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            required
          />

          <h3 className="reg-section">4. Account Details</h3>

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {error && <p className="reg-error">{error}</p>}

          <button type="submit" className="reg-button">
            Register Now
          </button>
        </form>
      </main>
    </div>
  );
};

export default Registration;