const STORAGE_KEY = "library_user_profile";

const DEFAULT_PROFILE = {
  name: "Student User",
  email: "student@library.edu",
  role: "Student",
  bio: "",
};

function loadProfile() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === "string" ? parsed.name : DEFAULT_PROFILE.name,
      email: typeof parsed.email === "string" ? parsed.email : DEFAULT_PROFILE.email,
      role: typeof parsed.role === "string" ? parsed.role : DEFAULT_PROFILE.role,
      bio: typeof parsed.bio === "string" ? parsed.bio : DEFAULT_PROFILE.bio,
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function saveProfile(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export default function ProfilePage() {
  let currentProfile = loadProfile();
  let statusMessage = "";

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const nameInput = form.elements.namedItem("profileName");
    const emailInput = form.elements.namedItem("profileEmail");
    const bioInput = form.elements.namedItem("profileBio");
    const statusEl = form.querySelector("[data-profile-status]");

    const nextName = nameInput ? String(nameInput.value).trim() : "";
    const nextEmail = emailInput ? String(emailInput.value).trim() : "";
    const nextBio = bioInput ? String(bioInput.value).trim() : "";

    if (!nextName || !nextEmail) {
      statusMessage = "Please enter both name and email.";
      if (statusEl) statusEl.textContent = statusMessage;
      return;
    }

    currentProfile = {
      ...currentProfile,
      name: nextName,
      email: nextEmail,
      bio: nextBio,
    };

    const saved = saveProfile(currentProfile);
    statusMessage = saved
      ? "Profile saved successfully."
      : "Could not save profile to browser storage.";

    if (statusEl) statusEl.textContent = statusMessage;
  }

  return (
    <section aria-label="User Profile">
      <h2>My Profile</h2>
      <p>Role: {currentProfile.role}</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="profile-name">Full Name</label>
          <input
            id="profile-name"
            name="profileName"
            type="text"
            defaultValue={currentProfile.name}
          />
        </div>

        <div>
          <label htmlFor="profile-email">Email Address</label>
          <input
            id="profile-email"
            name="profileEmail"
            type="email"
            defaultValue={currentProfile.email}
          />
        </div>

        <div>
          <label htmlFor="profile-bio">Bio</label>
          <textarea
            id="profile-bio"
            name="profileBio"
            rows="3"
            defaultValue={currentProfile.bio}
          />
        </div>

        <button type="submit">Save Profile</button>
      </form>

      <p data-profile-status>{statusMessage}</p>
    </section>
  );
}