import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function JobApplicationsByJob({ keycloak }) {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [candidates, setCandidates] = useState({}); // appId → candidate data

  useEffect(() => {
    // Step 1: Fetch all applications for the job
    axios
      .get(`http://localhost:8097/api/job-applications?jobId=${jobId}`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        setApplications(res.data);

        // Step 2: Fetch candidate info for each application
        res.data.forEach((app) => {
          axios
            .get(`http://localhost:8097/api/jobs/${app.id}/candidate`, {
              headers: {
                Authorization: `Bearer ${keycloak.token}`,
              },
            })
            .then((resp) => {
              const candidate = resp.data;

              // Step 3: Match candidate ID before setting
              if (candidate && candidate.id === app.candidateId) {
                setCandidates((prev) => ({
                  ...prev,
                  [app.id]: candidate,
                }));
              }
            })
            .catch((err) => {
              console.error(`Error fetching candidate for app ${app.id}`, err);
            });
        });
      })
      .catch((err) => {
        console.error("Error fetching applications", err);
      });
  }, [jobId, keycloak.token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Applications for Job ID: {jobId}</h2>
      {applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <table
          border="1"
          cellPadding="8"
          style={{ borderCollapse: "collapse", width: "100%" }}
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Candidate</th>
              <th>Status</th>
              <th>Resume</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => {
              const candidate = candidates[app.id];

              return (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>
                    {candidate
                      ? `${candidate.name} (${candidate.email})`
                      : `ID: ${app.candidateId}`}
                  </td>
                  <td>{app.status}</td>
                  <td>
                    {app.resumeUrl ? (
                      <a
                        href={`http://localhost:8097/api/job-applications/${app.id}/resume`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Download
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>{new Date(app.createdAt).toLocaleString()}</td>
                  <td>
                    <button onClick={() => navigate(`/application/${app.id}/ratings`)}>
                      Skill Rating
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
