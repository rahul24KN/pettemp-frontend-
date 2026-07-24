// src/components/BrowsePets.jsx
import React, { useState, useMemo, useEffect } from "react";
import { Search } from "lucide-react";
import { SearchFilters } from "./SearchFilters";
import { PetGrid } from "./PetGrid";
import { getPets } from "../api"; // <-- fetches pets from backend only

export function BrowsePets({ pets = null, favorites = [], onFavoriteToggle, onViewDetails }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    species: "",
    breed: "",
    age: "",
    size: "",
    location: "",
  });

  const [remotePets, setRemotePets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // The ONLY pet source → API → remotePets
  const petList = pets && pets.length ? pets : remotePets;

  /* -------------------------------------------------
      FETCH PETS FROM BACKEND
  -------------------------------------------------- */
  useEffect(() => {
    let mounted = true;

    // If parent passed pets, don't fetch
    if (pets && Array.isArray(pets) && pets.length) return;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const list = await getPets();
        if (!mounted) return;
        setRemotePets(list || []);
      } catch (err) {
        console.error("Failed to load pets from API", err);
        if (mounted) setError(err?.message || "Failed to load pets");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [pets]);

  /* -------------------------------------------------
      FILTER LOGIC
  -------------------------------------------------- */
  const handleFilterChange = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const clearFilters = () => {
    setFilters({ species: "", breed: "", age: "", size: "", location: "" });
    setSearchQuery("");
  };

  const filteredPets = useMemo(() => {
    return petList.filter((pet) => {
      const name = (pet.name || pet.petName || "").toLowerCase();
      const breed = (pet.breed || "").toLowerCase();
      const desc = (pet.description || "").toLowerCase();
      const q = searchQuery.toLowerCase();

      if (searchQuery && ![name, breed, desc].some((v) => v.includes(q)))
        return false;

      if (filters.species && (pet.species || "").toLowerCase() !== filters.species.toLowerCase())
        return false;

      if (filters.size && (pet.size || "").toLowerCase() !== filters.size.toLowerCase())
        return false;

      if (filters.age) {
        const ageNum = Number(pet.age ?? NaN);
        const ageGroup = !isNaN(ageNum)
          ? ageNum <= 2
            ? "young"
            : ageNum <= 7
            ? "adult"
            : "senior"
          : null;

        if (!ageGroup || ageGroup !== filters.age) return false;
      }

      if (filters.breed && !breed.includes(filters.breed.toLowerCase()))
        return false;

      if (filters.location) {
        const loc = (pet.location || pet.city || "").toLowerCase();
        if (!loc.includes(filters.location.toLowerCase())) return false;
      }

      return true;
    });
  }, [petList, searchQuery, filters]);

  /* -------------------------------------------------
      UI
  -------------------------------------------------- */
  return (
    <section className="py-12 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Find Your Perfect Companion
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our collection of loving pets waiting for their forever homes
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-4 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, breed, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </div>

        {/* Filters */}
        <SearchFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={clearFilters}
        />

        {/* Results Count */}
        <div className="mt-4 mb-6 text-gray-600 flex items-center justify-between">
          <div>
            {loading ? (
              <span>Loading pets…</span>
            ) : error ? (
              <span className="text-red-600">Error: {error}</span>
            ) : (
              <span>
                Showing{" "}
                <span className="font-semibold">{filteredPets.length}</span> of{" "}
                <span className="font-semibold">{petList.length}</span> pets
              </span>
            )}
          </div>

          {/* Refresh Button */}
          {!pets && (
            <button
              onClick={async () => {
                setLoading(true);
                setError(null);
                try {
                  const list = await getPets();
                  setRemotePets(list || []);
                } catch (err) {
                  setError(err?.message || "Refresh failed");
                } finally {
                  setLoading(false);
                }
              }}
              className="text-sm px-3 py-1 border rounded-lg bg-white hover:bg-gray-50"
            >
              Refresh
            </button>
          )}
        </div>

        {/* The actual grid showing images + details */}
        <PetGrid
          pets={filteredPets}
          favorites={favorites}
          onFavoriteToggle={onFavoriteToggle}
          onViewDetails={onViewDetails}
        />

      </div>
    </section>
  );
}
