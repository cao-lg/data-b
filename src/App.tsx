
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import CodeEditor from './pages/CodeEditor'
import CourseList from './pages/CourseList'
import CourseDetail from './pages/CourseDetail'
import MaterialList from './pages/MaterialList'
import MaterialDetail from './pages/MaterialDetail'
import { useThemeStore } from './store/themeStore'
import './App.css'

function App() {
  const { isDarkMode, toggleTheme } = useThemeStore()

  return (
    <Router>
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <nav className={`${isDarkMode ? 'bg-gray-800' : 'bg-blue-600'} text-white p-4 shadow-md`}>
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">实训任务平台</h1>
            <div className="flex space-x-6 items-center">
              <Link to="/" className="hover:underline font-medium">首页</Link>
              <Link to="/courses" className="hover:underline font-medium">课程</Link>
              <Link to="/materials" className="hover:underline font-medium">资料</Link>
              <Link to="/about" className="hover:underline font-medium">关于</Link>
              <Link to="/code-editor" className="hover:underline font-medium">代码编辑器</Link>
              <button 
                onClick={toggleTheme} 
                className={`p-2 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-blue-700'} hover:opacity-80 transition-opacity`}
                aria-label="Toggle theme"
              >
                {isDarkMode ? '🌞' : '🌙'}
              </button>
            </div>
          </div>
        </nav>
        <div className="container mx-auto py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />
            <Route path="/courses/:courseId/:lessonId" element={<CourseDetail />} />
            <Route path="/materials" element={<MaterialList />} />
            <Route path="/materials/:materialId" element={<MaterialDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/code-editor" element={<CodeEditor />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App