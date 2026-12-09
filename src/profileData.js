export const EMAIL = 'hasanjo365@gmail.com';
export const GITHUB_USERNAME = 'HizbullahHasanIbrahim';
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;
export const WHATSAPP_DISPLAY = '0857-9976-9999';
export const WHATSAPP_URL = 'https://wa.me/6285799769999';
export const INSTAGRAM_HANDLE = '@hasan_h5n';
export const INSTAGRAM_URL = 'https://instagram.com/hasan_h5n';

export const socialChannels = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: WHATSAPP_DISPLAY,
    href: WHATSAPP_URL,
    ariaLabel: `Hubungi via WhatsApp di ${WHATSAPP_DISPLAY}`,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: INSTAGRAM_HANDLE,
    href: INSTAGRAM_URL,
    ariaLabel: `Kunjungi Instagram ${INSTAGRAM_HANDLE}`,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: `@${GITHUB_USERNAME}`,
    href: GITHUB_URL,
    ariaLabel: `Buka profil GitHub @${GITHUB_USERNAME}`,
  },
];

export const profile = {
  brand: 'HIZHI',
  displayWord: 'HIZHI',
  firstName: 'Hizbullah Hasan',
  lastName: 'Ibrahim',
  initials: 'HIZHI',
  tagline: 'Front-End Web Developer',
  summary:
    'Membangun antarmuka web responsif dengan React, Next.js, dan Three.js—dari ruang kerja kolaboratif hingga simulasi 3D interaktif.',
  location: 'Yogyakarta, Indonesia',
  photoUrl: '/fotoku/fotoku.webp',
  email: EMAIL,
  githubUsername: GITHUB_USERNAME,
  github: GITHUB_URL,
  whatsapp: WHATSAPP_URL,
  whatsappDisplay: WHATSAPP_DISPLAY,
  instagram: INSTAGRAM_URL,
  instagramHandle: INSTAGRAM_HANDLE,
};

export const skillCategories = [
  'Semua',
  'Front-End & UI',
  'Back-End & DB',
  'Desain & Tools',
];

export const coreSkills = [
  'React',
  'Next.js',
  'TypeScript',
  'Tailwind CSS',
  'Three.js',
  'Laravel',
];

export const skills = [
  { name: 'HTML5', category: 'Front-End & UI' },
  { name: 'CSS3', category: 'Front-End & UI' },
  { name: 'JavaScript', category: 'Front-End & UI' },
  { name: 'TypeScript', category: 'Front-End & UI' },
  { name: 'Tailwind CSS', category: 'Front-End & UI' },
  { name: 'React', category: 'Front-End & UI' },
  { name: 'Next.js', category: 'Front-End & UI' },
  { name: 'Three.js', category: 'Front-End & UI' },
  { name: 'Vite', category: 'Front-End & UI' },
  { name: 'Astro', category: 'Front-End & UI' },
  { name: 'PHP', category: 'Back-End & DB' },
  { name: 'Laravel', category: 'Back-End & DB' },
  { name: 'Node.js', category: 'Back-End & DB' },
  { name: 'MySQL', category: 'Back-End & DB' },
  { name: 'Figma', category: 'Desain & Tools' },
  { name: 'Git', category: 'Desain & Tools' },
];
