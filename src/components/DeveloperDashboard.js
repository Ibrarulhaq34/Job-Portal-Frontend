import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const DeveloperDashboard = ({ keycloak }) => {
  const [developer, setDeveloper] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [feedbackInputs, setFeedbackInputs] = useState({});
  const [showFeedbackForm, setShowFeedbackForm] = useState({});
  const [error, setError] = useState(null);
  const [showInterviews, setShowInterviews] = useState(false);

  const navigate = useNavigate();

  // Fetch developer data
  useEffect(() => {
    axios
      .get("http://localhost:8090/api/users/me", {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => setDeveloper(res.data))
      .catch((err) => {
        console.error("Failed to fetch developer:", err);
        setError("Could not load developer data.");
      });
  }, [keycloak.token]);

  const fetchAssignedInterviews = async () => {
    if (!developer) return;

    try {
      const interviewRes = await axios.get(
        `http://localhost:8088/api/interviews/interviewer/${developer.id}`,
        {
          headers: { Authorization: `Bearer ${keycloak.token}` },
        }
      );

      const fetchedInterviews = interviewRes.data;
      setInterviews(fetchedInterviews);

      const jobAppIds = fetchedInterviews.map((i) => i.jobApplicationId);
      const appRequests = jobAppIds.map((id) =>
        axios.get(`http://localhost:8097/api/job-applications/${id}`, {
          headers: { Authorization: `Bearer ${keycloak.token}` },
        })
      );
      const appResponses = await Promise.all(appRequests);
      const fetchedApplications = appResponses.map((res) => res.data);
      setApplications(fetchedApplications);

      setShowInterviews(true);
    } catch (err) {
      console.error("Error fetching assigned interviews or applications:", err);
      setError("Could not load assigned interviews.");
    }
  };

  const handleInputChange = (interviewId, index, field, value) => {
    setFeedbackInputs((prev) => {
      const updated = [...(prev[interviewId] || [])];
      updated[index] = { ...(updated[index] || {}), [field]: value };
      return { ...prev, [interviewId]: updated };
    });
  };

  const addFeedbackRow = (interviewId) => {
    setFeedbackInputs((prev) => ({
      ...prev,
      [interviewId]: [...(prev[interviewId] || []), {}],
    }));
  };

  const submitFeedback = async (interviewId) => {
    const questions = feedbackInputs[interviewId] || [];

    if (questions.length === 0) {
      alert("Please add at least one feedback entry.");
      return;
    }

    try {
      await Promise.all(
        questions.map((q) =>
          axios.post(
            `http://localhost:8088/api/interviews/${interviewId}/questions`,
            q,
            {
              headers: { Authorization: `Bearer ${keycloak.token}` },
            }
          )
        )
      );
      alert("Feedback submitted successfully.");
      setFeedbackInputs((prev) => ({ ...prev, [interviewId]: [] }));
      setShowFeedbackForm((prev) => ({ ...prev, [interviewId]: false }));
    } catch (err) {
      console.error("Error submitting feedback:", err);
      alert("Error submitting feedback.");
    }
  };

  const downloadResume = async (appId) => {
    try {
      const res = await axios.get(
        `http://localhost:8097/api/job-applications/${appId}/resume`,
        {
          headers: { Authorization: `Bearer ${keycloak.token}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `resume_${appId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert("Failed to download resume");
      console.error(error);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Developer Dashboard</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {developer && (
        <div>
          <p><strong>ID:</strong> {developer.id}</p>
          <p><strong>Name:</strong> {developer.name}</p>
          <p><strong>Email:</strong> {developer.email}</p>
        </div>
      )}

      <button onClick={fetchAssignedInterviews} style={{ marginTop: "20px" }}>
        View Assigned Interviews
      </button>

      {showInterviews && (
        <div style={{ marginTop: "30px" }}>
          <h3>Assigned Interviews</h3>
          {interviews.length === 0 ? (
            <p>No interviews assigned.</p>
          ) : (
            interviews.map((interview) => {
              const app = applications.find(
                (a) => a.id === interview.jobApplicationId
              );
              return (
                <div
                  key={interview.id}
                  style={{
                    border: "1px solid #ccc",
                    padding: "15px",
                    marginBottom: "15px",
                  }}
                >
                  <p><strong>Interview ID:</strong> {interview.id}</p>
                  <p><strong>Job Application ID:</strong> {interview.jobApplicationId}</p>
                  <p><strong>Scheduled Time:</strong> {new Date(interview.scheduledTime).toLocaleString()}</p>
                  <p><strong>Status:</strong> {interview.status}</p>
                  <p><strong>Feedback:</strong> {interview.feedback || "No feedback yet"}</p>

                  {app && (
                    <>
                      <hr />
                      <p><strong>Candidate ID:</strong> {app.candidateId}</p>
                      <p><strong>Status:</strong> {app.status}</p>
                      <p><strong>Applied At:</strong> {new Date(app.createdAt).toLocaleString()}</p>
                      <button onClick={() => downloadResume(app.id)}>
                        Download Resume
                      </button>
                    </>
                  )}

                  <button
                    onClick={() =>
                      setShowFeedbackForm((prev) => ({
                        ...prev,
                        [interview.id]: !prev[interview.id],
                      }))
                    }
                    style={{ marginTop: "10px" }}
                  >
                    {showFeedbackForm[interview.id]
                      ? "Hide Feedback Form"
                      : "Interview Feedback"}
                  </button>

                  {showFeedbackForm[interview.id] && (
                    <div style={{ marginTop: "10px" }}>
                      {(feedbackInputs[interview.id] || []).map((entry, idx) => (
                        <div key={idx} style={{ marginBottom: "10px" }}>
                          <input
                            type="text"
                            placeholder="Question"
                            value={entry.question || ""}
                            onChange={(e) =>
                              handleInputChange(
                                interview.id,
                                idx,
                                "question",
                                e.target.value
                              )
                            }
                            style={{ marginRight: "10px" }}
                          />
                          <input
                            type="text"
                            placeholder="Candidate Answer"
                            value={entry.candidateAnswer || ""}
                            onChange={(e) =>
                              handleInputChange(
                                interview.id,
                                idx,
                                "candidateAnswer",
                                e.target.value
                              )
                            }
                            style={{ marginRight: "10px" }}
                          />
                          <input
                            type="number"
                            placeholder="Rating"
                            min="1"
                            max="5"
                            value={entry.interviewerRating || ""}
                            onChange={(e) =>
                              handleInputChange(
                                interview.id,
                                idx,
                                "interviewerRating",
                                e.target.value
                              )
                            }
                            style={{ marginRight: "10px" }}
                          />
                          <input
                            type="text"
                            placeholder="Skill Type"
                            value={entry.skillType || ""}
                            onChange={(e) =>
                              handleInputChange(
                                interview.id,
                                idx,
                                "skillType",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      ))}
                      <button onClick={() => addFeedbackRow(interview.id)}>
                        + Add Feedback
                      </button>
                      <button
                        onClick={() => submitFeedback(interview.id)}
                        style={{ marginLeft: "10px" }}
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default DeveloperDashboard;
