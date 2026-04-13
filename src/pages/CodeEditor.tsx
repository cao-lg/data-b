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
  const [error, setError] = useState<string>('');
  const [dataframe, setDataframe] = useState<any>(null);
  const [chartUrl, setChartUrl] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const outputRef = useRef<HTMLDivElement>(null);

  // 获取当前任务
  const currentTask = tasks.find(task => task.id === currentTaskId);
  const currentStep = currentTask?.currentStep || 0;
  const currentStepInfo = currentTask?.steps[currentStep];

  // 初始化Pyodide
  useEffect(() => {
    const initializePyodide = async () => {
      try {
        setLoading(true);
        console.log('Starting to load Pyodide...');
        
        // 尝试使用CDN加载Pyodide
        if (typeof window !== 'undefined') {
          // 先检查是否已经加载了Pyodide
          if ((window as any).pyodide) {
            console.log('Pyodide already loaded');
            const pyodideInstance = (window as any).pyodide;
            setPyodide(pyodideInstance);
            setLoading(false);
            return;
          }
          
          // 动态加载Pyodide脚本
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.js';
          script.onload = async () => {
            try {
              console.log('Pyodide script loaded');
              const pyodideInstance = await (window as any).loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
              });
              console.log('Pyodide initialized');
              
              // 安装必要的包
              console.log('Installing packages...');
              try {
                await pyodideInstance.loadPackage(['numpy', 'pandas', 'matplotlib']);
                console.log('Packages installed');
              } catch (pkgErr: any) {
                console.error('Failed to install packages:', pkgErr);
                setError(`Failed to install packages: ${pkgErr.message || 'Unknown error'}`);
              }
              
              setPyodide(pyodideInstance);
              setLoading(false);
            } catch (err: any) {
              console.error('Failed to initialize Pyodide:', err);
              setError(`Failed to initialize Pyodide: ${err.message || 'Unknown error'}`);
              setLoading(false);
            }
          };
          script.onerror = (err) => {
            console.error('Failed to load Pyodide script:', err);
            setError('Failed to load Pyodide script');
            setLoading(false);
          };
          document.head.appendChild(script);
        } else {
          setError('Window object not available');
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Failed to load Pyodide:', err);
        console.error('Error details:', err.message, err.stack);
        setError(`Failed to load Pyodide: ${err.message || 'Unknown error'}`);
        setLoading(false);
      }
    };

    initializePyodide();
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
      // 重定向标准输出
      pyodide.setStdout({ write: (text: any) => { setResult(String(text)); return text.length || 0; } });
      pyodide.setStderr({ write: (text: any) => { setError(String(text)); return text.length || 0; } });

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
        await pyodide.runPythonAsync(latestTask.userCode);
        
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
            if 'df' in locals():
              json.dumps(df.to_dict('records'))
            else:
              '[]'
          `);
          setDataframe(JSON.parse(dfJson));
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
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold">{currentTask.title}</h1>
          <p className="text-gray-600">{currentTask.description}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {currentTask.knowledgePoints.map((point, index) => (
              <span 
                key={index} 
                className={`text-xs px-2 py-1 rounded ${currentTask.level === 'L1' ? 'bg-blue-100 text-blue-800' : currentTask.level === 'L2' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}`}
              >
                {point}
              </span>
            ))}
          </div>
        </div>
        <Link to="/" className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
          返回任务列表
        </Link>
      </div>

      {/* 任务步骤 */}
      <div className="mb-6">
        <h2 className="font-bold mb-2">任务步骤</h2>
        <div className="flex flex-wrap gap-2">
          {currentTask.steps.map((step, index) => (
            <div 
              key={step.id} 
              className={`px-4 py-2 rounded-md ${index === currentStep ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              {index + 1}. {step.title}
            </div>
          ))}
        </div>
      </div>

      {/* 当前步骤信息 */}
      {currentStepInfo && (
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <h3 className="font-bold text-lg mb-2">步骤 {currentStep + 1}: {currentStepInfo.title}</h3>
          <p className="text-gray-700 mb-4">{currentStepInfo.description}</p>
          <div className="mb-4">
            <h4 className="font-medium mb-2">提示:</h4>
            <ul className="list-disc pl-5 text-gray-600">
              {currentStepInfo.hints.map((hint, index) => (
                <li key={index}>{hint}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 数据加载部分 */}
      <div className="mb-6 p-4 border rounded-lg bg-gray-50">
        <h3 className="font-bold text-lg mb-4">数据加载</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* CSV文件上传 */}
          <div>
            <h4 className="font-medium mb-2">上传CSV文件</h4>
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileUpload} 
              className="border p-2 rounded w-full"
            />
            {uploadedFile && (
              <p className="mt-2 text-sm text-gray-600">已上传: {uploadedFile.name}</p>
            )}
          </div>
          
          {/* 内置数据集 */}
          <div>
            <h4 className="font-medium mb-2">内置数据集</h4>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => loadBuiltInDataset('iris')}
                className={`px-3 py-1 rounded ${selectedDataset === 'iris' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              >
                Iris 数据集
              </button>
              <button 
                onClick={() => loadBuiltInDataset('titanic')}
                className={`px-3 py-1 rounded ${selectedDataset === 'titanic' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              >
                Titanic 数据集
              </button>
              <button 
                onClick={() => loadBuiltInDataset('tips')}
                className={`px-3 py-1 rounded ${selectedDataset === 'tips' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
              >
                Tips 数据集
              </button>
            </div>
            {selectedDataset && (
              <p className="mt-2 text-sm text-gray-600">已加载: {selectedDataset} 数据集</p>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p>Loading Pyodide...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 代码编辑器 */}
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-100 p-2 flex justify-between items-center">
              <h2 className="font-medium">Code</h2>
              <button 
                onClick={runCode} 
                className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
              >
                Run
              </button>
            </div>
            <Editor
              height="600px"
              defaultLanguage="python"
              value={currentTask.userCode}
              onChange={handleCodeChange}
              options={{
                minimap: { enabled: true },
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          {/* 输出区域 */}
          <div className="space-y-4">
            {/* 控制台输出 */}
            <div className="border rounded-lg">
              <div className="bg-gray-100 p-2">
                <h2 className="font-medium">Console Output</h2>
              </div>
              <div 
                ref={outputRef}
                className="p-4 h-60 overflow-auto bg-gray-50 font-mono text-sm"
              >
                {result && <pre className="whitespace-pre-wrap">{String(result)}</pre>}
                {error && <pre className="whitespace-pre-wrap text-red-500">{String(error)}</pre>}
              </div>
            </div>

            {/* 图表输出 */}
            {chartUrl && (
              <div className="border rounded-lg">
                <div className="bg-gray-100 p-2">
                  <h2 className="font-medium">Chart</h2>
                </div>
                <div className="p-4 flex justify-center">
                  <img src={chartUrl} alt="Chart" className="max-w-full" />
                </div>
              </div>
            )}

            {/* DataFrame表格 */}
            {dataframe && dataframe.length > 0 && (
              <div className="border rounded-lg">
                <div className="bg-gray-100 p-2">
                  <h2 className="font-medium">DataFrame</h2>
                </div>
                <div className="p-4 overflow-x-auto">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        {Object.keys(dataframe[0]).map((key) => (
                          <th key={key} className="border p-2 text-left">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataframe.map((row: any, index: number) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          {Object.values(row).map((value, colIndex) => (
                            <td key={colIndex} className="border p-2">{String(value)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 步骤导航 */}
            <div className="flex justify-between">
              <button 
                onClick={prevStep} 
                disabled={currentStep === 0}
                className={`px-4 py-2 rounded ${currentStep === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-500 text-white hover:bg-gray-600'}`}
              >
                上一步
              </button>
              <button 
                onClick={nextStep} 
                className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600"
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