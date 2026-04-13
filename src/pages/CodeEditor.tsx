import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useTaskStore } from '../store/taskStore';
import { Link } from 'react-router-dom';

const CodeEditor: React.FC = () => {
  const { 
    tasks, 
    currentTaskId, 
    setTaskProgress, 
    setTaskCompleted, 
    setUserCode, 
    result, 
    setResult 
  } = useTaskStore();
  
  const [pyodide, setPyodide] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<string>('准备环境...');
  const [error, setError] = useState<string>('');
  const [dataframe, setDataframe] = useState<any>(null);
  const [chartUrl, setChartUrl] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const outputRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  // 获取当前任务
  const currentTask = tasks.find(task => task.id === currentTaskId);
  const currentStep = currentTask?.currentStep || 0;
  const currentStepInfo = currentTask?.steps[currentStep];

  // 初始化Pyodide
  useEffect(() => {
    const initializePyodide = async () => {
      try {
        setLoading(true);
        setLoadingProgress('准备环境...');
        
        // 尝试使用CDN加载Pyodide
        if (typeof window !== 'undefined') {
          // 先检查是否已经加载了Pyodide实例
          if ((window as any).pyodide) {
            setLoadingProgress('Pyodide已就绪');
            const pyodideInstance = (window as any).pyodide;
            setPyodide(pyodideInstance);
            setLoading(false);
            return;
          }
          
          // 检查是否已经加载了Pyodide脚本
          const existingScript = document.querySelector('script[src*="pyodide.js"]');
          if (existingScript) {
            setLoadingProgress('等待Pyodide加载...');
            // 等待Pyodide全局对象可用
            const waitForPyodide = setInterval(() => {
              if ((window as any).loadPyodide) {
                clearInterval(waitForPyodide);
                // 直接初始化
                initPyodide();
              }
            }, 100);
            
            // 10秒超时
            setTimeout(() => {
              clearInterval(waitForPyodide);
              if (!(window as any).loadPyodide) {
                setError('Pyodide加载超时，请刷新页面重试');
                setLoading(false);
              }
            }, 10000);
            return;
          }
          
          // 动态加载Pyodide脚本
          setLoadingProgress('下载Pyodide...');
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.js';
          scriptRef.current = script;
          
          script.onload = () => {
            initPyodide();
          };
          
          script.onerror = (err) => {
            console.error('Failed to load Pyodide script:', err);
            setError('加载Pyodide脚本失败，请检查网络连接');
            setLoading(false);
          };
          
          document.head.appendChild(script);
        } else {
          setError('Window对象不可用');
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Failed to load Pyodide:', err);
        setError(`加载Pyodide失败: ${err.message || '未知错误'}`);
        setLoading(false);
      }
    };
    
    // 初始化Pyodide实例
    const initPyodide = async () => {
      try {
        setLoadingProgress('初始化Pyodide...');
        const pyodideInstance = await (window as any).loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
        });
        
        // 保存到全局对象，避免重复加载
        (window as any).pyodide = pyodideInstance;
        
        setLoadingProgress('加载依赖包...');
        try {
          await pyodideInstance.loadPackage(['numpy', 'pandas', 'matplotlib']);
        } catch (pkgErr: any) {
          console.error('Failed to install packages:', pkgErr);
          setError(`加载依赖包失败: ${pkgErr.message || '未知错误'}`);
        }
        
        setLoadingProgress('环境准备完成!');
        setPyodide(pyodideInstance);
        setLoading(false);
      } catch (err: any) {
        console.error('Failed to initialize Pyodide:', err);
        setError(`初始化Pyodide失败: ${err.message || '未知错误'}`);
        setLoading(false);
      }
    };

    initializePyodide();
    
    // 清理函数
    return () => {
      if (scriptRef.current && scriptRef.current.parentNode) {
        // 不删除脚本，因为Pyodide可能还在使用中
      }
    };
  }, []);

  // 运行Python代码
  const runCode = async () => {
    // 重新获取最新的currentTask
    const latestTask = tasks.find(task => task.id === currentTaskId);
    if (!pyodide || !latestTask) return;

    setResult('');
    setError('');
    setDataframe(null);
    setChartUrl('');

    // 定义超时时间（毫秒）
    const TIMEOUT = 30000; // 30秒

    try {
      // 配置matplotlib以在浏览器中显示
      pyodide.runPython(`
        import matplotlib
        matplotlib.use('Agg')
        import io
        import base64
      `);

      // 创建超时Promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('代码执行超时，请检查代码是否存在无限循环或死锁')), TIMEOUT);
      });

      // 创建代码执行Promise
      const codePromise = async () => {
        // 使用StringIO重定向标准输出
        pyodide.runPython(`
          import sys
          import io
          sys.stdout = io.StringIO()
          sys.stderr = io.StringIO()
        `);
        
        // 运行用户代码
        await pyodide.runPythonAsync(latestTask.userCode);
        
        // 获取标准输出和错误
        const stdout = pyodide.runPython(`sys.stdout.getvalue()`);
        const stderr = pyodide.runPython(`sys.stderr.getvalue()`);
        
        // 恢复标准输出
        pyodide.runPython(`
          import sys
          sys.stdout = sys.__stdout__
          sys.stderr = sys.__stderr__
        `);
        
        // 设置输出结果
        setResult(stdout);
        setError(stderr);
        
        // 检查是否有图表
        const hasFigure = pyodide.runPython(`
          import matplotlib.pyplot as plt
          len(plt.get_fignums()) > 0
        `);

        if (hasFigure) {
          // 将图表转换为base64
          const chartBase64 = pyodide.runPython(`
            import matplotlib.pyplot as plt
            import io
            import base64
            buf = io.BytesIO()
            plt.savefig(buf, format='png')
            buf.seek(0)
            base64.b64encode(buf.read()).decode('utf-8')
          `);
          setChartUrl(`data:image/png;base64,${chartBase64}`);
          // 清除图表
          pyodide.runPython(`import matplotlib.pyplot as plt; plt.close('all')`);
        }

        // 检查是否有DataFrame
        const hasDataFrame = pyodide.runPython(`'df' in locals()`);
        if (hasDataFrame) {
          const dfJson = pyodide.runPython(`
            import json
            try:
              if 'df' in locals():
                json.dumps(df.to_dict('records'))
              else:
                '[]'
            except Exception as e:
              '[]'
          `);
          try {
            if (dfJson && typeof dfJson === 'string') {
              setDataframe(JSON.parse(dfJson));
            } else {
              setDataframe([]);
            }
          } catch (jsonErr) {
            console.error('JSON parse error:', jsonErr);
            setDataframe([]);
          }
        }
      };

      // 使用Promise.race实现超时控制
      await Promise.race([codePromise(), timeoutPromise]);
    } catch (err: any) {
      // 提供更友好的错误提示
      let errorMessage = err.message;
      
      // 处理常见错误类型
      if (errorMessage.includes('SyntaxError')) {
        errorMessage = `语法错误: ${errorMessage}`;
      } else if (errorMessage.includes('NameError')) {
        errorMessage = `名称错误: ${errorMessage}`;
      } else if (errorMessage.includes('TypeError')) {
        errorMessage = `类型错误: ${errorMessage}`;
      } else if (errorMessage.includes('ZeroDivisionError')) {
        errorMessage = `除零错误: ${errorMessage}`;
      } else if (errorMessage.includes('IndexError')) {
        errorMessage = `索引错误: ${errorMessage}`;
      }
      
      setError(errorMessage);
    } finally {
      // 滚动到底部
      if (outputRef.current) {
        outputRef.current.scrollTop = outputRef.current.scrollHeight;
      }
    }
  };

  // 处理代码变化
  const handleCodeChange = (value: string | undefined) => {
    if (currentTask) {
      setUserCode(currentTask.id, value || '');
    }
  };

  // 处理CSV文件上传
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !pyodide) return;

    setUploadedFile(file);
    setError('');

    try {
      // 读取文件内容
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        if (!content) return;

        // 将文件内容传递给Pyodide
        pyodide.FS.writeFile('uploaded.csv', content);

        // 读取CSV文件到DataFrame
        const dfJson = pyodide.runPython(`
          import pandas as pd
          import json
          df = pd.read_csv('uploaded.csv')
          json.dumps(df.to_dict('records'))
        `);

        setDataframe(JSON.parse(dfJson));
      };
      reader.readAsText(file);
    } catch (err: any) {
      setError(`Error processing file: ${err.message}`);
    }
  };

  // 加载内置数据集
  const loadBuiltInDataset = async (datasetName: string) => {
    if (!pyodide) return;

    setSelectedDataset(datasetName);
    setError('');

    try {
      // 加载不同的内置数据集
      let dfJson = '';
      
      switch (datasetName) {
        case 'iris':
          // 使用模拟的Iris数据集
          dfJson = pyodide.runPython(`
            import pandas as pd
            import json
            import numpy as np
            
            # 模拟Iris数据集
            data = {
                'sepal_length': [5.1, 4.9, 4.7, 4.6, 5.0],
                'sepal_width': [3.5, 3.0, 3.2, 3.1, 3.6],
                'petal_length': [1.4, 1.4, 1.3, 1.5, 1.4],
                'petal_width': [0.2, 0.2, 0.2, 0.2, 0.2],
                'target': [0, 0, 0, 0, 0]
            }
            df = pd.DataFrame(data)
            json.dumps(df.to_dict('records'))
          `);
          break;
        case 'titanic':
          // 使用模拟的Titanic数据集
          dfJson = pyodide.runPython(`
            import pandas as pd
            import json
            
            # 模拟Titanic数据集
            data = {
                'survived': [0, 1, 1, 1, 0],
                'pclass': [3, 1, 3, 1, 3],
                'age': [22, 38, 26, 35, 35],
                'fare': [7.25, 71.2833, 7.925, 53.1, 8.05]
            }
            df = pd.DataFrame(data)
            json.dumps(df.to_dict('records'))
          `);
          break;
        case 'tips':
          // 使用模拟的Tips数据集
          dfJson = pyodide.runPython(`
            import pandas as pd
            import json
            
            # 模拟Tips数据集
            data = {
                'total_bill': [16.99, 10.34, 21.01, 23.68, 24.59],
                'tip': [1.01, 1.66, 3.50, 3.31, 3.61],
                'sex': ['Female', 'Male', 'Male', 'Male', 'Female'],
                'smoker': ['No', 'No', 'No', 'No', 'No'],
                'day': ['Sun', 'Sun', 'Sun', 'Sun', 'Sun'],
                'time': ['Dinner', 'Dinner', 'Dinner', 'Dinner', 'Dinner'],
                'size': [2, 3, 3, 2, 4]
            }
            df = pd.DataFrame(data)
            json.dumps(df.to_dict('records'))
          `);
          break;
        default:
          setError('Unknown dataset');
          return;
      }

      setDataframe(JSON.parse(dfJson));
    } catch (err: any) {
      setError(`Error loading dataset: ${err.message}`);
    }
  };

  // 下一步
  const nextStep = () => {
    if (currentTask && currentStep < currentTask.steps.length - 1) {
      setTaskProgress(currentTask.id, currentStep + 1);
    } else if (currentTask) {
      // 任务完成
      setTaskCompleted(currentTask.id, true);
    }
  };

  // 上一步
  const prevStep = () => {
    if (currentTask && currentStep > 0) {
      setTaskProgress(currentTask.id, currentStep - 1);
    }
  };

  // 如果没有选择任务，显示提示
  if (!currentTask) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Python Code Editor</h1>
        <div className="flex flex-col items-center justify-center h-64 border rounded-lg">
          <p className="text-gray-600 mb-4">请从首页选择一个任务开始</p>
          <Link to="/" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 任务标题和信息 */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300 hover:shadow-lg">
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800 dark:text-gray-100">{currentTask.title}</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">{currentTask.description}</p>
            <div className="flex flex-wrap gap-2">
              {currentTask.knowledgePoints.map((point, index) => (
                <span 
                  key={index} 
                  className={`text-xs px-3 py-1 rounded-full ${currentTask.level === 'L1' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' : currentTask.level === 'L2' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'}`}
                >
                  {point}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${currentTask.level === 'L1' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' : currentTask.level === 'L2' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'}`}>
              {currentTask.level} 级别
            </span>
          </div>
        </div>

        {/* 任务步骤 */}
        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-3 text-gray-700 dark:text-gray-300">任务步骤</h3>
          <div className="flex flex-wrap gap-2">
            {currentTask.steps.map((step, index) => (
              <div 
                key={step.id} 
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${index === currentStep ? 'bg-blue-600 text-white shadow-md transform scale-105' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 hover:shadow-sm'}`}
              >
                {index + 1}. {step.title}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 当前步骤信息 */}
      {currentStepInfo && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300 hover:shadow-lg">
          <h3 className="font-bold text-lg mb-3 text-gray-800 dark:text-gray-100">步骤 {currentStep + 1}: {currentStepInfo.title}</h3>
          <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">{currentStepInfo.description}</p>
          <div className="mb-4">
            <h4 className="font-medium mb-2 text-gray-600 dark:text-gray-400">💡 提示:</h4>
            <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-1">
              {currentStepInfo.hints.map((hint, index) => (
                <li key={index}>{hint}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 数据加载部分 */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 transition-all duration-300 hover:shadow-lg">
        <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-100">📊 数据加载</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CSV文件上传 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-700 dark:text-gray-300">上传CSV文件</h4>
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileUpload} 
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
            />
            {uploadedFile && (
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">已上传: {uploadedFile.name}</p>
            )}
          </div>
          
          {/* 内置数据集 */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-700 dark:text-gray-300">内置数据集</h4>
              {/* 悬浮提示按钮 */}
              <div className="relative group">
                <button 
                  className="p-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
                  title="如何读取内置数据集"
                >
                  💡
                </button>
                {/* 悬浮提示框 */}
                <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-10 opacity-0 invisible transition-all duration-300 group-hover:opacity-100 group-hover:visible">
                  <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-2">如何读取内置数据集</h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">1. 点击上方的数据集按钮（如 "Iris 数据集"）</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">2. 选择后，系统会自动加载数据到 <code className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">df</code> 变量</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">3. 在代码中使用 <code className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">df</code> 变量访问数据：</p>
                  <pre className="bg-gray-50 dark:bg-gray-700 p-2 rounded text-xs font-mono text-gray-800 dark:text-gray-300">
                    # 查看数据前5行
                    print(df.head())
                    
                    # 查看数据形状
                    print(df.shape)
                    
                    # 查看列名
                    print(df.columns)
                  </pre>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => loadBuiltInDataset('iris')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${selectedDataset === 'iris' ? 'bg-blue-600 text-white shadow-md transform scale-105' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 hover:shadow-sm'}`}
              >
                Iris 数据集
              </button>
              <button 
                onClick={() => loadBuiltInDataset('titanic')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${selectedDataset === 'titanic' ? 'bg-blue-600 text-white shadow-md transform scale-105' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 hover:shadow-sm'}`}
              >
                Titanic 数据集
              </button>
              <button 
                onClick={() => loadBuiltInDataset('tips')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${selectedDataset === 'tips' ? 'bg-blue-600 text-white shadow-md transform scale-105' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 hover:shadow-sm'}`}
              >
                Tips 数据集
              </button>
            </div>
            {selectedDataset && (
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">已加载: {selectedDataset} 数据集</p>
            )}
          </div>
        </div>
      </div>

      {/* 代码编辑器和输出区域 */}
      {loading ? (
        <div className="flex justify-center items-center min-h-[500px] bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 transition-all duration-300">
          <div className="text-center max-w-md w-full px-8">
            <div className="mb-8">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-3 border-b-3 border-blue-500 mb-4"></div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">正在准备 Python 环境</h3>
              <p className="text-blue-600 dark:text-blue-400 font-medium">{loadingProgress}</p>
            </div>
            
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '70%' }}></div>
            </div>
            
            <p className="text-sm text-gray-500 dark:text-gray-400">
              首次加载可能需要 10-30 秒，之后会更快
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 代码编辑器 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg">
            <div className="bg-gray-50 dark:bg-gray-700 p-3 flex justify-between items-center border-b border-gray-200 dark:border-gray-600">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <span className="inline-block w-3 h-3 rounded-full bg-red-500"></span>
                <span className="inline-block w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="inline-block w-3 h-3 rounded-full bg-green-500"></span>
                <span>Python Code</span>
              </h3>
              <button 
                onClick={runCode} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 flex items-center gap-2 shadow-sm hover:shadow-md transform hover:translate-y-[-1px]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                运行代码
              </button>
            </div>
            <div className="h-[500px]">
              <Editor
                height="100%"
                defaultLanguage="python"
                value={currentTask.userCode || currentStepInfo?.codeTemplate || 'import numpy as np\nimport pandas as pd\n\n# 编写你的代码...'}
                onChange={handleCodeChange}
                options={{
                  minimap: { enabled: true },
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                  theme: 'vs-dark' as any,
                }}
              />
            </div>
          </div>

          {/* 输出区域 */}
          <div className="space-y-4">
            {/* 控制台输出 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg">
              <div className="bg-gray-50 dark:bg-gray-700 p-3 border-b border-gray-200 dark:border-gray-600">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">控制台输出</h3>
              </div>
              <div 
                ref={outputRef}
                className="p-4 h-40 overflow-auto bg-gray-50 dark:bg-gray-900 font-mono text-sm"
              >
                {result && <pre className="whitespace-pre-wrap text-gray-800 dark:text-gray-200">{String(result)}</pre>}
                {error && <pre className="whitespace-pre-wrap text-red-600 dark:text-red-400">{String(error)}</pre>}
                {!result && !error && (
                  <p className="text-gray-400 dark:text-gray-500">运行代码查看输出...</p>
                )}
              </div>
            </div>

            {/* 图表输出 */}
            {chartUrl && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg">
                <div className="bg-gray-50 dark:bg-gray-700 p-3 border-b border-gray-200 dark:border-gray-600">
                  <h3 className="font-medium text-gray-700 dark:text-gray-300">图表输出</h3>
                </div>
                <div className="p-4 flex justify-center bg-gray-50 dark:bg-gray-900">
                  <img src={chartUrl} alt="Chart" className="max-w-full max-h-60 object-contain rounded-md" />
                </div>
              </div>
            )}

            {/* DataFrame表格 */}
            {dataframe && dataframe.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-lg">
                <div className="bg-gray-50 dark:bg-gray-700 p-3 border-b border-gray-200 dark:border-gray-600">
                  <h3 className="font-medium text-gray-700 dark:text-gray-300">数据表格</h3>
                </div>
                <div className="p-4 overflow-x-auto bg-gray-50 dark:bg-gray-900">
                  <table className="min-w-full border-collapse rounded-md overflow-hidden">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-800">
                        {Object.keys(dataframe[0]).map((key) => (
                          <th key={key} className="border border-gray-200 dark:border-gray-700 p-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataframe.slice(0, 10).map((row: any, index: number) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-700'}>
                          {Object.values(row).map((value, colIndex) => (
                            <td key={colIndex} className="border border-gray-200 dark:border-gray-700 p-2 text-sm">{String(value)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {dataframe.length > 10 && (
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">显示前10行，共{dataframe.length}行</p>
                  )}
                </div>
              </div>
            )}

            {/* 步骤导航 */}
            <div className="flex justify-between pt-4">
              <button 
                onClick={prevStep} 
                disabled={currentStep === 0}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${currentStep === 0 ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed' : 'bg-gray-600 hover:bg-gray-700 text-white shadow-sm hover:shadow-md transform hover:translate-y-[-1px]'}`}
              >
                上一步
              </button>
              <button 
                onClick={nextStep} 
                className="px-4 py-2 rounded-md text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300 shadow-sm hover:shadow-md transform hover:translate-y-[-1px]"
              >
                {currentStep < currentTask.steps.length - 1 ? '下一步' : '完成任务'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;