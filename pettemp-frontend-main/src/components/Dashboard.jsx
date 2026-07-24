// src/components/Dashboard.jsx
import React, { useEffect, useState } from "react";
import {
  X,
  Heart,
  FileText,
  MessageCircle,
  Settings,
  User,
  MapPin,
  Phone,
  Mail,
  Upload,
  Calendar,
  DollarSign,
  FileText as FileTextIcon,
  Search,
} from "lucide-react";
import { mockPets } from "./mockData";
import * as api from "../api";

export function Dashboard({ user = {}, onClose, favorites = [], onFavoriteToggle, onViewPet }) {
  const [activeTab, setActiveTab] = useState("favorites");
  const [submissions, setSubmissions] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [error, setError] = useState(null);
  const [subsFilter, setSubsFilter] = useState("");
  const [profilesFilter, setProfilesFilter] = useState("");

  const favoritePets = mockPets.filter((pet) => favorites.includes(pet.id));
  const adoptions = JSON.parse(localStorage.getItem("userAdoptions") || "[]");

  useEffect(() => {
    let mounted = true;

    const fetchAll = async () => {
      setError(null);

      // fetch submissions
      setLoadingSubmissions(true);
      try {
        const subs =
          typeof api.getSubmissions === "function"
            ? await api.getSubmissions()
            : typeof api.getAllSubmissions === "function"
            ? await api.getAllSubmissions()
            : [];
        if (!mounted) return;
        setSubmissions(Array.isArray(subs) ? subs : subs.submissions || []);
      } catch (err) {
        console.error("Failed to load submissions:", err);
        const local = JSON.parse(localStorage.getItem("petSubmissions") || "[]");
        if (mounted) setSubmissions(local);
        if (mounted)
          setError((e) =>
            e ? e + " • submissions fallback" : "Failed to load submissions — using local fallback."
          );
      } finally {
        if (mounted) setLoadingSubmissions(false);
      }

      // fetch profiles / users
      setLoadingProfiles(true);
      try {
        const profs =
          typeof api.getProfiles === "function"
            ? await api.getProfiles()
            : typeof api.getUsers === "function"
            ? await api.getUsers()
            : [];
        if (!mounted) return;
        setProfiles(Array.isArray(profs) ? profs : profs.users || profs.profiles || []);
      } catch (err) {
        console.error("Failed to load profiles:", err);
        const local = JSON.parse(localStorage.getItem("profiles") || "[]");
        if (mounted) setProfiles(local);
        if (mounted)
          setError((e) => (e ? e + " • profiles fallback" : "Failed to load profiles — using local fallback."));
      } finally {
        if (mounted) setLoadingProfiles(false);
      }
    };

    fetchAll();
    return () => {
      mounted = false;
    };
  }, []);

  const buildImageUrl = (photo) => {
    if (!photo) return "";
    if (typeof photo === "string" && (photo.startsWith("http://") || photo.startsWith("https://")))
      return photo;
    return `${(process.env.REACT_APP_API_BASE || "http://localhost:9090")}/uploads/${photo}`;
  };

  // Defensive current user retrieval:
  // 1) user prop if provided
  // 2) fallback to localStorage "user" (try/catch safe)
  // 3) empty object
  const getProfileUser = () => {
    try {
      if (user && typeof user === "object" && Object.keys(user).length) return user;

      const raw = localStorage.getItem("user");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") return parsed;
        } catch (e) {
          console.warn("localStorage.user parse failed, ignoring:", e);
        }
      }
    } catch (e) {
      console.warn("getProfileUser unexpected error:", e);
    }
    return {};
  };

  const u = getProfileUser();
  const fullName = u.fullName || u.name || `${u.firstName || ""} ${u.lastName || ""}`.trim() || "—";
  const email = u.email || "—";
  const phone = u.phone || u.contactNumber || "—";
  const addressParts = [u.streetAddress || u.address, u.city, u.state, u.zipCode].filter(Boolean);
  const fullAddress = addressParts.length ? addressParts.join(", ") : u.location || "—";
  const userType = u.userType || u.role || "User";
  const org = u.organizationName || u.organization || null;
  const joined =
    u.createdAt ? new Date(u.createdAt).toLocaleDateString() : u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : "—";
  const avatarUrl = u.avatarUrl || u.photoUrl || "/placeholder-avatar.png";

  // filters
  const filteredSubmissions = submissions.filter((s) => {
    if (!subsFilter) return true;
    const q = subsFilter.toLowerCase();
    return (
      (s.petName || "").toLowerCase().includes(q) ||
      (s.breed || "").toLowerCase().includes(q) ||
      (s.status || "").toLowerCase().includes(q) ||
      (s.city || "").toLowerCase().includes(q) ||
      (s.reasonForRehoming || "").toLowerCase().includes(q)
    );
  });

  const filteredProfiles = profiles.filter((p) => {
    if (!profilesFilter) return true;
    const q = profilesFilter.toLowerCase();
    const name = (p.fullName || p.name || `${p.firstName || ""} ${p.lastName || ""}`).toLowerCase();
    const location = [p.city, p.state, p.zipCode, p.location].filter(Boolean).join(" ").toLowerCase();
    return (
      name.includes(q) ||
      (p.email || "").toLowerCase().includes(q) ||
      (p.phone || "").toLowerCase().includes(q) ||
      location.includes(q)
    );
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-lg">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {fullName.split(" ")[0] || "friend"}!</h2>
              <p className="text-teal-100">Manage your pet adoption journey</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 p-6 border-r border-gray-200 overflow-y-auto">
            <nav className="space-y-2">
              {[
                { id: "favorites", label: "Favorites", icon: Heart },
                { id: "applications", label: "Applications", icon: FileTextIcon },
                { id: "submissions", label: "Your Submissions", icon: Upload },
                { id: "adoptions", label: "Your Adoptions", icon: Heart },
                { id: "messages", label: "Messages", icon: MessageCircle },
                { id: "profile", label: "Profile", icon: User },
              ].map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id ? "bg-teal-600 text-white" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>

                    {tab.id === "favorites" && favorites.length > 0 && (
                      <span
                        className={`ml-auto text-xs px-2 py-1 rounded-full ${
                          activeTab === tab.id ? "bg-teal-500" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {favorites.length}
                      </span>
                    )}
                    {tab.id === "submissions" && submissions.length > 0 && (
                      <span
                        className={`ml-auto text-xs px-2 py-1 rounded-full ${
                          activeTab === tab.id ? "bg-teal-500" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {submissions.length}
                      </span>
                    )}
                    {tab.id === "adoptions" && adoptions.length > 0 && (
                      <span
                        className={`ml-auto text-xs px-2 py-1 rounded-full ${
                          activeTab === tab.id ? "bg-teal-500" : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {adoptions.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* FAVORITES */}
            {activeTab === "favorites" && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Your Favorite Pets</h3>
                {favoritePets.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h4>
                    <p className="text-gray-600">Start browsing pets and add some to your favorites!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {favoritePets.map((pet) => (
                      <div key={pet.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                        <div className="flex space-x-4">
                          <img src={pet.photos[0]} alt={pet.name} className="w-20 h-20 rounded-lg object-cover" />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{pet.name}</h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {pet.breed} • {pet.age} years old
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">${pet.adoptionFee}</span>
                              <div className="flex space-x-2">
                                <button onClick={() => onFavoriteToggle(pet.id)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                                  <Heart className="w-4 h-4 fill-current" />
                                </button>
                                <button onClick={() => onViewPet(pet)} className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                                  View
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* APPLICATIONS */}
            {activeTab === "applications" && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Your Applications</h3>
                <div className="text-center py-12">
                  <FileTextIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h4>
                  <p className="text-gray-600">When you apply to adopt a pet, your applications will appear here.</p>
                </div>
              </div>
            )}

            {/* SUBMISSIONS (from backend) */}
            {activeTab === "submissions" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Your Pet Submissions</h3>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        placeholder="Search submissions…"
                        value={subsFilter}
                        onChange={(e) => setSubsFilter(e.target.value)}
                        className="pl-10 pr-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-300"
                      />
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                    </div>

                    <button
                      onClick={async () => {
                        setLoadingSubmissions(true);
                        setError(null);
                        try {
                          const subs =
                            typeof api.getSubmissions === "function"
                              ? await api.getSubmissions()
                              : typeof api.getAllSubmissions === "function"
                              ? await api.getAllSubmissions()
                              : [];
                          setSubmissions(Array.isArray(subs) ? subs : subs.submissions || []);
                        } catch (e) {
                          setError("Failed to refresh from server.");
                        } finally {
                          setLoadingSubmissions(false);
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-gray-100 text-sm"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                {loadingSubmissions && <div className="text-center py-8">Loading submissions...</div>}
                {error && <div className="text-sm text-red-600 mb-4">{error}</div>}

                {(!loadingSubmissions && filteredSubmissions.length === 0) ? (
                  <div className="text-center py-12">
                    <Upload className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No submissions yet</h4>
                    <p className="text-gray-600">When pets are submitted by shelters, they'll appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredSubmissions.map((submission, index) => {
                      const thumbnail =
                        (Array.isArray(submission.petPhotos) && submission.petPhotos[0]) ||
                        submission.thumbnail ||
                        (submission.photos && submission.photos[0]) ||
                        null;
                      return (
                        <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex">
                              <img src={thumbnail ? buildImageUrl(thumbnail) : "/placeholder.png"} alt={submission.petName || "pet"} className="w-24 h-24 rounded-lg object-cover mr-4" />
                              <div>
                                <h4 className="text-lg font-semibold text-gray-900">{submission.petName}</h4>
                                <p className="text-gray-600">{submission.breed} • {submission.age ?? "—"} years • {submission.gender ?? "—"}</p>
                                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                  <div className="flex items-center space-x-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>Submitted {submission.submittedAt ? new Date(submission.submittedAt).toLocaleDateString() : "—"}</span>
                                  </div>
                                  {submission.adoptionFee && (
                                    <div className="flex items-center space-x-1">
                                      <DollarSign className="w-4 h-4" />
                                      <span>${submission.adoptionFee}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              submission.status === "approved" ? "bg-green-100 text-green-800" :
                              submission.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                              "bg-red-100 text-red-800"
                            }`}>
                              {submission.status ? (submission.status.charAt(0).toUpperCase() + submission.status.slice(1)) : "Pending"}
                            </span>
                          </div>

                          <p className="text-gray-700 text-sm mb-4 line-clamp-2">{submission.description || "—"}</p>

                          <div className="flex justify-between items-center">
                            <div className="text-sm text-gray-500">
                              <span className="font-medium">Location:</span> {submission.city || submission.state || submission.location || "—"}
                            </div>
                            <button onClick={() => onViewPet(submission)} className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                              View Details
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ADOPTIONS */}
            {activeTab === "adoptions" && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Your Adoptions</h3>
                {adoptions.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No adoptions yet</h4>
                    <p className="text-gray-600">When you successfully adopt a pet, it will appear here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {adoptions.map((adoption, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                        <div className="flex space-x-4">
                          <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Heart className="w-8 h-8 text-gray-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{adoption.petName}</h4>
                            <p className="text-sm text-gray-600 mb-2">{adoption.breed} • {adoption.age} years old</p>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">
                                Adopted {adoption.adoptedAt ? new Date(adoption.adoptedAt).toLocaleDateString() : "—"}
                              </span>
                              <button className="text-teal-600 hover:text-teal-700 text-sm font-medium">
                                View
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MESSAGES */}
            {activeTab === "messages" && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Messages</h3>
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No messages yet</h4>
                  <p className="text-gray-600">Messages with shelters will appear here.</p>
                </div>
              </div>
            )}

            {/* PROFILE: shows current user + backend profiles table */}
            {activeTab === "profile" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Profile & Users</h3>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        placeholder="Search users…"
                        value={profilesFilter}
                        onChange={(e) => setProfilesFilter(e.target.value)}
                        className="pl-10 pr-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-300"
                      />
                      <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                    </div>
                    <button
                      onClick={async () => {
                        setLoadingProfiles(true);
                        setError(null);
                        try {
                          const profs =
                            typeof api.getProfiles === "function"
                              ? await api.getProfiles()
                              : typeof api.getUsers === "function"
                              ? await api.getUsers()
                              : [];
                          setProfiles(Array.isArray(profs) ? profs : profs.users || profs.profiles || []);
                        } catch (e) {
                          setError("Failed to refresh profiles.");
                        } finally {
                          setLoadingProfiles(false);
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-gray-100 text-sm"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                  <div className="flex items-start gap-6">
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="w-24 h-24 rounded-full object-cover border border-gray-200"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder-avatar.png";
                      }}
                    />

                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-2xl font-semibold text-gray-900">{fullName}</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {userType}
                            {org ? ` • ${org}` : ""}
                          </p>
                        </div>

                        <div className="space-x-2">
                          <button onClick={() => console.log("Edit profile clicked")} className="px-3 py-1 rounded-lg bg-white border text-sm">
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              localStorage.removeItem("token");
                              localStorage.removeItem("user");
                              window.location.reload();
                            }}
                            className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-sm"
                          >
                            Logout
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-start space-x-3">
                          <Mail className="w-5 h-5 text-gray-400 mt-1" />
                          <div>
                            <div className="text-xs text-gray-500">Email</div>
                            <div className="text-sm text-gray-700">{email}</div>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3">
                          <Phone className="w-5 h-5 text-gray-400 mt-1" />
                          <div>
                            <div className="text-xs text-gray-500">Phone</div>
                            <div className="text-sm text-gray-700">{phone}</div>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 sm:col-span-2">
                          <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                          <div>
                            <div className="text-xs text-gray-500">Address</div>
                            <div className="text-sm text-gray-700">{fullAddress}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profiles table */}
                <div className="overflow-x-auto">
                  {loadingProfiles ? (
                    <div className="text-center py-8">Loading users...</div>
                  ) : profiles.length === 0 ? (
                    <div className="text-center py-12">
                      <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h4 className="text-lg font-medium text-gray-900 mb-2">No users</h4>
                      <p className="text-gray-600">No profiles found.</p>
                    </div>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Email</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Phone</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Location</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {filteredProfiles.map((p, idx) => {
                          const name = p.fullName || p.name || `${p.firstName || ""} ${p.lastName || ""}`.trim() || "—";
                          const emailVal = p.email || "—";
                          const phoneVal = p.phone || p.contactNumber || "—";
                          const location = [p.city, p.state, p.zipCode].filter(Boolean).join(", ") || p.location || "—";

                          return (
                            <tr key={idx}>
                              <td className="px-4 py-3">
                                <div className="font-medium text-gray-900">{name}</div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-700">{emailVal}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{phoneVal}</td>
                              <td className="px-4 py-3 text-sm text-gray-700">{location}</td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      console.log("View profile", p);
                                      alert(JSON.stringify(p, null, 2));
                                    }}
                                    className="text-teal-600 hover:text-teal-700 text-sm font-medium"
                                  >
                                    View
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
