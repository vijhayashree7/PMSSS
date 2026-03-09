import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/auth.css";

export default function SignupPage() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });

  const [error, setError] = useState("");

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle signup
  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    /* ---------- Validation ---------- */

    if (!formData.name.trim()) {
      setError("Full name is required");
      return;
    }

    if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      setError("Name should contain only letters");
      return;
    }

    if (!formData.email) {
      setError("Email is required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError("Please enter a valid email");
      return;
    }

    if (!formData.password) {
      setError("Password is required");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!formData.confirmPassword) {
      setError("Confirm your password");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    /* ---------- API Request ---------- */

    try {

      const res = await API.post("/api/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });

      alert(res.data.message || "Registration successful");

      navigate("/");

    } catch (err) {

      console.error("Signup error:", err);

      if (err.response) {
        setError(err.response.data.message || "Registration failed");
      } else {
        setError("Server connection error");
      }

    }

  };

  return (
    <div className="auth-container">

      <div className="auth-card">

        <div className="auth-header">
          <h1>🎓 PMSSS Portal</h1>
          <p>Create your account</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="auth-group">

            <label>
              Full Name <span className="required">*</span>
            </label>

            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
            />

          </div>

          <div className="auth-group">

            <label>
              I am a
            </label>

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

            <label>
              Email <span className="required">*</span>
            </label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />

          </div>

          <div className="auth-group">

            <label>
              Password <span className="required">*</span>
            </label>

            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
            />

          </div>

          <div className="auth-group">

            <label>
              Confirm Password <span className="required">*</span>
            </label>

            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />

          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-btn" type="submit">
            Create Account
          </button>

        </form>

        <div className="auth-links">

          <button
            className="link-btn"
            onClick={() => navigate("/")}
          >
            Already have an account? Sign in
          </button>

        </div>

      </div>

    </div>
  );
}