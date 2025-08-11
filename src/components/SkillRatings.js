// SkillRatings.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function SkillRatings({ keycloak }) {
  const { appId } = useParams();
  const [ratings, setRatings] = useState([]);

  useEffect(() => {
    axios
      .get(`http://localhost:8097/api/job-applications/${appId}/skill-ratings`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        setRatings(res.data);
      })
      .catch((err) => {
        console.error("Error fetching skill ratings", err);
      });
  }, [appId, keycloak.token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Skill Ratings for Application ID: {appId}</h2>
      {ratings.length === 0 ? (
        <p>No skill ratings found.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Skill</th>
              <th>Self Rating</th>
              <th>Interviewer Rating</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((rating) => (
              <tr key={rating.id}>
                <td>{rating.skillName}</td>
                <td>{rating.selfRating ?? "N/A"}</td>
                <td>{rating.interviewerRating ?? "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
