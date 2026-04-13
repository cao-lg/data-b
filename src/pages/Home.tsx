import React from 'react'
import { Link } from 'react-router-dom'
import { useTaskStore } from '../store/taskStore'
import { useThemeStore } from '../store/themeStore'

const Home: React.FC = () => {
  const { tasks, setCurrentTaskId } = useTaskStore()
  const { isDarkMode } = useThemeStore()

  // 按级别分组任务
  const l1Tasks = tasks.filter(task => task.level === 'L1')
  const l2Tasks = tasks.filter(task => task.level === 'L2')
  const l3Tasks = tasks.filter(task => task.level === 'L3')

  // 最近实训（最近5个任务）
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.lastUpdated || '2000-01-01').getTime() - new Date(a.lastUpdated || '2000-01-01').getTime())
    .slice(0, 5)

  // 进度统计
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(task => task.isCompleted).length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // 选择任务并导航到代码编辑器
  const selectTask = (taskId: string) => {
    setCurrentTaskId(taskId)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 头部区域 */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-4">实训任务平台</h1>
        <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          欢迎使用实训任务平台，按照3阶梯度进行学习，提升编程技能
        </p>
      </div>

      {/* 进度统计 */}
      <div className={`mb-10 p-6 rounded-xl shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h2 className="text-2xl font-bold mb-6">学习进度</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
            <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>总任务数</h3>
            <p className="text-3xl font-bold">{totalTasks}</p>
          </div>
          <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-green-50'}`}>
            <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-green-300' : 'text-green-600'}`}>已完成</h3>
            <p className="text-3xl font-bold">{completedTasks}</p>
          </div>
          <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
            <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>完成率</h3>
            <p className="text-3xl font-bold">{completionRate}%</p>
          </div>
        </div>
        <div className="mt-6">
          <div className={`h-4 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div 
              className="h-4 rounded-full bg-blue-600 transition-all duration-500 ease-in-out" 
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 学习路径 */}
      <div className={`mb-10 p-6 rounded-xl shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h2 className="text-2xl font-bold mb-6">学习路径</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`p-5 rounded-lg ${isDarkMode ? 'bg-blue-900/30 border border-blue-800' : 'bg-blue-50'}`}>
            <div className="text-4xl mb-4">📚</div>
            <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>L1 模仿巩固</h3>
            <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-4`}>基础语法和概念的学习</p>
            <Link 
              to="#l1-tasks" 
              className={`inline-block px-4 py-2 rounded-md ${isDarkMode ? 'bg-blue-700 hover:bg-blue-600' : 'bg-blue-100 hover:bg-blue-200'} transition-colors`}
            >
              查看任务
            </Link>
          </div>
          <div className={`p-5 rounded-lg ${isDarkMode ? 'bg-green-900/30 border border-green-800' : 'bg-green-50'}`}>
            <div className="text-4xl mb-4">🔧</div>
            <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-green-300' : 'text-green-600'}`}>L2 应用拆解</h3>
            <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-4`}>应用能力的培养和提升</p>
            <Link 
              to="#l2-tasks" 
              className={`inline-block px-4 py-2 rounded-md ${isDarkMode ? 'bg-green-700 hover:bg-green-600' : 'bg-green-100 hover:bg-green-200'} transition-colors`}
            >
              查看任务
            </Link>
          </div>
          <div className={`p-5 rounded-lg ${isDarkMode ? 'bg-purple-900/30 border border-purple-800' : 'bg-purple-50'}`}>
            <div className="text-4xl mb-4">🚀</div>
            <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>L3 综合实战</h3>
            <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-4`}>综合能力的实战训练</p>
            <Link 
              to="#l3-tasks" 
              className={`inline-block px-4 py-2 rounded-md ${isDarkMode ? 'bg-purple-700 hover:bg-purple-600' : 'bg-purple-100 hover:bg-purple-200'} transition-colors`}
            >
              查看任务
            </Link>
          </div>
        </div>
      </div>

      {/* 最近实训 */}
      <div className={`mb-10 p-6 rounded-xl shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h2 className="text-2xl font-bold mb-6">最近实训</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentTasks.map(task => (
            <Link 
              key={task.id} 
              to="/code-editor" 
              onClick={() => selectTask(task.id)}
              className={`block border ${isDarkMode ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-white'} rounded-lg p-4 hover:shadow-md transition-shadow`}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold">{task.title}</h3>
                {task.isCompleted && <span className="text-green-500">✓ 已完成</span>}
              </div>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {task.knowledgePoints.map((point, index) => (
                  <span 
                    key={index} 
                    className={`text-xs px-2 py-1 rounded ${task.level === 'L1' ? (isDarkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-800') : 
                      task.level === 'L2' ? (isDarkMode ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-800') : 
                      (isDarkMode ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-800')}`}
                  >
                    {point}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-right">
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  步骤: {task.currentStep + 1}/{task.steps.length}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* L1 任务 */}
      <div id="l1-tasks" className="mb-12">
        <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>L1 模仿巩固任务</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {l1Tasks.map(task => (
            <Link 
              key={task.id} 
              to="/code-editor" 
              onClick={() => selectTask(task.id)}
              className={`block border ${isDarkMode ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-white'} rounded-lg p-4 hover:shadow-md transition-shadow`}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold">{task.title}</h3>
                {task.isCompleted && <span className="text-green-500">✓ 已完成</span>}
              </div>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {task.knowledgePoints.map((point, index) => (
                  <span key={index} className={`text-xs px-2 py-1 rounded ${isDarkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-800'}`}>
                    {point}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-right">
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  步骤: {task.currentStep + 1}/{task.steps.length}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* L2 任务 */}
      <div id="l2-tasks" className="mb-12">
        <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-green-300' : 'text-green-600'}`}>L2 应用拆解任务</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {l2Tasks.map(task => (
            <Link 
              key={task.id} 
              to="/code-editor" 
              onClick={() => selectTask(task.id)}
              className={`block border ${isDarkMode ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-white'} rounded-lg p-4 hover:shadow-md transition-shadow`}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold">{task.title}</h3>
                {task.isCompleted && <span className="text-green-500">✓ 已完成</span>}
              </div>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {task.knowledgePoints.map((point, index) => (
                  <span key={index} className={`text-xs px-2 py-1 rounded ${isDarkMode ? 'bg-green-900/50 text-green-300' : 'bg-green-100 text-green-800'}`}>
                    {point}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-right">
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  步骤: {task.currentStep + 1}/{task.steps.length}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* L3 任务 */}
      <div id="l3-tasks" className="mb-12">
        <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>L3 综合实战任务</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {l3Tasks.map(task => (
            <Link 
              key={task.id} 
              to="/code-editor" 
              onClick={() => selectTask(task.id)}
              className={`block border ${isDarkMode ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-white'} rounded-lg p-4 hover:shadow-md transition-shadow`}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold">{task.title}</h3>
                {task.isCompleted && <span className="text-green-500">✓ 已完成</span>}
              </div>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{task.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {task.knowledgePoints.map((point, index) => (
                  <span key={index} className={`text-xs px-2 py-1 rounded ${isDarkMode ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-800'}`}>
                    {point}
                  </span>
                ))}
              </div>
              <div className="mt-4 text-right">
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  步骤: {task.currentStep + 1}/{task.steps.length}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home