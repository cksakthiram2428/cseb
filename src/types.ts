export type ShowcaseCategory = 'Software' | 'Hardware' | 'Startup';

export interface StudentProject {
  id: string;
  title: string;
  tagline: string;
  category: 'AI/ML' | 'Robotics' | 'Cloud/DevOps' | 'Quantum' | 'CyberSecurity' | 'BioTech';
  showcaseCategory?: ShowcaseCategory;
  status?: string;
  teamMembers?: string[];
  description: string;
  technologies: string[];
  metrics: string;
  githubUrl: string;
  demoUrl: string;
  imageUrl: string;
  aiSummary?: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  avatarUrl: string;
  gpa: number;
  honors: string[];
  bio: string;
  project: StudentProject;
  futurePlans: string;
}

export interface Achievement {
  id: string;
  title: string;
  studentName: string;
  category: string;
  date: string;
  description: string;
  iconName: string;
}
