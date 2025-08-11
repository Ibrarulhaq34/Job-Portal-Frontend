import React, { useEffect, useState } from "react";
import axios from "axios";

const JobListPage = ({ keycloak }) => {
  const [jobs, setJobs] = useState([]);
  const [jobQuestions, setJobQuestions] = useState({});
  const [error, setError] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [applicationStatus, setApplicationStatus] = useState({});
  const [showStatusForJob, setShowStatusForJob] = useState({});
  const [skillRatings, setSkillRatings] = useState({});
  const [ratingMessage, setRatingMessage] = useState("");

  // Fetch logged-in candidate
  useEffect(() => {
    axios
      .get("http://localhost:8085/api/candidates/me", {
        headers: { Authorization: `Bearer ${keycloak.token}` },
      })
      .then((res) => setCandidate(res.data))
      .catch((err) => {
        console.error("Failed to fetch candidate:", err);
        setError("Could not load candidate data.");
      });
  }, [keycloak.token]);

  // Fetch jobs
  useEffect(() => {
    axios
      .get("http://localhost:8097/api/jobs", {
        headers: { Authorization: `Bearer ${keycloak.token}` },
      })
      .then((res) => setJobs(res.data))
      .catch((err) => {
        console.error("Failed to fetch jobs:", err);
        setError("Could not load jobs.");
      });
  }, [keycloak.token]);

  const fetchJobQuestions = (jobId) => {
    axios
      .get(`http://localhost:8097/api/jobs/${jobId}/questions`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        setJobQuestions((prev) => ({
          ...prev,
          [jobId]: res.data,
        }));
      })
      .catch((err) => {
        console.error("Failed to fetch questions:", err);
        alert("Error loading questions for job " + jobId);
      });
  };

  const handleResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  const handleApplyClick = (jobId) => {
    setSelectedJobId(jobId);
    setResumeFile(null);
    setUploadStatus("");
  };

  const submitApplication = () => {
    if (!resumeFile || !selectedJobId || !candidate) {
      setUploadStatus("Please select a resume file.");
      return;
    }

    const formData = new FormData();
    formData.append("jobId", selectedJobId);
    formData.append("candidateId", candidate.id);
    formData.append("file", resumeFile);

    axios
      .post("http://localhost:8097/api/job-applications/upload-resume", formData, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        setUploadStatus("Application submitted successfully!");
      })
      .catch((err) => {
        console.error("Application failed:", err);
        setUploadStatus("Failed to submit application.");
      });
  };

  const handleViewStatus = async (jobId) => {
    try {
      const response = await axios.get("http://localhost:8097/api/job-applications", {
        headers: { Authorization: `Bearer ${keycloak.token}` },
        params: { jobId },
      });

      const apps = response.data;
      const app = apps.find((a) => a.candidateId === candidate.id);
      if (app) {
        setApplicationStatus((prev) => ({ ...prev, [jobId]: app }));
        setShowStatusForJob((prev) => ({ ...prev, [jobId]: true }));
        fetchJobQuestions(jobId);
      } else {
        alert("You have not applied for this job.");
      }
    } catch (err) {
      console.error("Error fetching application:", err);
      alert("Failed to load application status.");
    }
  };

  const handleSkillRatingSubmit = async (e, jobId) => {
    e.preventDefault();

    const jobApp = applicationStatus[jobId];
    if (!jobApp) return alert("No application found for this job");

    const ratings = Object.entries(skillRatings);
    if (ratings.length === 0) {
      alert("Please enter ratings before submitting.");
      return;
    }

    try {
      await Promise.all(
        ratings.map(([skillName, rating]) =>
          axios.post(
            `http://localhost:8097/api/job-applications/${jobApp.id}/skill-ratings`,
            {
              skillName,
              selfRating: parseInt(rating),
            },
            {
              headers: { Authorization: `Bearer ${keycloak.token}` },
            }
          )
        )
      );
      setRatingMessage("Ratings submitted successfully!");
      setSkillRatings({});
    } catch (err) {
      console.error("Failed to submit ratings:", err);
      setRatingMessage("Error submitting ratings.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Job List</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {jobs.map((job) => (
        <div key={job.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "15px" }}>
          <p><strong>Title:</strong> {job.title}</p>
          <p><strong>Description:</strong> {job.description}</p>

          <button onClick={() => fetchJobQuestions(job.id)}>View Questions</button>
          <button onClick={() => handleApplyClick(job.id)} style={{ marginLeft: "10px" }}>Apply</button>
          <button onClick={() => handleViewStatus(job.id)} style={{ marginLeft: "10px" }}>View Status</button>

          {/* Job Questions */}
          {jobQuestions[job.id] && (
            <div style={{ marginTop: "10px" }}>
              <strong>Questions:</strong>
              <ul>
                {jobQuestions[job.id].map((q) => (
                  <li key={q.id}>
                    {q.questionText} <em>({q.skillType})</em> {q.mandatory ? "[Mandatory]" : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resume Upload */}
          {selectedJobId === job.id && (
            <div style={{ marginTop: "15px" }}>
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeChange} />
              <button onClick={submitApplication} style={{ marginLeft: "10px" }}>
                Submit Resume
              </button>
              {uploadStatus && (
                <p style={{ color: uploadStatus.includes("success") ? "green" : "red" }}>{uploadStatus}</p>
              )}
            </div>
          )}

          {/* View Status & Skill Rating */}
          {showStatusForJob[job.id] && (
            <div style={{ marginTop: "10px" }}>
              <strong>Status:</strong> {applicationStatus[job.id]?.status || "N/A"}

              <div style={{ marginTop: "10px" }}>
                <strong>Rate Your Skills:</strong>
                <form onSubmit={(e) => handleSkillRatingSubmit(e, job.id)} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {jobQuestions[job.id]?.map((q) => (
                    <div key={q.id}>
                      <label>
                        {q.skillType}:&nbsp;
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={skillRatings[q.skillType] || ""}
                          onChange={(e) =>
                            setSkillRatings((prev) => ({
                              ...prev,
                              [q.skillType]: e.target.value,
                            }))
                          }
                          required
                        />
                      </label>
                    </div>
                  ))}
                  <button type="submit">Submit Ratings</button>
                  {ratingMessage && <p style={{ color: "green" }}>{ratingMessage}</p>}
                </form>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default JobListPage;
