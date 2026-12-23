import { useState } from 'react';
import { ProjectItem } from '../types';

interface ProjectVisualProps {
  project: ProjectItem;
  className?: string;
}

/**
 * Renders generated editorial photography with styled fallback, or a crisp
 * geometric SVG composition for the Machine Learning Practice entry.
 */
export function ProjectVisual({ project, className = '' }: ProjectVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.visualType === 'svg-ml' || imgFailed || !project.image) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111318] ${className}`}
        role="img"
        aria-label={project.imageAlt}
      >
        <div className="texture-dots-dark absolute inset-0" />
        <svg
          viewBox="0 0 600 450"
          className="relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          {/* Decision contour ellipses */}
          <ellipse
            cx="215"
            cy="240"
            rx="155"
            ry="118"
            stroke="#0F766E"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <ellipse
            cx="215"
            cy="240"
            rx="104"
            ry="76"
            stroke="#0F766E"
            strokeOpacity="0.7"
            strokeWidth="1.2"
          />
          <ellipse
            cx="215"
            cy="240"
            rx="54"
            ry="40"
            fill="#0F766E"
            fillOpacity="0.16"
            stroke="#0F766E"
            strokeWidth="1.2"
          />

          <ellipse
            cx="395"
            cy="190"
            rx="132"
            ry="102"
            stroke="#F59E0B"
            strokeOpacity="0.38"
            strokeWidth="1.2"
          />
          <ellipse
            cx="395"
            cy="190"
            rx="80"
            ry="60"
            fill="#F59E0B"
            fillOpacity="0.1"
            stroke="#F59E0B"
            strokeOpacity="0.7"
            strokeWidth="1.2"
          />

          {/* Smooth separating boundary */}
          <path
            d="M 120 390 C 235 300, 325 220, 445 62"
            stroke="#F3F0E8"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Coordinate hairlines */}
          <line x1="60" y1="390" x2="540" y2="390" stroke="#F3F0E8" strokeOpacity="0.18" />
          <line x1="60" y1="70" x2="60" y2="390" stroke="#F3F0E8" strokeOpacity="0.18" />

          {/* Cluster A points */}
          {[
            [175, 225],
            [210, 260],
            [238, 220],
            [192, 248],
            [225, 200],
            [158, 265],
            [252, 258],
            [180, 195],
            [205, 232],
            [140, 228],
          ].map(([cx, cy], idx) => (
            <circle
              key={`a-${idx}`}
              cx={cx}
              cy={cy}
              r={idx % 3 === 0 ? 5.5 : 4}
              fill="#0F766E"
            />
          ))}

          {/* Cluster B points */}
          {[
            [362, 175],
            [405, 195],
            [432, 168],
            [385, 212],
            [420, 218],
            [355, 148],
            [448, 198],
            [390, 160],
          ].map(([cx, cy], idx) => (
            <circle
              key={`b-${idx}`}
              cx={cx}
              cy={cy}
              r={idx % 2 === 0 ? 5 : 3.5}
              fill="#F59E0B"
            />
          ))}

          {/* Boundary outliers */}
          <circle cx="305" cy="218" r="5" fill="#E8795A" />
          <circle cx="292" cy="272" r="4" fill="#E8795A" fillOpacity="0.85" />
          <circle cx="332" cy="145" r="4.5" fill="#E8795A" fillOpacity="0.8" />

          {/* Small subtle axis symbols */}
          <text
            x="528"
            y="408"
            fill="#F3F0E8"
            fillOpacity="0.45"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="11"
          >
            x₁
          </text>
          <text
            x="44"
            y="78"
            fill="#F3F0E8"
            fillOpacity="0.45"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="11"
          >
            x₂
          </text>
          <text
            x="456"
            y="72"
            fill="#F3F0E8"
            fillOpacity="0.48"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="11"
          >
            f(x) = 0
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#181B22] ${className}`}>
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}
