import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/apply.css";
import API from "../services/api";

export default function ApplyForm() {

  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: "",
    dob: "",
    email: "",
    phone: "",
    address: "",
    tenthMarks: "",
    twelfthMarks: "",
    course: "",
    college: "",
    income: ""
  });

  const [documents, setDocuments] = useState({
    aadhar: null,
    incomeCert: null,
    tenth: null,
    twelfth: null,
    bank: null,
    collegeId: null
  });

  /* HANDLE INPUT CHANGE */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

  };

  /* HANDLE FILE UPLOAD */

  const handleFileChange = (e) => {

    const { name, files } = e.target;

    setDocuments({
      ...documents,
      [name]: files[0]
    });

  };

  /* STEP 1 VALIDATION */

  const validateStep1 = () => {

    if (!formData.fullName.trim())
      return "Enter full name";

    if (!/^[a-zA-Z\s]+$/.test(formData.fullName))
      return "Name should contain only letters";

    if (!formData.dob)
      return "Enter date of birth";

    if (!formData.email)
      return "Enter email";

    if (!/\S+@\S+\.\S+/.test(formData.email))
      return "Enter valid email";

    if (!formData.phone)
      return "Enter phone number";

    if (!/^[0-9]{10}$/.test(formData.phone))
      return "Phone number must be 10 digits";

    if (!formData.address)
      return "Enter address";

    return null;
  };

  /* STEP 2 VALIDATION */

  const validateStep2 = () => {

    if (!formData.tenthMarks)
      return "Enter 10th marks";

    if (formData.tenthMarks < 0 || formData.tenthMarks > 100)
      return "10th marks must be between 0 and 100";

    if (!formData.twelfthMarks)
      return "Enter 12th marks";

    if (formData.twelfthMarks < 0 || formData.twelfthMarks > 100)
      return "12th marks must be between 0 and 100";

    if (!formData.course)
      return "Select course";

    if (!formData.college)
      return "Enter college";

    if (!formData.income)
      return "Enter family income";

    if (!/^[0-9]+$/.test(formData.income))
      return "Income must be a number";

    return null;
  };

  /* NEXT BUTTON */

  const handleNext = () => {

    if (step === 1) {

      const error = validateStep1();

      if (error) {
        alert(error);
        return;
      }

    }

    if (step === 2) {

      const error = validateStep2();

      if (error) {
        alert(error);
        return;
      }

    }

    setStep(step + 1);

  };

  /* SUBMIT APPLICATION */

  const handleSubmit = async () => {

    /* DOCUMENT VALIDATION */

    if (
      !documents.aadhar ||
      !documents.incomeCert ||
      !documents.tenth ||
      !documents.twelfth ||
      !documents.bank ||
      !documents.collegeId
    ) {
      alert("Please upload all required documents");
      return;
    }

    try {

      const data = new FormData();

      /* APPEND FORM DATA */

      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      /* APPEND FILES */

      Object.keys(documents).forEach(key => {
        data.append(key, documents[key]);
      });

      await API.post("/api/applications", data, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      alert("Application submitted successfully");

      navigate("/student-dashboard");

    }
    catch (error) {

      console.error(error);
      alert("Submission failed");

    }

  };

  return (

    <div className="page-container">

      <div className="apply-wrapper">

        <div className="apply-header">

          <span
            className="back-btn"
            onClick={() => navigate("/student-dashboard")}
          >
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

            <h3>Personal Information</h3>

            <div className="grid">

              <div>
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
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
                  type="tel"
                  maxLength="10"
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

              <button
                className="primary"
                onClick={handleNext}
              >
                Next →
              </button>

            </div>

          </div>

        )}

        {/* STEP 2 */}

        {step === 2 && (

          <div className="form-card">

            <h3>Academic Information</h3>

            <div className="grid">

              <div>
                <label>10th Marks *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  name="tenthMarks"
                  value={formData.tenthMarks}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>12th Marks *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  name="twelfthMarks"
                  value={formData.twelfthMarks}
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
                  <option value="">Select Course</option>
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
                type="number"
                name="income"
                value={formData.income}
                onChange={handleChange}
              />

            </div>

            <div className="actions">

              <button
                className="secondary"
                onClick={() => setStep(1)}
              >
                Previous
              </button>

              <button
                className="primary"
                onClick={handleNext}
              >
                Next →
              </button>

            </div>

          </div>

        )}

        {/* STEP 3 */}

        {step === 3 && (

          <div className="form-card">

            <h3>Document Upload</h3>

            {[
              { label: "Aadhaar Card", name: "aadhar" },
              { label: "Income Certificate", name: "incomeCert" },
              { label: "10th Marksheet", name: "tenth" },
              { label: "12th Marksheet", name: "twelfth" },
              { label: "Bank Passbook", name: "bank" },
              { label: "College ID", name: "collegeId" }
            ].map((doc, index) => (

              <div className="upload-row" key={index}>

                <span>{doc.label}</span>

                <input
                  type="file"
                  name={doc.name}
                  onChange={handleFileChange}
                />

              </div>

            ))}

            <div className="actions">

              <button
                className="secondary"
                onClick={() => setStep(2)}
              >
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

  );

}