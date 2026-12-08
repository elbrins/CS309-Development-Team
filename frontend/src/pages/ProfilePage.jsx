import { useEffect, useState } from "react";
import { LoadingBox, EmptyBox, ErrorBox } from "../components/UIStatus";

const DEFAULT_USER = {
  name: "Student User",
  email: "student@library.edu",
  role: "Student",
};

export default function ProfilePage() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("library_user");
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("library_user", JSON.stringify(user));
  }, [user]);

  function handleSave(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!name.trim() || !email.trim()) {
      setLoading(false);
      setMessage("Please enter both name and email.");
      return;
    }

    const updated = { ...user, name: name.trim(), email: email.trim() };
    setUser(updated);
    setMessage("Profile updated successfully.");
    setLoading(false);
  }

  if (loading) {
    return (
        <LoadingBox
            title="Saving profile..."
            description="Please wait while updating your profile."
        />
    );
  }

  if (error) {
    return <ErrorBox title="Something went wrong" description={error} />;
  }

  if (!user) {
    return (
        <EmptyBox
            title="No profile found"
            description="User profile data is unavailable."
        />
    );
  }

  return (
      <div>
        <h2>My Profile</h2>
        <p>Role: {user.role}</p>

        <form onSubmit={handleSave}>
          <div>
            <label>Name: </label>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label>Email: </label>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit">Save</button>
        </form>

        {message && <p>{message}</p>}
      </div>
  );
}