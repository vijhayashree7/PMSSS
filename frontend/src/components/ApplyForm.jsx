import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/apply.css";
import upload1 from "../assets/upload1.png";

export default function ApplyForm() {

  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    dob: "",
    email: "",
    phone: "",
    address: "",
    marks10: "",
    marks12: "",
    course: "",
    college: "",
    income: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {

    try {

      const response = await API.post("/apply", {
        user_id: 1,
        full_name: formData.full_name,
        college: formData.college,
        course: formData.course,
        income: formData.income,
        category: "General"
      });

      alert(response.data.message);

      navigate("/student-dashboard");

    } catch (error) {

      console.error(error);
      alert("Application submission failed");

    }

  };

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="apply-container">
          <div className="apply-wrapper">

            {/* HEADER */}
            <div className="apply-header">
              <span className="back-btn" onClick={() => navigate("/student-dashboard")}>
                ← Back to Dashboard
              </span>

              <div className="title">
                <h2>New Application</h2>
                <p>Step {step} of 3</p>
              </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <div className="form-card">

                <div className="step-header">
                  <div className="step-circle">1</div>
                  <h3>Personal Information</h3>
                </div>

                <div className="grid">

                  <div>
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label>Phone *</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                </div>

                <div>
                  <label>Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="actions">
                  <button className="primary" onClick={() => setStep(2)}>
                    Next: Academic Information →
                  </button>
                </div>

              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="form-card">

                <div className="step-header">
                  <div className="step-circle">2</div>
                  <h3>Academic Information</h3>
                </div>

                <div className="grid">

                  <div>
                    <label>10th Marks *</label>
                    <input
                      type="text"
                      name="marks10"
                      value={formData.marks10}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label>12th Marks *</label>
                    <input
                      type="text"
                      name="marks12"
                      value={formData.marks12}
                      onChange={handleChange}
                    />
                  </div>

                  <div>
                    <label>Course *</label>
                    <select
                      name="course"
                      value={formData.course}
                      onChange={handleChange}
                    >
                      <option>Select course</option>
                      <option>B.Tech</option>
                      <option>B.Sc</option>
                      <option>B.Com</option>
                    </select>
                  </div>

                  <div>
                    <label>College *</label>
                    <input
                      type="text"
                      name="college"
                      value={formData.college}
                      onChange={handleChange}
                    />
                  </div>

                </div>

                <div>
                  <label>Family Income *</label>
                  <input
                    type="text"
                    name="income"
                    value={formData.income}
                    onChange={handleChange}
                  />
                </div>

                <div className="actions">
                  <button className="secondary" onClick={() => setStep(1)}>
                    Previous
                  </button>
                  <button className="primary" onClick={() => setStep(3)}>
                    Next: Documents →
                  </button>
                </div>

              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="form-card">

                <div className="step-header">
                  <div className="step-circle">3</div>
                  <h3>Document Upload</h3>
                </div>

                {[
                  "Aadhaar Card",
                  "Income Certificate",
                  "Marksheet (10th)",
                  "Marksheet (12th)",
                  "Bank Passbook",
                  "College ID",
                ].map((doc, index) => (
                  <div className="upload-row" key={index}>
                    <span>{doc}</span>
                    <button className="upload-btn">
                      <img src={upload1} alt="upload" className="upload-icon-img" />
                      Upload
                    </button>
                  </div>
                ))}

                <div className="actions">
                  <button className="secondary" onClick={() => setStep(2)}>
                    Previous
                  </button>

                  <button
                    className="primary"
                    onClick={handleSubmit}
                  >
                    Submit Application
                  </button>

                </div>

              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}