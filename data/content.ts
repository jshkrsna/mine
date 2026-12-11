// Content from Figma "Porto2.0". Edit here; layout reads from this file.

export type Skill = {
  name: string;
  src: string;
  /** Position + size in the Figma "Skill_Icon" group (frame lp-page2, 1440 wide) */
  x: number;
  y: number;
  w: number;
  h: number;
};

export const skills: Skill[] = [
  { name: "Express.js", src: "/images/skills/express.svg", x: 199, y: 683, w: 64, h: 64 },
  { name: "TypeScript", src: "/images/skills/typescript.svg", x: 311, y: 684, w: 64, h: 64 },
  { name: "JavaScript", src: "/images/skills/javascript.svg", x: 434, y: 684, w: 64, h: 64 },
  { name: "Laravel", src: "/images/skills/laravel.svg", x: 556, y: 684, w: 62, h: 64 },
  { name: "Python", src: "/images/skills/python.svg", x: 668, y: 684, w: 64, h: 64 },
  { name: "React", src: "/images/skills/react.svg", x: 782, y: 682, w: 65, h: 65 },
  { name: "Tailwind CSS", src: "/images/skills/tailwind.svg", x: 897, y: 684, w: 64, h: 64 },
  { name: "Next.js", src: "/images/skills/nextjs.svg", x: 1011, y: 684, w: 64, h: 64 },
  { name: "Node.js", src: "/images/skills/nodejs.svg", x: 1125, y: 687, w: 64, h: 64 },
  { name: "PostgreSQL", src: "/images/skills/postgres.png", x: 194, y: 778, w: 62, h: 64 },
  { name: "MySQL", src: "/images/skills/mysql.svg", x: 313, y: 777, w: 64, h: 64 },
  { name: "MongoDB", src: "/images/skills/mongodb.svg", x: 434, y: 779, w: 64, h: 64 },
  { name: "AWS", src: "/images/skills/aws.png", x: 480, y: 757, w: 212, h: 119 },
  { name: "Git", src: "/images/skills/git.svg", x: 668, y: 779, w: 64, h: 64 },
  { name: "Postman", src: "/images/skills/postman.svg", x: 783, y: 779, w: 64, h: 64 },
  { name: "Figma", src: "/images/skills/figma.svg", x: 897, y: 778, w: 64, h: 64 },
  { name: "PyTorch", src: "/images/skills/pytorch.svg", x: 1011, y: 779, w: 64, h: 64 },
  { name: "TensorFlow", src: "/images/skills/tensorflow.svg", x: 1125, y: 780, w: 64, h: 64 },
];

export const services = [
  { no: "01", title: ["Full-stack", "Website", "Application"] },
  { no: "02", title: ["Artificial", "Intelligence", "Integration"] },
  { no: "03", title: ["Software", "Development", "CI/CD"] },
];

export const stats = [
  { value: "3+", label: "Years Experience" },
  { value: "20+", label: "Project Completed" },
  { value: "20/7", label: "Support Available" },
];

export type Project = {
  no: string;
  category: string;
  name: string;
  summary: string;
  href?: string;
};

// Placeholder copy from Figma — replace summaries when projects launch.
export const projects: Project[] = [
  {
    no: "01",
    category: "AI Integration",
    name: "Aleph",
    summary: "Lifelong learner, actively improving through real-world projects and specialized programs.",
  },
  {
    no: "02",
    category: "Full-Stack Website",
    name: "SIPEGAS",
    summary: "Lifelong learner, actively improving through real-world projects and specialized programs.",
  },
  {
    no: "03",
    category: "Full-Stack Website",
    name: "Aleph",
    summary: "Lifelong learner, actively improving through real-world projects and specialized programs.",
  },
];

export const certifications = [
  "Getting Started of Deep Learning",
  "Disaster Risk Monitoring Using Satellite Imagery",
  "Data Science & Analytics",
  "The Python Programmer 2025",
  "Deep Learning Fundamentals",
];

export const education = [
  {
    period: "2025 - until now",
    school: "Universitas Ma Chung",
    program: "Information System",
    current: true,
  },
  {
    period: "2024 - 2025",
    school: "DBS Foundation 2025",
    program: "Machine Learning Engineer Trainee",
    current: false,
  },
  {
    period: "2022 - 2025",
    school: "SMKN 8 Malang",
    program: "Software Engineering",
    current: false,
  },
];
