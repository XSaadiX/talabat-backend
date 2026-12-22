import { useState } from "react";

// Food photo. Shows the first letter of the name when there is no photo or it fails to load.
export default function Photo({ src, name, className }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className={`photo-placeholder ${className}`} aria-hidden="true">{name.charAt(0)}</div>;
  }
  return <img src={src} alt={name} className={className} loading="lazy" onError={() => setFailed(true)} />;
}
