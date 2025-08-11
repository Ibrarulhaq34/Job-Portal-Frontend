// AddQuestionForm.jsx
import React, { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function AddQuestionForm({ keycloak }) {
  const { jobId } = useParams();
  const [questionText, setQuestionText] = useState("");
  const [skillType, setSkillType] = useState("");
  const [isMandatory, setIsMandatory] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const question = {
      questionText,
      skillType,
      mandatory: isMandatory,
    };

    try {
      await axios.post(
        `http://localhost:8097/api/jobs/${jobId}/questions`,
        question,
        {
          headers: {
            Authorization: `Bearer ${keycloak.token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setMessage("✅ Question added!");
      setQuestionText("");
      setSkillType("");
      setIsMandatory(false);
    } catch (err) {
      console.error("Error adding question", err);
      setMessage("❌ Failed to add question.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Add Question to Job ID: {jobId}</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Question Text:</label><br />
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            required
            rows={3}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label>Skill Type:</label><br />
          <input
            type="text"
            value={skillType}
            onChange={(e) => setSkillType(e.target.value)}
            required
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={isMandatory}
              onChange={(e) => setIsMandatory(e.target.checked)}
            />
            &nbsp;Is Mandatory
          </label>
        </div>
        <button type="submit" style={{ marginTop: "10px" }}>Submit</button>
      </form>
    </div>
  );
}
