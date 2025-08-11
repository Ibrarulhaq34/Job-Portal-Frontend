// App.jsx
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import HrDashboard from "./components/HrDashboard";
import AddJobForm from "./components/AddJobForm";
import DeveloperDashboard from "./components/DeveloperDashboard";
import CandidateDashboard from "./components/CandidateDashboard";
import Loading from "./components/Loading";
import ManageQuestions from "./components/ManageQuestions";
import AddQuestionForm from "./components/AddQuestionForm";

import JobApplicationsByJob from "./components/JobApplicationsByJob";
import SkillRatings from "./components/SkillRatings";
import ScheduleInterview from "./components/ScheduleInterview";
import InterviewedCandidatesList from "./components/InterviewedCandidatesList";
import InterviewResult from "./components/InterviewResult";
import JobListPage from "./components/JobListPage";

const businessRoles = ["hr", "developer", "candidate"];

function parseRoles(token) {
  if (!token) return [];
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded.realm_access?.roles || [];
  } catch {
    return [];
  }
}

function App({ keycloak }) {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const roles = parseRoles(keycloak.token);
    const found = businessRoles.find(r => roles.includes(r));
    setRole(found || null);
    setLoading(false);
  }, [keycloak]);

  if (loading) return <Loading />;

  return (
    <Router>
      <Routes>
        {role === "hr" && (
          <>
            <Route path="/" element={<HrDashboard keycloak={keycloak} />} />
            <Route path="/add-job" element={<AddJobForm keycloak={keycloak} />} />
            <Route path="/manage-questions" element={<ManageQuestions keycloak={keycloak} />} />
            <Route path="/add-question/:jobId" element={<AddQuestionForm keycloak={keycloak} />} />

            <Route path="/job-applications/:jobId" element={<JobApplicationsByJob keycloak={keycloak} />} />
            <Route path="/application/:appId/ratings" element={<SkillRatings keycloak={keycloak} />} />
            <Route
              path="/schedule-interview"
              element={<ScheduleInterview keycloak={keycloak} />}
            />
            <Route path="/interviewed-candidates" element={<InterviewedCandidatesList keycloak={keycloak}/>} />

             <Route path="/interview-result/:interviewId" element={<InterviewResult keycloak={keycloak} />} />

            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
        {role === "developer" && (
          <>
            <Route path="/" element={<DeveloperDashboard keycloak={keycloak} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
        {role === "candidate" && (
          <>
            <Route path="/" element={<CandidateDashboard keycloak={keycloak} />} />
            <Route path="/jobs" element={<JobListPage keycloak={keycloak} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
        {!role && (
          <Route
            path="*"
            element={
              <div style={{ padding: 40 }}>
                <h2>No dashboard found for your role.</h2>
                <p>
                  You are authenticated, but your account does not have an HR, Developer, or Candidate role.
                  <br />
                  Please contact the admin to assign you a business role.
                </p>
              </div>
            }
          />
        )}
      </Routes>
    </Router>
  );
}

export default App;
