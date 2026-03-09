import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

import "../styles/auth.css";
import view from "../assets/visible.png";
import hide from "../assets/hide.png";

export default function LoginPage({ setCurrentRole }) {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "student"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    // Validation
    if (!formData.email) {
      setError("Email is required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError("Enter a valid email");
      return;
    }

    if (!formData.password) {
      setError("Password is required");
      return;
    }

    try {

      // API call
      const res = await API.post("/api/login", {
  email: formData.email,
  password: formData.password
});

// store user info
localStorage.setItem("user", JSON.stringify(res.data.user));

      // Set role in App.jsx
      setCurrentRole(formData.role);

      // Optional: save role for refresh
      localStorage.setItem("role", formData.role);

      // Navigate
      if (formData.role === "student") {
        navigate("/home");
      } else {
        navigate("/admin-dashboard");
      }

    } catch (err) {

      setError("Invalid email or password");

    }

  };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <div className="auth-header">
          <h1>🎓 PMSSS Scholarship Portal</h1>
          <p>Paperless Scholarship Management System</p>
        </div>

        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Log in to continue</p>

        <form onSubmit={handleSubmit}>

          <div className="auth-group">

            <label>I am a</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="student">🎓 Student</option>
              <option value="admin">🛡️ Admin</option>
            </select>

          </div>


          <div className="auth-group">

            <label>Email <span className="required">*</span></label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />

          </div>


          <div className="auth-group">

            <label>Password <span className="required">*</span></label>

            <div className="password-wrapper">

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                <img src={showPassword ? hide : view} alt="toggle" />
              </button>

            </div>

          </div>


          {error && <div className="auth-error">{error}</div>}

          <button className="auth-btn" type="submit">
            Login
          </button>

        </form>


        <div className="auth-links">

          <a href="#">Forgot password?</a>

          <br />

          <a
            className="link-btn"
            onClick={() => navigate("/signup")}
          >
            New user? Sign up
          </a>

        </div>

      </div>

    </div>

  );

}