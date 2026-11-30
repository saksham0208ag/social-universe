
import { useEffect, useRef, useState } from "react";

import {
  UserCircle,
  MapPin,
  Award,
  Users,
  Camera,
  Compass,
  Heart,
  RefreshCw,
  Pencil,
  X,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

import API from "../services/api";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    city: "",
    interests: [],
  });

  const [newInterest, setNewInterest] = useState("");

  const fileInputRef = useRef(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const photoBusy = uploadingPhoto || removingPhoto;

  // Fetch profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/auth/me");
      setProfile(response.data.user);
    } catch (err) {
      console.error("Profile loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your Social Passport."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Edit profile
  const handleEdit = () => {
    setFormData({
      name: profile.name || "",
      bio: profile.bio || "",
      city: profile.city || "",
      interests: profile.interests || [],
    });

    setIsEditing(true);
    setSuccess("");
    setError("");
  };

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add interest
  const handleAddInterest = () => {
    const interest = newInterest.trim();

    if (!interest) return;

    if (formData.interests.length >= 20) {
      setError("You can add a maximum of 20 interests.");
      return;
    }

    if (
      formData.interests.some(
        (item) => item.toLowerCase() === interest.toLowerCase()
      )
    ) {
      setNewInterest("");
      return;
    }

    setFormData((previous) => ({
      ...previous,
      interests: [...previous.interests, interest],
    }));

    setNewInterest("");
    setError("");
  };

  // Remove interest
  const handleRemoveInterest = (interestToRemove) => {
    setFormData((previous) => ({
      ...previous,
      interests: previous.interests.filter(
        (interest) => interest !== interestToRemove
      ),
    }));
  };

  // Save profile
  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await API.put("/auth/me", {
        name: formData.name,
        bio: formData.bio,
        city: formData.city,
        interests: formData.interests,
      });

      setProfile((previous) => ({
        ...previous,
        ...response.data.user,
      }));

      setIsEditing(false);
      setSuccess("Your Social Passport has been updated!");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open file selector
  const handlePhotoClick = () => {
    if (!photoBusy) {
      fileInputRef.current?.click();
    }
  };

  // Upload profile photo
  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhotoError("Please select a JPEG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Image must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    try {
      setUploadingPhoto(true);

      const uploadData = new FormData();
      uploadData.append("profilePhoto", file);

      const response = await API.post(
        "/profile/photo",
        uploadData
      );

      const profileResponse = await API.get("/auth/me");

      setProfile(profileResponse.data.user);

      setSuccess(
        response.data.message ||
          "Profile photo updated successfully!"
      );
    } catch (err) {
      console.error("Photo upload error:", err);

      setPhotoError(
        err.response?.data?.message ||
          "Unable to upload your profile photo."
      );
    } finally {
      setUploadingPhoto(false);
      event.target.value = "";
    }
  };

  // Remove profile photo
  const handleRemovePhoto = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    try {
      setRemovingPhoto(true);
      setPhotoError("");
      setSuccess("");

      const response = await API.delete("/profile/photo");

      const profileResponse = await API.get("/auth/me");

      setProfile(profileResponse.data.user);

      setSuccess(
        response.data.message ||
          "Profile photo removed successfully!"
      );
    } catch (err) {
      console.error("Photo removal error:", err);

      setPhotoError(
        err.response?.data?.message ||
          "Unable to remove your profile photo."
      );
    } finally {
      setRemovingPhoto(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white">
        <RefreshCw
          className="animate-spin text-violet-500"
          size={32}
        />
      </div>
    );
  }

  // Error screen
  if (error && !profile) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center gap-4">
        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchProfile}
          className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) return null;

  // Build image URL with cache-busting parameter
  const photoUrl = profile.profileImage
    ? `http://localhost:5000${profile.profileImage}?v=${encodeURIComponent(
        profile.profileImage
      )}`
    : "";

  return (
    <div className="min-h-screen bg-[#09090b] text-white px-4 py-10">
      <div className="max-w-5xl mx-auto">

        {/* Heading */}
        <div className="mb-8">
          <p className="text-violet-400 text-sm font-semibold tracking-widest uppercase">
            Your identity
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            Social Passport
          </h1>

          <p className="text-gray-400 mt-2">
            Your interests, experiences and connections in one place.
          </p>
        </div>

        {/* Success message */}
        {success && (
          <div className="mb-5 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400">
            {success}
          </div>
        )}

        {/* General error */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            {error}
          </div>
        )}

        {/* Profile card */}
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-6 md:p-8">

          <div className="flex flex-col md:flex-row gap-7 items-center md:items-start">

            {/* Profile photo */}
            <div className="flex flex-col items-center gap-3 shrink-0">

              <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-violet-500/40 bg-violet-500/10 flex items-center justify-center">

                {photoUrl ? (
                  <img
                    key={profile.profileImage}
                    src={photoUrl}
                    alt="Your profile"
                    className="w-full h-full object-cover"
                    onError={(event) => {
                      console.error(
                        "Profile image failed to load:",
                        event.target.src
                      );
                    }}
                  />
                ) : (
                  <UserCircle
                    size={100}
                    className="text-violet-400"
                  />
                )}

                {photoBusy && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                    <RefreshCw
                      className="animate-spin text-white"
                      size={28}
                    />
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
                disabled={photoBusy}
              />

              <button
                type="button"
                onClick={handlePhotoClick}
                disabled={photoBusy}
                className="flex items-center gap-2 text-sm text-violet-300 hover:text-white transition disabled:opacity-50"
              >
                {uploadingPhoto ? (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Camera size={16} />
                )}

                {uploadingPhoto
                  ? "Uploading..."
                  : profile.profileImage
                    ? "Change photo"
                    : "Upload photo"}
              </button>

              {profile.profileImage && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={photoBusy}
                  className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition disabled:opacity-50"
                >
                  {removingPhoto ? (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={16} />
                  )}

                  {removingPhoto ? "Removing..." : "Remove photo"}
                </button>
              )}

              <p className="text-xs text-gray-500">
                JPEG, PNG or WebP · Max 2 MB
              </p>

              {photoError && (
                <p className="text-xs text-red-400 text-center max-w-40">
                  {photoError}
                </p>
              )}
            </div>

            {/* Profile information */}
            <div className="flex-1 text-center md:text-left w-full">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                <div>
                  <h2 className="text-2xl font-bold">
                    {profile.name}
                  </h2>

                  <p className="text-violet-400 mt-1">
                    @{profile.username}
                  </p>
                </div>

                <button
                  onClick={handleEdit}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 transition"
                >
                  <Pencil size={16} />
                  Edit Social Passport
                </button>
              </div>

              <p className="text-gray-300 mt-5 leading-relaxed">
                {profile.bio || "Add a little introduction about yourself."}
              </p>

              {profile.city && (
                <div className="flex items-center justify-center md:justify-start gap-2 text-gray-400 mt-4">
                  <MapPin size={16} />
                  {profile.city}
                </div>
              )}

              {/* Interests */}
              <div className="mt-6">
                <h3 className="text-sm text-gray-400 mb-3">
                  YOUR INTERESTS
                </h3>

                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  {profile.interests?.length > 0 ? (
                    profile.interests.map((interest) => (
                      <span
                        key={interest}
                        className="px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm"
                      >
                        {interest}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">
                      No interests added yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit form */}
        {isEditing && (
          <div className="mt-6 bg-white/[0.04] border border-violet-500/30 rounded-3xl p-6 md:p-8">

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                Edit your Social Passport
              </h2>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Display name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={60}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  About you
                </label>

                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  maxLength={250}
                  rows={4}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 resize-none"
                  placeholder="Tell people a little about yourself..."
                />

                <p className="text-xs text-gray-500 text-right mt-1">
                  {formData.bio.length}/250
                </p>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Interests
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInterest}
                    onChange={(event) =>
                      setNewInterest(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddInterest();
                      }
                    }}
                    placeholder="Add an interest..."
                    className="flex-1 min-w-0 bg-black/30 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
                  />

                  <button
                    type="button"
                    onClick={handleAddInterest}
                    className="px-4 rounded-xl bg-violet-600 hover:bg-violet-500"
                  >
                    <Plus size={20} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  {formData.interests.map((interest) => (
                    <span
                      key={interest}
                      className="flex items-center gap-2 px-3 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm"
                    >
                      {interest}

                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveInterest(interest)
                        }
                        className="hover:text-red-400"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  Maximum 20 interests.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Social Passport modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5">
            <Users className="text-violet-400 mb-3" size={25} />
            <h3 className="font-semibold">Connections</h3>
            <p className="text-gray-500 text-sm mt-1">
              Your social network
            </p>
            <p className="text-xs text-violet-400 mt-3">
              Coming soon
            </p>
          </div>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5">
            <Award className="text-amber-400 mb-3" size={25} />
            <h3 className="font-semibold">Social Karma</h3>
            <p className="text-gray-500 text-sm mt-1">
              Your contributions
            </p>
            <p className="text-xs text-violet-400 mt-3">
              Coming soon
            </p>
          </div>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5">
            <Heart className="text-pink-400 mb-3" size={25} />
            <h3 className="font-semibold">Memories</h3>
            <p className="text-gray-500 text-sm mt-1">
              Moments worth keeping
            </p>
            <p className="text-xs text-violet-400 mt-3">
              Coming soon
            </p>
          </div>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5">
            <Compass className="text-emerald-400 mb-3" size={25} />
            <h3 className="font-semibold">Experiences</h3>
            <p className="text-gray-500 text-sm mt-1">
              Your adventures
            </p>
            <p className="text-xs text-violet-400 mt-3">
              Coming soon
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Profile;
