// ManageQuestions.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ManageQuestions({ keycloak }) {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8097/api/jobs", {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => setJobs(res.data))
      .catch((err) => console.error("Failed to fetch jobs", err));
  }, [keycloak.token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Select a Job</h2>
      <ul>
        {jobs.map((job) => (
          <li key={job.id} style={{ marginBottom: "10px" }}>
            <strong>{job.title}</strong>
            <button
              style={{ marginLeft: "10px" }}
              onClick={() => navigate(`/add-question/${job.id}`)}
            >
              Add Question
            </button>
            <button
              style={{ marginLeft: "10px" }}
              onClick={() => navigate(`/job-applications/${job.id}`)}
            >
              View Applications
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
