import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const BirthDetailsForm = () => {
  const navigate = useNavigate();

  // FORM STATE
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    location: "",
    gender: "",
  });

  // HANDLE CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SUBMIT HANDLER (currently frontend only)
  const onSubmit = (e) => {
    e.preventDefault();
localStorage.setItem("birthDetails", JSON.stringify(formData));
    console.log("Saved Birth Details:", formData);

    alert("Details saved (frontend only). Backend coming next!");

    navigate("/");
  };

  return (
    <section
      role="region"
      aria-labelledby="birth-details-heading"
      className="birth-details px-4 max-w-screen-sm mx-auto"
    >
      {/* HEADER */}
      <div className="space-y-2 pb-6 mt-4">
        <div className="flex items-center gap-2">
          <button
            className="p-2"
            aria-label="Go back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={24} className="text-[#3b2f2f]" />
          </button>

          <h1
            id="birth-details-heading"
            className="font-semibold text-2xl text-[#3b2f2f]"
          >
            Birth Details
          </h1>
        </div>

        <p className="text-[#6c5f51] text-sm sm:text-base">
          Our astrologers need your birth details to provide accurate and
          personalized predictions.
        </p>
      </div>

      {/* FORM CONTAINER */}
      <form
        className="border border-[#e4d3bc] birth-form rounded-lg p-4 bg-[#fdf7ef]"
        onSubmit={onSubmit}
      >
        <div className="space-y-4">
          {/* DATE */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#3b2f2f]">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full h-10 px-3 rounded-md border border-[#c9b9a2] bg-white shadow-sm 
                        focus:outline-none focus:ring-1 focus:ring-[#bfa98c]"
            />
          </div>

          {/* TIME */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#3b2f2f]">Time</label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="w-full h-10 px-3 rounded-md border border-[#c9b9a2] bg-white shadow-sm 
                        focus:outline-none focus:ring-1 focus:ring-[#bfa98c]"
            />
          </div>

          {/* PLACE */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#3b2f2f]">Place</label>
            <input
              type="text"
              name="location"
              placeholder="Enter birth place"
              value={formData.location}
              onChange={handleChange}
              required
              className="w-full h-10 px-3 rounded-md border border-[#c9b9a2] bg-white shadow-sm 
                        focus:outline-none focus:ring-1 focus:ring-[#bfa98c]"
            />
          </div>

          {/* GENDER */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#3b2f2f]">Gender</label>

            <div className="flex gap-6 mt-1">
              {/* MALE */}
              <label className="flex items-center gap-2 cursor-pointer text-[#3b2f2f]">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={formData.gender === "male"}
                  onChange={handleChange}
                  required
                />
                Male
              </label>

              {/* FEMALE */}
              <label className="flex items-center gap-2 cursor-pointer text-[#3b2f2f]">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={formData.gender === "female"}
                  onChange={handleChange}
                />
                Female
              </label>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-col gap-3 mt-8 sm:flex-row-reverse">
          <button
            type="submit"
            className="bg-[#3b2f2f] text-white h-10 px-4 py-2 rounded-md shadow 
                     hover:bg-[#2e241f] transition"
          >
            Save
          </button>

          <Link to="/">
            <button
              type="button"
              className="w-full h-10 px-4 py-2 rounded-md border border-[#c9b9a2] shadow-sm 
                         hover:bg-[#f0e6d8] text-[#3b2f2f]"
            >
              Cancel
            </button>
          </Link>
        </div>
      </form>
    </section>
  );
};

export default BirthDetailsForm;
