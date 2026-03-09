import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/studentDashboard.css";
import backIcon from "../assets/back.png";
import logoutIcon from "../assets/logout.png";

export default function StudentDashboard({ onLogout }) {

  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    onLogout();
    localStorage.removeItem("user");
    navigate("/");
  };

  /* ---------------- FETCH STUDENT APPLICATIONS ---------------- */

  const fetchApplications = async () => {

    if (!user?.email) return;

    try {

      const res = await API.get(
        `/api/student-applications?email=${user.email}`
      );

      setApplications(res.data);

    } catch (error) {

      console.log("Error fetching applications:", error);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchApplications();
  }, []);

  /* ---------------- PROGRESS CALCULATION ---------------- */

  const getProgress = (status) => {

    if (status === "Approved") return 100;
    if (status === "Rejected") return 100;
    if (status === "Pending") return 60;

    return 0;
  };

  return (

    <div className="dashboard-page">

      <div className="dashboard-content">

        {/* HEADER */}

        <div className="dashboard-header">

          <div className="header-left">

            <img
              src={backIcon}
              alt="Back"
              className="back-icon"
              onClick={() => navigate("/home")}
            />

            <div>
              <h2>Student Dashboard</h2>
              <p>Welcome, {user?.name || "Student"}</p>
            </div>

          </div>

          <div className="header-right">

            <button
              className="apply-btn"
              onClick={() => navigate("/apply")}
            >
              Apply Scholarship
            </button>

            <div className="logout-btn" onClick={handleLogout}>
              <img src={logoutIcon} alt="Logout" />
              <span>Logout</span>
            </div>

          </div>

        </div>

        {/* PAGE TITLE */}

        <div className="page-title">

          <h1>My Applications</h1>
          <p>Track your scholarship application status</p>

        </div>

        {/* APPLICATION LIST */}

        {loading ? (

          <p className="no-data">Loading applications...</p>

        ) : applications.length === 0 ? (

          <p className="no-data">
            No applications submitted yet
          </p>

        ) : (

          applications.map((app) => {

            const progress = getProgress(app.status);

            return (

              <div className="application-card" key={app.id}>

                <div className="left">

                  <h3>
                    {app.full_name}

                    <span className={`status ${app.status.toLowerCase()}`}>
                      {app.status}
                    </span>

                  </h3>

                  <p>Application ID: APP-{app.id}</p>

                  <p>Course: {app.course}</p>

                  <p>College: {app.college}</p>

                  <p>
                    Submitted:
                    {new Date(app.created_at).toLocaleDateString()}
                  </p>

                </div>

                <div className="right">

                  <div className="progress-header">
                    <span>Progress</span>
                    <span className="percent">{progress}%</span>
                  </div>

                  <div className="progress-bar">

                    <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    />

                  </div>

                </div>

              </div>

            );

          })

        )}

      </div>

    </div>

  );

}