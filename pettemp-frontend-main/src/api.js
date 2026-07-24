// src/api.js
import axios from "axios";

/* -------------------------------------------------
   Axios Instance (Backend Base URL)
------------------------------------------------- */
const API_BASE = "http://localhost:9090";

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

/* -------------------------------------------------
   Utility / Helpers
------------------------------------------------- */

const getToken = () => localStorage.getItem("token") || null;

export const getAuthHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const sanitizeString = (v) => (v ? String(v).trim() : "");

const extractError = (err) => {
  if (err.response) {
    return { message: err.response.data || "Server error", status: err.response.status };
  }
  if (err.request) {
    return { message: "No response from server", status: null };
  }
  return { message: err.message, status: null };
};

/* -------------------------------------------------
   SIGNUP + LOGIN
------------------------------------------------- */

const AUTH_BASE = "/api/auth";

export const signup = async (formData, userType) => {
  try {
    const resp = await instance.post(`${AUTH_BASE}/signup`, {
      ...formData,
      userType,
    });
    return resp.data;
  } catch (err) {
    throw extractError(err);
  }
};

export const login = async (formData) => {
  try {
    const resp = await instance.post(
      `${AUTH_BASE}/login`,
      { email: formData.email, password: formData.password },
      { headers: { "Content-Type": "application/json" } }
    );
    return resp.data;
  } catch (err) {
    throw extractError(err);
  }
};

/* -------------------------------------------------
   PET SUBMISSION — MULTIPART FORM DATA
------------------------------------------------- */

const PETS_BASE = "/api/pets";

export const rehomePetForm = async (formValues, fileList = []) => {
  try {
    const fd = new FormData();

    // owner
    fd.append("fullName", formValues.fullName);
    fd.append("email", formValues.email);
    fd.append("phone", formValues.phone);
    fd.append("streetAddress", formValues.streetAddress);
    fd.append("city", formValues.city);
    fd.append("state", formValues.state);
    fd.append("zipCode", formValues.zipCode);

    // pet
    fd.append("petName", formValues.petName);
    fd.append("species", formValues.species);
    fd.append("breed", formValues.breed);
    fd.append("age", formValues.age);
    fd.append("size", formValues.size);
    fd.append("gender", formValues.gender);
    fd.append("adoptionFee", formValues.adoptionFee);
    fd.append("description", formValues.description);
    fd.append("reasonForRehoming", formValues.reasonForRehoming);

    fd.append("spayed", formValues.spayed);
    fd.append("vaccinated", formValues.vaccinated);
    fd.append("agreeTerms", formValues.agreeTerms);
    fd.append("agreeScreening", formValues.agreeScreening);

    // files
    fileList.forEach((file) => {
      fd.append("petPhotos", file);
    });

    const resp = await instance.post(`${PETS_BASE}/rehome`, fd, {
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "multipart/form-data",
      },
    });

    return resp.data;
  } catch (err) {
    throw extractError(err);
  }
};

/* -------------------------------------------------
   FETCH SUBMISSIONS FROM DATABASE
------------------------------------------------- */

export const getAllSubmissions = async () => {
  try {
    const resp = await instance.get(`/api/pets/submissions`);
    return resp.data;
  } catch (err) {
    throw extractError(err);
  }
};

export const getSubmissionById = async (id) => {
  try {
    const resp = await instance.get(`/api/pets/submissions/${id}`);
    return resp.data;
  } catch (err) {
    throw extractError(err);
  }
};

/* -------------------------------------------------
   NORMALIZATION + FETCH FOR PET LIST PAGE
------------------------------------------------- */

export function buildImageUrl(path) {
  if (!path) return "/placeholder.png";
  if (path.startsWith("http")) return path;
  if (path.startsWith("/")) return `${API_BASE}${path}`;
  return `${API_BASE}/uploads/${path}`;
}

// inside src/api.js — replace existing normalizePets function with this

function normalizePets(rows = []) {
  if (!Array.isArray(rows)) return [];

  return rows.map((r) => {
    const id = r.id ?? r.pet_submission_id ?? r.petSubmissionId ?? null;
    const name = r.petName ?? r.pet_name ?? r.name ?? `Pet #${id}`;
    const breed = r.breed ?? r.pet_breed ?? "";
    const description = r.description ?? r.desc ?? "";
    const age = r.age ?? null;
    const adoptionFee = r.adoption_fee ?? r.adoptionFee ?? r.fee ?? null;
    const gender = r.gender ?? null;
    const size = r.size ?? null;
    const reasonForRehoming = r.reasonForRehoming ?? r.reason_for_rehoming ?? r.reason ?? null;
    const createdAt = r.created_at ?? r.createdAt ?? r.submitted_at ?? null;

    // Location fields
    const city = r.city ?? r.ownerCity ?? r.owner_city ?? null;
    const state = r.state ?? null;
    const zipCode = r.zipCode ?? r.zip_code ?? null;
    const streetAddress = r.streetAddress ?? r.address ?? null;

    // Photos extraction: support multiple shapes:
    // - photo_url (single string)
    // - photos (array)
    // - petPhotos (array)
    // - photos JSON string (e.g. '["/uploads/1.png","/uploads/2.png"]')
    // - thumbnail
    let photos = [];

    const pushPhotoCandidate = (p) => {
      if (!p) return;
      if (Array.isArray(p)) {
        p.forEach((x) => { if (x) photos.push(String(x)); });
      } else {
        photos.push(String(p));
      }
    };

    // common keys
    pushPhotoCandidate(r.photos);
    pushPhotoCandidate(r.petPhotos);
    pushPhotoCandidate(r.photo_urls);
    pushPhotoCandidate(r.photoUrls);
    pushPhotoCandidate(r.photos_list);
    pushPhotoCandidate(r.photo_url);
    pushPhotoCandidate(r.photoUrl);
    pushPhotoCandidate(r.thumbnail);
    pushPhotoCandidate(r.photo);

    // sometimes backend stores JSON string for photos
    if (typeof r.photos === "string") {
      try {
        const parsed = JSON.parse(r.photos);
        if (Array.isArray(parsed)) pushPhotoCandidate(parsed);
      } catch (_) {}
    }
    if (typeof r.petPhotos === "string") {
      try {
        const parsed = JSON.parse(r.petPhotos);
        if (Array.isArray(parsed)) pushPhotoCandidate(parsed);
      } catch (_) {}
    }

    // de-duplicate & keep order
    photos = Array.from(new Set(photos)).filter(Boolean);

    // build fully qualified URLs via buildImageUrl (but keep raw paths in photosRaw)
    const photosFull = photos.map((p) => (p && typeof p === "string" ? buildImageUrl(p) : p)).filter(Boolean);

    // convenience: first photo url (string) for card thumbnails
    const photo = photosFull[0] ?? "";

    return {
      id,
      name,
      breed,
      description,
      age,
      adoptionFee,
      gender,
      size,
      reasonForRehoming,
      createdAt,
      city,
      state,
      zipCode,
      streetAddress,
      photos: photosFull,     // array of fully-qualified image URLs
      photo,                  // first image (string)
      raw: r,                 // keep entire DB object for anything else
    };
  });
}

/**
 * Fetch pets (used in BrowsePets)
 */
export const getPets = async () => {
  try {
    const resp = await instance.get(`/api/pets/submissions`);
    return normalizePets(resp.data || []);
  } catch (err) {
    console.error("getPets ERROR:", err);
    return [];
  }
};

export const getPetById = async (id) => {
  try {
    const resp = await instance.get(`/api/pets/submissions/${id}`);
    return normalizePets([resp.data])[0];
  } catch (err) {
    console.error("getPetById ERROR:", err);
    return null;
  }
};

export default instance;
