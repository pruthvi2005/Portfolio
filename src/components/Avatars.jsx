import React from 'react';

/**
 * Shared editorial portrait renderer with crisp high-DPI scaling,
 * dark-mode seamless black-background blending, and gentle edge fading.
 */
function AvatarPhoto({ src, alt, size, className = '', radius = '1.25rem' }) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        objectPosition: 'center center',
        display: 'block',
        borderRadius: radius,
        mixBlendMode: 'var(--hero-avatar-blend, lighten)',
        WebkitMaskImage:
          'linear-gradient(to bottom, black 82%, transparent 100%)',
        maskImage:
          'linear-gradient(to bottom, black 82%, transparent 100%)',
      }}
    />
  );
}

export function HeroLaptopAvatar({ className = '', size = 340 }) {
  return (
    <AvatarPhoto
      src="/avatars/hero-laptop.png"
      alt="Illustrated portrait typing on a laptop"
      size={size}
      className={className}
      radius="1.75rem"
    />
  );
}

export function AboutWaveAvatar({ size = 136 }) {
  return (
    <AvatarPhoto
      src="/avatars/about-wave.jpg"
      alt="Illustrated portrait waving"
      size={size}
    />
  );
}

export function ContactEnvelopeAvatar({ size = 136 }) {
  return (
    <AvatarPhoto
      src="/avatars/contact-envelope.jpg"
      alt="Illustrated portrait holding an envelope"
      size={size}
    />
  );
}

export function GrowthChartAvatar({ size = 148 }) {
  return (
    <AvatarPhoto
      src="/avatars/growth-chart.png"
      alt="Illustrated portrait leaning on a growth chart"
      size={size}
    />
  );
}

export function ProjectsPointAvatar({ size = 136 }) {
  return (
    <AvatarPhoto
      src="/avatars/projects-point.jpg"
      alt="Illustrated portrait pointing toward shipped projects"
      size={size}
    />
  );
}

export function SkillsToolsAvatar({ size = 136 }) {
  return (
    <AvatarPhoto
      src="/avatars/skills-tools.jpg"
      alt="Illustrated portrait with wrench and gears"
      size={size}
    />
  );
}

export function BookAvatar({ size = 136 }) {
  return (
    <AvatarPhoto
      src="/avatars/beyond-trophy.jpg"
      alt="Illustrated portrait holding a trophy"
      size={size}
    />
  );
}

export function MoodMiniAvatar({ mood = 'laptop' }) {
  const badges = {
    sleep: { bg: '#1c1d24', emoji: '😴' },
    coffee: { bg: '#1e241f', emoji: '☕' },
    laptop: { bg: '#251d1a', emoji: '💻' },
    wave: { bg: '#231f1b', emoji: '🍽️' },
    headphones: { bg: '#1d1f29', emoji: '🎧' },
  };
  const cfg = badges[mood] || badges.laptop;

  return (
    <div
      style={{
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: cfg.bg,
        border: '1px solid var(--border-strong)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1rem',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      {cfg.emoji}
    </div>
  );
}
