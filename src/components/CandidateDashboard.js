import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CandidateDashboard = ({ keycloak }) => {
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState(null);
  const [interviewDetails, setInterviewDetails] = useState([]);
  const navigate = useNavigate();

  // Fetch candidate info on load
  useEffect(() => {
    axios
      .get("http://localhost:8085/api/candidates/me", {
        headers: { Authorization: `Bearer ${keycloak.token}` },
      })
      .then((res) => {
        setCandidate(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch candidate:", err);
        setError("Could not load candidate data.");
      });
  }, [keycloak.token]);

  // Fetch interviews after candidate is loaded
  useEffect(() => {
    if (!candidate) return;

    // Step 1: Get job applications
    axios
      .get("http://localhost:8097/api/job-applications/all", {
        headers: { Authorization: `Bearer ${keycloak.token}` },
      })
      .then((res) => {
        const myApplications = res.data.filter(
          (app) => app.candidateId === candidate.id
        );

        // Step 2: Get interviews
        axios
          .get("http://localhost:8088/api/interviews", {
            headers: { Authorization: `Bearer ${keycloak.token}` },
          })
          .then((intRes) => {
            const allInterviews = intRes.data;
            const myInterviews = [];

            myApplications.forEach((app) => {
              const interview = allInterviews.find(
                (i) => i.jobApplicationId === app.id
              );
              if (interview) {
                myInterviews.push({
                  jobId: app.jobId,
                  status: app.status,
                  interview,
                });
              }
            });

            setInterviewDetails(myInterviews);
          })
          .catch((err) => {
            console.error("Failed to fetch interviews:", err);
          });
      })
      .catch((err) => {
        console.error("Failed to fetch applications:", err);
      });
  }, [candidate, keycloak.token]);

  const goToJobs = () => {
    navigate("/jobs");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Candidate Dashboard</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {candidate && (
        <div>
          <p><strong>Candidate ID:</strong> {candidate.id}</p>
          <p><strong>Name:</strong> {candidate.name}</p>
          <p><strong>Email:</strong> {candidate.email}</p>
        </div>
      )}

      <button onClick={goToJobs} style={{ marginTop: "20px" }}>
        View Jobs
      </button>

      {interviewDetails.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h3>Interview Notifications</h3>
          {interviewDetails.map((entry, idx) => (
            <div
              key={idx}
              style={{
                border: "1px solid #ccc",
                padding: "10px",
                marginTop: "10px",
              }}
            >
              <p><strong>Job ID:</strong> {entry.jobId}</p>
              <p><strong>Application Status:</strong> {entry.status}</p>
              <p><strong>Interview Time:</strong> {new Date(entry.interview.scheduledTime).toLocaleString()}</p>
              <p><strong>Interview Status:</strong> {entry.interview.status}</p>
              <p><strong>Feedback:</strong> {entry.interview.feedback || "No feedback yet."}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;
