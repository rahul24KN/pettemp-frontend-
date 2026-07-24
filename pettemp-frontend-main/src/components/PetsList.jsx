import React from "react";
import { PetCard } from "./PetCard";

export function PetList({ pets, favorites, onFavoriteToggle, onViewDetails }) {
  return (
    <div className="space-y-6">
      {pets.map((pet) => (
        <PetCard
          key={pet.id}
          pet={pet}
          isFavorite={favorites.includes(pet.id)}
          onFavoriteToggle={onFavoriteToggle}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
