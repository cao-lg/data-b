export interface Course {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  progress: number;
  modules: CourseModule[];
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseLesson {
  id: string;
  title: string;
  content: string;
  codeExample: string;
  summary: string;
  completed: boolean;
}
