import React, { useState } from "react";
import axios from "axios";

export default function AddJobForm({ keycloak }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [postedBy, setPostedBy] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userId = parseInt(postedBy);

    if (isNaN(userId)) {
      setMessage("❌ Invalid 'postedBy' ID. Please enter a valid number.");
      return;
    }

    const job = {
      title,
      description,
      postedBy: userId,
    };

    console.log("Submitting job:", job);

    try {
      await axios.post("http://localhost:8097/api/jobs", job, {
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
          "Content-Type": "application/json",
        },
      });

      setMessage("✅ Job created successfully!");
      setTitle("");
      setDescription("");
      setPostedBy("");
    } catch (error) {
      console.error("❌ Error posting job:", error.response || error.message);
      setMessage("❌ Failed to create job.");
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Add New Job</h2>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label><strong>Title:</strong></label><br />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label><strong>Description:</strong></label><br />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={5}
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label><strong>Posted By (User ID):</strong></label><br />
          <input
            type="number"
            value={postedBy}
            onChange={(e) => setPostedBy(e.target.value)}
            required
            style={{ width: "100%", padding: "8px" }}
          />
        </div>

        <button type="submit" style={{ padding: "10px 20px" }}>
          Submit
        </button>
      </form>
    </div>
  );
}
