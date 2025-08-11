// HrDashboard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function HrDashboard({ keycloak }) {
  const navigate = useNavigate();

  return (
    <div>
      <h2>Welcome HR! User: {keycloak.tokenParsed?.name}</h2>
      <button onClick={() => navigate("/add-job")}>Add Job</button>
      <button onClick={() => navigate("/manage-questions")} style={{ marginLeft: "10px" }}>
        Add Question to Job
      </button>
      <button onClick={() => navigate("/schedule-interview")}>
        Schedule Interview
      </button>
 <button onClick={() => navigate("/interviewed-candidates")}>
        View Interviewed Candidates
      </button>
    </div>
  );
}
