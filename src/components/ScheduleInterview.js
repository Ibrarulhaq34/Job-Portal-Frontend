import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ScheduleInterviewForm({ keycloak }) {
  const [developers, setDevelopers] = useState([]);
  const [interviewerId, setInterviewerId] = useState("");
  const [jobApplicationId, setJobApplicationId] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:8088/api/interviews/interviewers", {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        setDevelopers(res.data);
      })
      .catch((err) => {
        console.error("Error fetching interviewers", err);
      });
  }, [keycloak.token]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const interview = {
      interviewerId: parseInt(interviewerId),
      jobApplicationId: parseInt(jobApplicationId),
      scheduledTime,
      feedback,
      status: "scheduled",
    };

    axios
      .post("http://localhost:8088/api/interviews", interview, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then(() => {
        setMessage("Interview scheduled.");
        setInterviewerId("");
        setJobApplicationId("");
        setScheduledTime("");
        setFeedback("");
      })
      .catch((err) => {
        console.error("Scheduling failed", err);
        setMessage("Failed to schedule.");
      });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Schedule Interview</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Job Application ID:</label><br />
          <input
            type="number"
            value={jobApplicationId}
            onChange={(e) => setJobApplicationId(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Select Developer:</label><br />
          <select
            value={interviewerId}
            onChange={(e) => setInterviewerId(e.target.value)}
            required
          >
            <option value="">-- Select Developer --</option>
            {developers.map((dev) => (
              <option key={dev.id} value={dev.id}>
                {dev.name} ({dev.email})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Scheduled Time:</label><br />
          <input
            type="datetime-local"
            value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Feedback:</label><br />
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
        </div>
        <br />
        <button type="submit">Schedule Interview</button>
      </form>
    </div>
  );
}
