import React, { useEffect, useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_URL || "https://smart-lead-backend-fn7w.onrender.com";

function App() {
  const [names, setNames] = useState("");         
  const [leads, setLeads] = useState([]);         
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Build URL with filter
  const leadsUrl = () =>
    `${API_BASE}/api/leads${statusFilter === "All" ? "" : `?status=${statusFilter}`}`;
  
  // Load leads from backend
  async function fetchLeads() {
    try {
      setLoading(true);
      const res = await fetch(leadsUrl());
      const data = await res.json();
      setLeads(data);
    } catch (err) {
      setError("Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }

  // Auto polling every 3s
  useEffect(() => {
    fetchLeads();
    const id = setInterval(fetchLeads, 3000);
    return () => clearInterval(id);
  }, [statusFilter]);

  // Clean the names input
  function cleanNames(raw) {
    return raw
      .split(",")
      .map(n => n.trim())
      .filter(Boolean);
  }

  // Submit names to backend
  async function handleSubmit(e) {
    e.preventDefault();
    const arr = cleanNames(names);

    if (arr.length === 0) {
      setError("Enter at least one name.");
      return;
    }

    setUploading(true);
    try {
      await fetch(`${API_BASE}/api/leads/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names: arr.join(", ") })
      });

      setNames("");
      fetchLeads();
    } catch (err) {
      setError("Failed to upload names");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="app-container">
      <h1>Lead Enrichment Automation</h1>

      <form onSubmit={handleSubmit}>
  <textarea
    value={names}
    onChange={(e) => setNames(e.target.value)}
    placeholder="Enter names (comma separated)"
    rows={3}
  />

  <div className="button-row">
    <button type="submit" disabled={uploading}>
      {uploading ? "Submitting..." : "Submit"}
    </button>

    <button
      type="button"
      className="secondary"
      onClick={fetchLeads}
      disabled={loading}
    >
      {loading ? "Loading..." : "Refresh"}
    </button>

    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
    >
      <option value="All">All</option>
      <option value="Verified">Verified</option>
      <option value="To Check">To Check</option>
    </select>
  </div>

  {error && <p className="error">{error}</p>}
</form>


      {/* TABLE */}
      <h2>Leads</h2>  
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Country</th>
            <th>Confidence</th>
            <th>Status</th>
            <th>Synced</th>
            <th>Created</th>
          </tr>
        </thead>

        <tbody>
          {leads.length === 0 ? (
            <tr>
              <td colSpan="7">No leads found</td>
            </tr>
          ) : (
            leads.map((l, i) => (
              <tr key={l._id}>
                <td>{i + 1}</td>
                <td>{l.name}</td>
                <td>{l.country || "-"}</td>
                <td>{(l.probability || 0).toFixed(2)}</td>
                <td>{l.status}</td>
                <td>{l.synced ? "Yes" : "No"}</td>
                <td>{new Date(l.createdAt).toLocaleString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;
