import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';
import Mainform from '../components/Mainform';

const Home = () => {
  let userObj = null;
  let profileError = false;

  try {
    const savedUser = localStorage.getItem("user");
    const parsedUser = savedUser ? JSON.parse(savedUser) : null;
    if (parsedUser && typeof parsedUser === "object" && !Array.isArray(parsedUser)) {
      userObj = parsedUser;
    }
  } catch {
    profileError = true;
  }

  if (!userObj) {
    return (
      <div className='home-container'>
        <section className="profile-prompt" aria-labelledby="profile-prompt-title">
          <h1 id="profile-prompt-title">
            {profileError ? "Your saved profile could not be read" : "Welcome to InterviewPro"}
          </h1>
          <p>
            {profileError
              ? "Please log in again to reload your profile and continue."
              : "Log in or create an account to see your profile and start interview practice."}
          </p>
          <div className="profile-prompt-actions">
            <Link className="profile-prompt-link" to="/login">Log in</Link>
            <Link className="profile-prompt-link secondary" to="/registration">Create account</Link>
          </div>
        </section>
      </div>
    );
  }

  const basicDetails = userObj.basicDetails || {
    name: userObj.name,
    email: userObj.email,
    mobile: userObj.phone,
    dob: userObj.dob,
    gender: userObj.gender,
  };
  const educationDetails = userObj.educationDetails || {
    skills: userObj.skills,
    qualification: userObj.qualification,
    passingYear: userObj.passingYear,
  };
  const collegeDetails = userObj.collegeDetails || {
    collegeName: userObj.college,
    university: userObj.university,
  };
  const displayName =
    typeof basicDetails.name === "string" && basicDetails.name.trim()
      ? basicDetails.name.trim()
      : "there";

  return (
    <div className='home-container'>
      {/* Welcome Header */}
      <div className='welcome-header'>
        <div>
          <h1>Welcome, {displayName}</h1>
          <p>Here is your profile for the interview</p>
        </div>

        <div className='profile-avatar' aria-hidden="true">
          {displayName === "there" ? "?" : displayName.charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Card Details */}
      <div className='profile-cards'>

        {/* Basic Details */}
        <div className='profile-card'>
          <div className='card-header'>
            <h2>Basic Details</h2>
          </div>

          <div className='card-content'>
            <div className='detail-item'>
              <span>Name:</span>
              <strong>{basicDetails?.name || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Email:</span>
              <strong>{basicDetails?.email || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Mobile:</span>
              <strong>{basicDetails?.mobile || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Date of Birth:</span>
              <strong>{basicDetails?.dob || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Gender:</span>
              <strong>{basicDetails?.gender || "N/A"}</strong>
            </div>
          </div>
        </div>

        {/* Educational Details */}
        <div className='profile-card'>
          <div className='card-header'>
            <h2>Educational Details</h2>
          </div>

          <div className='card-content'>
            <div className='detail-item'>
              <span>Skills:</span>
              <strong>{educationDetails?.skills || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Qualification:</span>
              <strong>{educationDetails?.qualification || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>Passing Year:</span>
              <strong>{educationDetails?.passingYear || "N/A"}</strong>
            </div>
          </div>
        </div>

        {/* College Details */}
        <div className='profile-card'>
          <div className='card-header'>
            <h2>College Details</h2>
          </div>

          <div className='card-content'>
            <div className='detail-item'>
              <span>College Name:</span>
              <strong>{collegeDetails?.collegeName || "N/A"}</strong>
            </div>

            <div className='detail-item'>
              <span>University:</span>
              <strong>{collegeDetails?.university || "N/A"}</strong>
            </div>
          </div>
        </div>

      </div>
      <Mainform obj={userObj} />
    </div>
  )
}

export default Home;


