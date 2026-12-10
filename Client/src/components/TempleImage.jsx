import { useState } from 'react';
import { resolveImageUrl } from '../utils/formatters';

export default function TempleImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  const resolved = failed ? '/temple-fallback.svg' : resolveImageUrl(src);

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
