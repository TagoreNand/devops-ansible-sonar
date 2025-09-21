import React from "react";

export default function App(){
  return (
    <div className="app">
      <header className="hero">
        <h1>Deployable 3‑Tier Demo</h1>
        <p className="subtitle">Frontend: React | API: Express | DB: MongoDB — with DevOps pipeline artifacts</p>
      </header>

      <section className="card-grid">
        <div className="card">
          <h2>Live Status</h2>
          <p>CI: <strong>Green</strong></p>
          <p>Quality Gate: <strong>Passed</strong></p>
        </div>
        <div className="card">
          <h2>Actions</h2>
          <button className="btn">Run Smoke Tests</button>
          <button className="btn outline">View SBOM</button>
        </div>
      </section>

      <footer className="footer">
        <small>Demo scaffold — customize SonarQube, Ansible, and Packer per your infra.</small>
      </footer>
    </div>
  );
}
