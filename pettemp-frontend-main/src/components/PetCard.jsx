// src/components/PetCard.jsx
import React, { useState } from "react";
import { Heart, MapPin, Calendar, DollarSign } from "lucide-react";
import { buildImageUrl } from "../api";

export function PetCard({ pet, isFavorite, onFavoriteToggle, onViewDetails }) {
  // photos: already normalized to full URLs array; fallback to single photo or placeholder
  const photos = Array.isArray(pet.photos) && pet.photos.length
    ? pet.photos
    : pet.photo
      ? [buildImageUrl(pet.photo)]
      : ["/placeholder.png"];

  const [activeIndex, setActiveIndex] = useState(0);
  const mainSrc = photos[activeIndex] || "/placeholder.png";

  const handleThumbClick = (idx) => setActiveIndex(idx);

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-transform transform hover:-translate-y-1 overflow-hidden">
      {/* Image area */}
      <div className="relative h-64 bg-gray-100">
        <img
          src={mainSrc}
          alt={pet.name || "pet"}
          className="w-full h-full object-cover"
          onError={(e) => (e.currentTarget.src = "/placeholder.png")}
        />

        <button
          onClick={() => onFavoriteToggle(pet.id)}
          className={`absolute top-3 right-3 p-2 rounded-full ${
            isFavorite ? "bg-red-500 text-white" : "bg-white text-gray-500 hover:bg-red-50 hover:text-red-600"
          }`}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart className="w-5 h-5" />
        </button>
      </div>

      {/* Thumbnails */}
      {photos.length > 1 && (
        <div className="px-3 py-2 bg-white border-t border-gray-100">
          <div className="flex gap-2 overflow-x-auto">
            {photos.map((p, i) => (
              <button
                key={i}
                onClick={() => handleThumbClick(i)}
                className={`w-16 h-12 rounded-md overflow-hidden flex-shrink-0 border ${i === activeIndex ? "border-teal-600" : "border-gray-200"} focus:outline-none`}
                aria-label={`Show photo ${i + 1}`}
              >
                <img
                  src={p}
                  alt={`${pet.name || 'pet'} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = "/placeholder.png")}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">{pet.name || pet.petName || "Unnamed"}</h3>
        <p className="text-sm text-gray-600">{pet.breed || "Unknown breed"} • {pet.age != null ? `${pet.age} yrs` : "Age N/A"}</p>

        <p className="text-sm text-gray-700 mt-2 line-clamp-2">{pet.description || "No description provided."}</p>

        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" /> <span>{pet.city || pet.state || "Location N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> <span>{pet.adoptionFee ? `₹${pet.adoptionFee}` : "Free"}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{pet.createdAt ? new Date(pet.createdAt).toLocaleDateString() : "Listed recently"}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onViewDetails(pet)}
              className="px-3 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm"
            >
              View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PetCard;
