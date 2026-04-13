import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCourseStore } from '../store/courseStore';
import Editor from '@monaco-editor/react';

const CourseDetail: React.FC = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  const { 
    selectCourse, 
    selectLesson, 
    toggleLessonComplete, 
    selectedCourse, 
    selectedLesson 
  } = useCourseStore();

  useEffect(() => {
    if (courseId) {
      selectCourse(courseId);
    }
  }, [courseId, selectCourse]);

  useEffect(() => {
    if (lessonId && selectedCourse) {
      selectLesson(lessonId);
    } else if (selectedCourse && selectedCourse.modules.length > 0 && selectedCourse.modules[0].lessons.length > 0) {
      // 如果没有指定 lessonId，默认选择第一个课时
      const firstLessonId = selectedCourse.modules[0].lessons[0].id;
      navigate(`/courses/${courseId}/${firstLessonId}`);
    }
  }, [lessonId, selectedCourse, selectLesson, courseId, navigate]);

  if (!selectedCourse) {
    return <div className="flex justify-center items-center h-64">加载中...</div>;
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalLessons = selectedCourse.modules.reduce((sum, module) => sum + module.lessons.length, 0);
  const completedLessons = selectedCourse.modules.reduce((sum, module) => {
    return sum + module.lessons.filter(lesson => lesson.completed).length;
  }, 0);

  return (
    <div className="space-y-8">
      {/* 课程头部信息 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="md:col-span-1">
            <img 
              src={selectedCourse.coverImage} 
              alt={selectedCourse.title} 
              className="w-full h-64 object-cover"
            />
          </div>
          <div className="md:col-span-2 p-6">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-2xl font-bold">{selectedCourse.title}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelColor(selectedCourse.level)}`}>
                {selectedCourse.level === 'beginner' ? '初级' : selectedCourse.level === 'intermediate' ? '中级' : '高级'}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">{selectedCourse.description}</p>
            <div className="flex flex-wrap gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">时长:</span>
                <span className="ml-2">{selectedCourse.duration}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">课时:</span>
                <span className="ml-2">{totalLessons}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">已完成:</span>
                <span className="ml-2">{completedLessons}/{totalLessons}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm mb-1">
                <span>学习进度</span>
                <span>{selectedCourse.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${selectedCourse.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 课程内容 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 左侧课程大纲 */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sticky top-4">
            <h2 className="text-lg font-bold mb-4">课程大纲</h2>
            <div className="space-y-4">
              {selectedCourse.modules.map((module) => (
                <div key={module.id} className="space-y-2">
                  <h3 className="font-medium text-gray-700 dark:text-gray-300">{module.title}</h3>
                  <ul className="space-y-1 pl-4">
                    {module.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <Link 
                          to={`/courses/${courseId}/${lesson.id}`}
                          className={`block py-2 px-3 rounded-md text-sm transition-colors ${selectedLesson?.id === lesson.id ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{lesson.title}</span>
                            <button 
                              onClick={(e) => {
                                e.preventDefault();
                                toggleLessonComplete(lesson.id);
                              }}
                              className={`flex-shrink-0 w-5 h-5 rounded-full border ${lesson.completed ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300 dark:border-gray-600'}`}
                            >
                              {lesson.completed && '✓'}
                            </button>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧课程内容 */}
        <div className="lg:col-span-3">
          {selectedLesson ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">{selectedLesson.title}</h2>
              
              {/* 知识点精讲 */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">知识点精讲</h3>
                <div className="prose dark:prose-invert max-w-none">
                  <p>{selectedLesson.content}</p>
                </div>
              </div>
              
              {/* 示例代码 */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">示例代码</h3>
                <div className="rounded-md overflow-hidden border border-gray-200 dark:border-gray-700">
                  <Editor
                    height="300px"
                    defaultLanguage="javascript"
                    value={selectedLesson.codeExample}
                    options={{
                      readOnly: true,
                      minimap: { enabled: true },
                      scrollBeyondLastLine: false,
                      theme: 'vs-dark'
                    }}
                  />
                </div>
              </div>
              
              {/* 小结 */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">小结</h3>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md border-l-4 border-blue-500">
                  <p className="text-gray-700 dark:text-gray-300">{selectedLesson.summary}</p>
                </div>
              </div>
              
              {/* 完成状态 */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedLesson.completed ? '已完成' : '未完成'}
                </span>
                <button
                  onClick={() => toggleLessonComplete(selectedLesson.id)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${selectedLesson.completed ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                >
                  {selectedLesson.completed ? '标记为未完成' : '标记为已完成'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-center items-center h-64 bg-white dark:bg-gray-800 rounded-lg shadow-md">
              <p>请选择一个课时开始学习</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
