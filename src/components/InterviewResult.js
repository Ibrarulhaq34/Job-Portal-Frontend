import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const InterviewResult = ({ keycloak }) => {
  const { interviewId } = useParams();
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    axios
      .get(`http://localhost:8088/api/interviews/${interviewId}/questions`, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      })
      .then((res) => {
        setQuestions(res.data);
      })
      .catch((err) => {
        console.error("Error fetching interview results", err);
      });
  }, [interviewId, keycloak.token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Interview Results for Interview ID: {interviewId}</h2>
      {questions.length === 0 ? (
        <p>No questions found for this interview.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Question</th>
              <th>Candidate Answer</th>
              <th>Rating</th>
              <th>Skill Type</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q) => (
              <tr key={q.id}>
                <td>{q.question}</td>
                <td>{q.candidateAnswer}</td>
                <td>{q.interviewerRating}</td>
                <td>{q.skillType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InterviewResult;
