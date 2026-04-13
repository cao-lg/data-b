import { create } from 'zustand';
import { Course, CourseLesson } from '../types/course';

// 模拟课程数据
const mockCourses: Course[] = [
  {
    id: '1',
    title: 'React 基础教程',
    description: '从入门到精通 React 开发，掌握现代前端开发技术',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=React%20course%20cover%20image%2C%20modern%20design%2C%20blue%20theme&image_size=landscape_16_9',
    duration: '10 小时',
    level: 'beginner',
    progress: 30,
    modules: [
      {
        id: '1-1',
        title: 'React 简介',
        lessons: [
          {
            id: '1-1-1',
            title: '什么是 React',
            content: 'React 是一个用于构建用户界面的 JavaScript 库，由 Facebook 开发和维护。它允许开发者创建可复用的 UI 组件，并通过声明式的方式构建用户界面。',
            codeExample: 'import React from \'react\';\nimport ReactDOM from \'react-dom\';\n\nfunction App() {\n  return <h1>Hello, React!</h1>;\n}\n\nReactDOM.render(<App />, document.getElementById(\'root\'));',
            summary: 'React 是一个用于构建用户界面的 JavaScript 库，特点是组件化、声明式和高效。',
            completed: true
          },
          {
            id: '1-1-2',
            title: 'React 组件',
            content: 'React 组件是构建 React 应用的基本单位，每个组件都是一个独立的、可复用的代码块。',
            codeExample: 'function Welcome(props) {\n  return <h1>Hello, {props.name}!</h1>;\n}\n\nfunction App() {\n  return <Welcome name="React" />;\n}',
            summary: 'React 组件可以是函数组件或类组件，通过 props 传递数据。',
            completed: true
          },
          {
            id: '1-1-3',
            title: 'JSX 语法',
            content: 'JSX 是一种 JavaScript 的语法扩展，看起来像模板语言，但它具有 JavaScript 的全部功能。',
            codeExample: 'const element = <h1>Hello, world!</h1>;\nconst name = \'John\';\nconst element2 = <h1>Hello, {name}!</h1>;',
            summary: 'JSX 允许在 JavaScript 中编写 HTML 结构，是 React 的核心特性之一。',
            completed: false
          }
        ]
      },
      {
        id: '1-2',
        title: 'React 状态管理',
        lessons: [
          {
            id: '1-2-1',
            title: 'useState Hook',
            content: 'useState 是 React 中最基本的 Hook，用于在函数组件中添加状态。',
            codeExample: 'import React, { useState } from \'react\';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  return (\n    <div>\n      <p>You clicked {count} times</p>\n      <button onClick={() => setCount(count + 1)}>\n        Click me\n      </button>\n    </div>\n  );\n}',
            summary: 'useState Hook 允许在函数组件中添加和管理状态，返回一个状态变量和更新函数。',
            completed: false
          },
          {
            id: '1-2-2',
            title: 'useEffect Hook',
            content: 'useEffect Hook 用于在组件挂载、更新或卸载时执行副作用操作。',
            codeExample: 'import React, { useState, useEffect } from \'react\';\n\nfunction Example() {\n  const [count, setCount] = useState(0);\n  \n  useEffect(() => {\n    document.title = `You clicked ${count} times`;\n  });\n  \n  return (\n    <div>\n      <p>You clicked {count} times</p>\n      <button onClick={() => setCount(count + 1)}>\n        Click me\n      </button>\n    </div>\n  );\n}',
            summary: 'useEffect Hook 用于处理组件的副作用，如数据获取、订阅或手动修改 DOM。',
            completed: false
          }
        ]
      }
    ]
  },
  {
    id: '2',
    title: 'TypeScript 进阶',
    description: '深入学习 TypeScript 高级特性，提升代码质量和开发效率',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TypeScript%20course%20cover%20image%2C%20modern%20design%2C%20blue%20and%20yellow%20theme&image_size=landscape_16_9',
    duration: '8 小时',
    level: 'intermediate',
    progress: 0,
    modules: [
      {
        id: '2-1',
        title: 'TypeScript 类型系统',
        lessons: [
          {
            id: '2-1-1',
            title: '高级类型',
            content: 'TypeScript 提供了丰富的高级类型特性，如联合类型、交叉类型、泛型等。',
            codeExample: '// 联合类型\ntype Status = \'active\' | \'inactive\' | \'pending\';\n\n// 交叉类型\ntype Person = { name: string };\ntype Employee = { employeeId: number };\ntype EmployeePerson = Person & Employee;\n\n// 泛型\nfunction identity<T>(arg: T): T {\n  return arg;\n}',
            summary: 'TypeScript 的高级类型系统允许开发者创建更灵活、更安全的类型定义。',
            completed: false
          },
          {
            id: '2-1-2',
            title: '类型守卫',
            content: '类型守卫是一种运行时检查，用于确定变量的类型。',
            codeExample: 'function isString(value: unknown): value is string {\n  return typeof value === \'string\';\n}\n\nfunction processValue(value: unknown) {\n  if (isString(value)) {\n    // 这里 value 被推断为 string 类型\n    console.log(value.toUpperCase());\n  }\n}',
            summary: '类型守卫可以帮助 TypeScript 编译器在运行时确定变量的类型，提高类型安全性。',
            completed: false
          }
        ]
      }
    ]
  },
  {
    id: '3',
    title: 'Node.js 后端开发',
    description: '学习 Node.js 核心概念和实践，构建高性能后端服务',
    coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Node.js%20course%20cover%20image%2C%20modern%20design%2C%20green%20theme&image_size=landscape_16_9',
    duration: '12 小时',
    level: 'advanced',
    progress: 0,
    modules: [
      {
        id: '3-1',
        title: 'Node.js 基础',
        lessons: [
          {
            id: '3-1-1',
            title: 'Node.js 简介',
            content: 'Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时，用于构建服务器端应用。',
            codeExample: 'const http = require(\'http\');\n\nconst server = http.createServer((req, res) => {\n  res.statusCode = 200;\n  res.setHeader(\'Content-Type\', \'text/plain\');\n  res.end(\'Hello, World!\');\n});\n\nserver.listen(3000, \'127.0.0.1\', () => {\n  console.log(\'Server running at http://127.0.0.1:3000/\');\n});',
            summary: 'Node.js 允许使用 JavaScript 构建服务器端应用，具有事件驱动、非阻塞 I/O 的特点。',
            completed: false
          }
        ]
      }
    ]
  }
];

interface CourseState {
  courses: Course[];
  selectedCourse: Course | null;
  selectedLesson: CourseLesson | null;
  
  // Actions
  selectCourse: (courseId: string) => void;
  selectLesson: (lessonId: string) => void;
  toggleLessonComplete: (lessonId: string) => void;
  updateCourseProgress: (courseId: string) => void;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: mockCourses,
  selectedCourse: null,
  selectedLesson: null,
  
  selectCourse: (courseId) => {
    const course = get().courses.find(c => c.id === courseId) || null;
    set({ selectedCourse: course, selectedLesson: null });
  },
  
  selectLesson: (lessonId) => {
    const { selectedCourse } = get();
    if (!selectedCourse) return;
    
    let selectedLesson: CourseLesson | null = null;
    for (const module of selectedCourse.modules) {
      const lesson = module.lessons.find(l => l.id === lessonId);
      if (lesson) {
        selectedLesson = lesson;
        break;
      }
    }
    
    set({ selectedLesson });
  },
  
  toggleLessonComplete: (lessonId) => {
    const { courses, selectedCourse } = get();
    if (!selectedCourse) return;
    
    const updatedCourses = courses.map(course => {
      if (course.id === selectedCourse.id) {
        const updatedModules = course.modules.map(module => ({
          ...module,
          lessons: module.lessons.map(lesson => {
            if (lesson.id === lessonId) {
              return { ...lesson, completed: !lesson.completed };
            }
            return lesson;
          })
        }));
        
        const updatedCourse = { ...course, modules: updatedModules };
        // 更新进度
        const totalLessons = updatedCourse.modules.reduce((sum, module) => sum + module.lessons.length, 0);
        const completedLessons = updatedCourse.modules.reduce((sum, module) => {
          return sum + module.lessons.filter(lesson => lesson.completed).length;
        }, 0);
        const progress = Math.round((completedLessons / totalLessons) * 100);
        
        return { ...updatedCourse, progress };
      }
      return course;
    });
    
    set({ courses: updatedCourses });
    // 更新当前选中的课程
    const updatedSelectedCourse = updatedCourses.find(c => c.id === selectedCourse.id) || null;
    set({ selectedCourse: updatedSelectedCourse });
  },
  
  updateCourseProgress: (courseId) => {
    const { courses } = get();
    const updatedCourses = courses.map(course => {
      if (course.id === courseId) {
        const totalLessons = course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
        const completedLessons = course.modules.reduce((sum, module) => {
          return sum + module.lessons.filter(lesson => lesson.completed).length;
        }, 0);
        const progress = Math.round((completedLessons / totalLessons) * 100);
        return { ...course, progress };
      }
      return course;
    });
    set({ courses: updatedCourses });
  }
}));
