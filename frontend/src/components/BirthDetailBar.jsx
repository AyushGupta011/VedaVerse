import { Link } from "react-router-dom";
import { Pencil } from "lucide-react";

const BirthDetailsBar = ({ onEdit }) => {
  const saved = JSON.parse(localStorage.getItem("birthDetails"));

  // If NO saved data → show an ADD button bar
  if (!saved) {
    return (
      <Link to="/birth-details">
        <div className="bg-white shadow-sm py-3 px-4 text-center text-[#3b2f2f] font-medium cursor-pointer hover:bg-gray-100 transition">
          ➕ Add Birth Details
        </div>
      </Link>
    );
  }

  return (
    <Link to="/birth-details" className="block">
      <div className="relative shadow-sm z-30 w-full bg-white">
        <div className="flex items-center birth gap-4 mx-auto max-w-7xl py-2 px-4 sm:px-6 lg:px-8">

          {/* LEFT: DETAILS */}
          <div className="flex h-5 items-center gap-2 whitespace-nowrap overflow-hidden text-sm sm:text-base flex-1">

            <span>{saved.date}</span>

            <div className="shrink-0 bg-gray-300 h-full w-[1px]" />

            <span>{saved.time}</span>

            <div className="shrink-0 bg-gray-300 h-full w-[1px]" />

            <span className="truncate">{saved.location}</span>
          </div>

          {/* RIGHT: EDIT BUTTON */}
          <button
            type="button"
            onClick={(e) => {
              onEdit && onEdit();
            }}
            className="
              inline-flex items-center justify-center rounded-md 
              bg-gray-900 text-white shadow hover:bg-gray-700 
              h-9 w-9 transition
            "
          >
            <Pencil className="w-4 h-4" />
          </button>

        </div>
      </div>
    </Link>
  );
};

export default BirthDetailsBar;
