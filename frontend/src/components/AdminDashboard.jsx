import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/admin.css";
import backIcon from "../assets/back.png";
import logoutIcon from "../assets/logout.png";

export default function AdminDashboard({ onLogout }) {

  const [applications, setApplications] = useState([]);

  /* FETCH APPLICATIONS */

  const fetchApplications = async () => {

    try {

      const res = await API.get("/api/applications");
      setApplications(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  useEffect(() => {

    fetchApplications();

  }, []);

  /* UPDATE STATUS */

  const updateStatus = async (id, status) => {

    try {

      await API.put(`/api/applications/${id}`, { status });

      fetchApplications();

    } catch (error) {

      console.log(error);

    }

  };

  return (

    <div className="admin-container">

      {/* HEADER */}

      <div className="admin-header">

        <div className="admin-header-left">

          <div className="title-row">

            <div
              className="back-inline"
              onClick={() => window.history.back()}
            >
              <img src={backIcon} alt="Back" />
              <span>Back</span>
            </div>

            <h2>Admin Dashboard</h2>

          </div>

          <p>Paperless Scholarship Management System</p>

        </div>

        <div className="admin-header-right">

          <button className="export-btn">⬇ Export Report</button>

          <div className="profile-wrapper">

            <div className="profile-icon">A</div>

            <div className="logout-icon" onClick={onLogout}>
              <img src={logoutIcon} alt="Logout" />
            </div>

          </div>

        </div>

      </div>

      {/* APPLICATION LIST */}

      {applications.length === 0 && (
        <p className="no-apps">No applications submitted yet</p>
      )}

      {applications.map((app) => (

        <div key={app.id} className="application-card">

          <div className="card-left">

            <div className="name-row">

              <h3>{app.full_name}</h3>

              <span className={`status ${app.status.toLowerCase()}`}>
                {app.status}
              </span>

            </div>

            <p><strong>Email:</strong> {app.email}</p>
            <p><strong>Phone:</strong> {app.phone}</p>

            <p>
              Course: {app.course} • College: {app.college}
            </p>

            <p>
              Submitted: {new Date(app.created_at).toLocaleDateString()}
            </p>

          </div>

          <div className="card-right">

            <p>
              <strong>Income:</strong> ₹{app.family_income}
            </p>

            <div className="actions">

              <button
                className="approve-btn"
                onClick={() => updateStatus(app.id, "Approved")}
              >
                Approve
              </button>

              <button
                className="reject-btn"
                onClick={() => updateStatus(app.id, "Rejected")}
              >
                Reject
              </button>

            </div>

          </div>

        </div>

      ))}

    </div>

  );

}