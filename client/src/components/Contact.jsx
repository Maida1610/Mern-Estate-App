import { useEffect, useState } from "react";

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState("");
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetch(`${API}/api/user/${listing.userRef}`, { credentials: "include" })
      .then((r) => r.json())
      .then(setLandlord)
      .catch(console.log);
  }, [listing.userRef]);

  if (!landlord || landlord.success === false) return null;
  const mail = `mailto:${landlord.email}?subject=${encodeURIComponent("Regarding " + listing.name)}&body=${encodeURIComponent(message)}`;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">Message <b>{landlord.username}</b> about <b>{listing.name}</b></p>
      <textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your message..." className="input" />
      <a href={mail} className="btn-primary">Send message by email</a>
    </div>
  );
}
