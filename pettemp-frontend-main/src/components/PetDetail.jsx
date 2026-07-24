// src/components/PetDetails.jsx
import React, { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, DollarSign } from "lucide-react";
import { buildImageUrl } from "../api";

export function PetDetail({ pet, onClose }) {
  const photos = pet?.photos && pet.photos.length
    ? pet.photos
    : pet?.photo
      ? [buildImageUrl(pet.photo)]
      : ["/placeholder.png"];

  const [index, setIndex] = useState(0);

  // keyboard handlers: left/right to navigate, esc to close
  const onKey = useCallback((e) => {
    if (e.key === "Escape") return onClose?.();
    if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    if (e.key === "ArrowRight") setIndex((i) => Math.min(photos.length - 1, i + 1));
  }, [photos.length, onClose]);

  useEffect(() => {
    window.addEventListener("keydown", onKey);      
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  if (!pet) return null;

  const prev = () => setIndex((i) => (i <= 0 ? photos.length - 1 : i - 1));
  const next = () => setIndex((i) => (i >= photos.length - 1 ? 0 : i + 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-xl max-h-[92vh]">
        {/* header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-xl font-semibold">{pet.name || pet.petName}</h2>
            <div className="text-sm text-gray-500">{pet.breed} • {pet.age != null ? `${pet.age} yrs` : "Age N/A"}</div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative bg-black/5">
          <img
            src={photos[index]}
            alt={`${pet.name || "pet"} photo ${index + 1}`}
            onError={(e) => (e.currentTarget.src = "/placeholder.png")}
            className="w-full h-96 object-cover"
          />

          {/* Prev/Next */}
          {photos.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow hover:bg-white"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow hover:bg-white"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* index indicator */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
                {index + 1} / {photos.length}
              </div>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {photos.length > 1 && (
          <div className="px-4 py-3 border-b">
            <div className="flex gap-2 overflow-x-auto">
              {photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`w-20 h-14 rounded-md overflow-hidden flex-shrink-0 border ${i === index ? "border-teal-600" : "border-gray-200"}`}
                >
                  <img src={p} alt={`thumb ${i + 1}`} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = "/placeholder.png")} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Details */}
        <div className="p-6 overflow-y-auto max-h-[40vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-800">Description</h4>
              <p className="text-gray-700 mt-2">{pet.description || "No description provided."}</p>

              {pet.reasonForRehoming && (
                <>
                  <h4 className="font-semibold text-gray-800 mt-4">Reason for Rehoming</h4>
                  <p className="text-gray-700 mt-2">{pet.reasonForRehoming}</p>
                </>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-gray-800">Details</h4>
              <div className="mt-2 space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> <span>{pet.city || "—"}{pet.state ? `, ${pet.state}` : ""}{pet.zipCode ? ` • ${pet.zipCode}` : ""}</span></div>
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /> <span>{pet.createdAt ? new Date(pet.createdAt).toLocaleDateString() : "Listed recently"}</span></div>
                <div className="flex items-center gap-2"><DollarSign className="w-4 h-4" /> <span>{pet.adoptionFee ? `₹${pet.adoptionFee}` : "Free"}</span></div>
                <div><strong>Age:</strong> {pet.age ?? "—"}</div>
                <div><strong>Gender:</strong> {pet.gender ?? "—"}</div>
                <div><strong>Size:</strong> {pet.size ?? "—"}</div>
              </div>
            </div>
          </div>

          {/* Contact / CTA */}
          <div className="mt-6 flex items-center justify-end gap-3">
            <a
              href={`mailto:${pet.raw?.email || ""}`}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
            >
              Contact Owner
            </a>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PetDetail;
