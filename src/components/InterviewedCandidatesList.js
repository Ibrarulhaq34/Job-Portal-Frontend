import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const InterviewedCandidatesList = ({ keycloak }) => {
  const [candidates, setCandidates] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:8088/api/interviews", {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        const interviewList = res.data;
        setInterviews(interviewList);

        const uniqueCandidateMap = {};

        const fetchCandidates = interviewList.map((interview) =>
          axios
            .get(`http://localhost:8088/api/interviews/${interview.id}/candidate`, {
              headers: {
                Authorization: `Bearer ${keycloak.token}`,
              },
            })
            .then((response) => {
              const candidate = response.data;
              if (!uniqueCandidateMap[candidate.id]) {
                uniqueCandidateMap[candidate.id] = {
                  ...candidate,
                  jobApplicationId: interview.jobApplicationId, // Needed for mapping to interview
                };
              }
            })
            .catch((err) => {
              console.error("Error fetching candidate for interview", interview.id, err);
            })
        );

        Promise.all(fetchCandidates).then(() => {
          setCandidates(Object.values(uniqueCandidateMap));
        });
      })
      .catch((err) => {
        console.error("Error fetching interviews", err);
      });
  }, [keycloak.token]);

  const handleViewResult = (jobApplicationId) => {
    const matchingInterview = interviews.find(
      (interview) => interview.jobApplicationId === jobApplicationId
    );

    if (matchingInterview) {
      navigate(`/interview-result/${matchingInterview.id}`);
    } else {
      alert("No interview found for this candidate.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Interviewed Candidates</h2>
      {candidates.length === 0 ? (
        <p>No candidates interviewed yet.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Candidate ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>
                  <button onClick={() => handleViewResult(c.jobApplicationId)}>
                    Interview Result
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InterviewedCandidatesList;
