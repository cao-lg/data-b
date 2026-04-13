import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// 任务步骤接口
interface TaskStep {
  id: string
  title: string
  description: string
  hints: string[]
  codeTemplate?: string
  solution?: string
}

// 任务接口
interface Task {
  id: string
  level: 'L1' | 'L2' | 'L3'
  title: string
  description: string
  steps: TaskStep[]
  knowledgePoints: string[]
  isCompleted: boolean
  currentStep: number
  userCode: string
  lastUpdated?: string
}

// 任务存储接口
interface TaskStore {
  // 任务列表
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  
  // 当前任务
  currentTaskId: string | null
  setCurrentTaskId: (taskId: string | null) => void
  
  // 任务进度
  setTaskProgress: (taskId: string, step: number) => void
  
  // 任务完成状态
  setTaskCompleted: (taskId: string, completed: boolean) => void
  
  // 代码内容
  setUserCode: (taskId: string, code: string) => void
  
  // 运行结果
  result: string
  setResult: (result: string) => void
  
  // 重置所有状态
  reset: () => void
}

// 创建15个标准化实训任务 - 聚焦数据分析技术
const createTasks = (): Task[] => {
  // L1 模仿巩固 - 数据分析基础
  const l1Tasks: Task[] = [
    {
      id: 'l1-task-1',
      level: 'L1',
      title: 'NumPy 数组基础',
      description: '学习 NumPy 数组的创建和基本操作',
      steps: [
        {
          id: 'step-1',
          title: '创建数组',
          description: '使用 NumPy 创建一维和二维数组',
          hints: ['import numpy as np', 'np.array([1, 2, 3])']
        },
        {
          id: 'step-2',
          title: '数组属性',
          description: '查看数组的形状、类型等属性',
          hints: ['使用 shape、dtype 属性', 'arr.shape, arr.dtype']
        },
        {
          id: 'step-3',
          title: '数组运算',
          description: '执行基本的数组运算',
          hints: ['数组加法、乘法', 'arr1 + arr2']
        }
      ],
      knowledgePoints: ['NumPy', '数组创建', '数组属性'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l1-task-2',
      level: 'L1',
      title: 'Pandas 数据结构',
      description: '学习 Pandas 的 Series 和 DataFrame',
      steps: [
        {
          id: 'step-1',
          title: '创建 Series',
          description: '创建 Pandas Series 对象',
          hints: ['import pandas as pd', 'pd.Series([1, 2, 3])']
        },
        {
          id: 'step-2',
          title: '创建 DataFrame',
          description: '从字典或列表创建 DataFrame',
          hints: ['pd.DataFrame(data)', '字典作为数据源']
        },
        {
          id: 'step-3',
          title: '查看数据',
          description: '使用 head()、tail() 查看数据',
          hints: ['df.head()', 'df.tail()']
        }
      ],
      knowledgePoints: ['Pandas', 'Series', 'DataFrame'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l1-task-3',
      level: 'L1',
      title: '数据导入与导出',
      description: '学习读取和写入 CSV 文件',
      steps: [
        {
          id: 'step-1',
          title: '读取 CSV',
          description: '使用 pd.read_csv() 读取数据',
          hints: ['df = pd.read_csv("file.csv")', '加载内置数据集']
        },
        {
          id: 'step-2',
          title: '查看数据信息',
          description: '使用 info() 和 describe()',
          hints: ['df.info()', 'df.describe()']
        },
        {
          id: 'step-3',
          title: '保存数据',
          description: '将 DataFrame 保存为 CSV',
          hints: ['df.to_csv("output.csv")', '设置索引选项']
        }
      ],
      knowledgePoints: ['数据导入', 'CSV文件', '数据保存'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l1-task-4',
      level: 'L1',
      title: '数据选择与过滤',
      description: '学习选择和过滤 DataFrame 中的数据',
      steps: [
        {
          id: 'step-1',
          title: '选择列',
          description: '选择一列或多列数据',
          hints: ['df["column_name"]', 'df[["col1", "col2"]]']
        },
        {
          id: 'step-2',
          title: '选择行',
          description: '使用 iloc 和 loc 选择行',
          hints: ['df.iloc[0]', 'df.loc["index"]']
        },
        {
          id: 'step-3',
          title: '条件过滤',
          description: '根据条件过滤数据',
          hints: ['df[df["col"] > 0]', '布尔索引']
        }
      ],
      knowledgePoints: ['数据选择', 'iloc', '条件过滤'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l1-task-5',
      level: 'L1',
      title: '基本统计分析',
      description: '学习计算基本统计指标',
      steps: [
        {
          id: 'step-1',
          title: '计算均值和中位数',
          description: '计算数据的均值和中位数',
          hints: ['df["col"].mean()', 'df["col"].median()']
        },
        {
          id: 'step-2',
          title: '计算标准差和方差',
          description: '计算数据的标准差和方差',
          hints: ['df["col"].std()', 'df["col"].var()']
        },
        {
          id: 'step-3',
          title: '相关系数',
          description: '计算变量之间的相关系数',
          hints: ['df.corr()', '查看相关性矩阵']
        }
      ],
      knowledgePoints: ['统计分析', '均值', '相关系数'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    }
  ]

  // L2 应用拆解 - 数据分析进阶
  const l2Tasks: Task[] = [
    {
      id: 'l2-task-1',
      level: 'L2',
      title: '数据清洗',
      description: '学习处理缺失值和异常值',
      steps: [
        {
          id: 'step-1',
          title: '检测缺失值',
          description: '检查数据中的缺失值',
          hints: ['df.isnull().sum()', '查看缺失情况']
        },
        {
          id: 'step-2',
          title: '处理缺失值',
          description: '填充或删除缺失值',
          hints: ['df.fillna()', 'df.dropna()']
        },
        {
          id: 'step-3',
          title: '检测异常值',
          description: '使用 IQR 方法检测异常值',
          hints: ['计算四分位数', '识别离群点']
        }
      ],
      knowledgePoints: ['数据清洗', '缺失值', '异常值'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l2-task-2',
      level: 'L2',
      title: '数据转换',
      description: '学习数据类型转换和数据变换',
      steps: [
        {
          id: 'step-1',
          title: '类型转换',
          description: '转换列的数据类型',
          hints: ['df["col"].astype()', 'to_datetime()']
        },
        {
          id: 'step-2',
          title: '数据标准化',
          description: '对数据进行标准化处理',
          hints: ['(x - mean) / std', 'Min-Max缩放']
        },
        {
          id: 'step-3',
          title: '数据离散化',
          description: '将连续数据离散化',
          hints: ['pd.cut()', 'pd.qcut()']
        }
      ],
      knowledgePoints: ['数据转换', '标准化', '离散化'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l2-task-3',
      level: 'L2',
      title: '数据分组与聚合',
      description: '学习 groupby 和聚合操作',
      steps: [
        {
          id: 'step-1',
          title: '分组数据',
          description: '使用 groupby 分组数据',
          hints: ['df.groupby("category")', '按类别分组']
        },
        {
          id: 'step-2',
          title: '聚合计算',
          description: '对分组数据进行聚合计算',
          hints: ['group.agg()', 'mean(), sum(), count()']
        },
        {
          id: 'step-3',
          title: '多列聚合',
          description: '对多列进行不同的聚合',
          hints: ['使用字典指定聚合方式', '自定义聚合函数']
        }
      ],
      knowledgePoints: ['groupby', '数据聚合', '统计计算'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l2-task-4',
      level: 'L2',
      title: '数据合并与连接',
      description: '学习合并和连接多个 DataFrame',
      steps: [
        {
          id: 'step-1',
          title: '合并数据',
          description: '使用 concat 合并数据',
          hints: ['pd.concat([df1, df2])', '按行或列合并']
        },
        {
          id: 'step-2',
          title: '数据连接',
          description: '使用 merge 连接数据',
          hints: ['pd.merge(df1, df2)', '指定连接键']
        },
        {
          id: 'step-3',
          title: '连接类型',
          description: '学习 inner、left、right、outer 连接',
          hints: ['how="inner"', 'how="left"']
        }
      ],
      knowledgePoints: ['数据合并', 'merge', 'concat'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l2-task-5',
      level: 'L2',
      title: '时间序列分析',
      description: '学习处理时间序列数据',
      steps: [
        {
          id: 'step-1',
          title: '时间索引',
          description: '将列转换为 datetime 类型',
          hints: ['pd.to_datetime()', '设置时间索引']
        },
        {
          id: 'step-2',
          title: '时间切片',
          description: '按时间范围选择数据',
          hints: ['df["2024"]', 'df["2024-01":"2024-06"]']
        },
        {
          id: 'step-3',
          title: '重采样',
          description: '对时间序列进行重采样',
          hints: ['df.resample("M").mean()', '按月聚合']
        }
      ],
      knowledgePoints: ['时间序列', 'datetime', '重采样'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    }
  ]

  // L3 综合实战 - 数据分析实战
  const l3Tasks: Task[] = [
    {
      id: 'l3-task-1',
      level: 'L3',
      title: '探索性数据分析 (EDA)',
      description: '对数据集进行完整的探索性分析',
      steps: [
        {
          id: 'step-1',
          title: '数据加载',
          description: '加载并初步查看数据集',
          hints: ['加载 Iris 或 Titanic 数据集', '查看基本信息']
        },
        {
          id: 'step-2',
          title: '单变量分析',
          description: '分析单个变量的分布',
          hints: ['直方图、箱线图', '描述性统计']
        },
        {
          id: 'step-3',
          title: '双变量分析',
          description: '分析变量之间的关系',
          hints: ['散点图、热力图', '相关系数矩阵']
        },
        {
          id: 'step-4',
          title: '总结发现',
          description: '总结 EDA 的主要发现',
          hints: ['记录重要发现', '提出后续分析方向']
        }
      ],
      knowledgePoints: ['EDA', '数据探索', '可视化分析'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l3-task-2',
      level: 'L3',
      title: '数据可视化实战',
      description: '使用 Matplotlib 和 Seaborn 创建可视化',
      steps: [
        {
          id: 'step-1',
          title: '基础图表',
          description: '创建折线图、柱状图、饼图',
          hints: ['plt.plot()', 'plt.bar()', 'plt.pie()']
        },
        {
          id: 'step-2',
          title: '统计图表',
          description: '创建直方图、箱线图、散点图',
          hints: ['plt.hist()', 'plt.boxplot()', 'plt.scatter()']
        },
        {
          id: 'step-3',
          title: '美化图表',
          description: '添加标题、标签、图例',
          hints: ['plt.title()', 'plt.xlabel()', 'plt.legend()']
        },
        {
          id: 'step-4',
          title: '保存图表',
          description: '将图表保存为图片',
          hints: ['plt.savefig()', '设置分辨率']
        }
      ],
      knowledgePoints: ['数据可视化', 'Matplotlib', '图表美化'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l3-task-3',
      level: 'L3',
      title: '统计分析项目',
      description: '完成一个完整的统计分析项目',
      steps: [
        {
          id: 'step-1',
          title: '问题定义',
          description: '明确分析目标和问题',
          hints: ['定义研究问题', '确定分析方法']
        },
        {
          id: 'step-2',
          title: '数据准备',
          description: '收集和清洗数据',
          hints: ['数据收集', '数据清洗', '特征工程']
        },
        {
          id: 'step-3',
          title: '统计检验',
          description: '执行假设检验',
          hints: ['t检验', '卡方检验', 'ANOVA']
        },
        {
          id: 'step-4',
          title: '结果报告',
          description: '撰写分析报告',
          hints: ['可视化结果', '解释发现', '结论建议']
        }
      ],
      knowledgePoints: ['统计分析', '假设检验', '报告撰写'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l3-task-4',
      level: 'L3',
      title: '机器学习入门 - 分类',
      description: '实现一个简单的分类模型',
      steps: [
        {
          id: 'step-1',
          title: '数据准备',
          description: '准备特征和标签',
          hints: ['划分训练集测试集', '特征缩放']
        },
        {
          id: 'step-2',
          title: '选择模型',
          description: '选择合适的分类模型',
          hints: ['逻辑回归', 'KNN', '决策树']
        },
        {
          id: 'step-3',
          title: '训练模型',
          description: '训练和评估模型',
          hints: ['model.fit()', 'model.predict()']
        },
        {
          id: 'step-4',
          title: '模型评估',
          description: '评估模型性能',
          hints: ['准确率', '混淆矩阵', '分类报告']
        }
      ],
      knowledgePoints: ['机器学习', '分类', '模型评估'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    },
    {
      id: 'l3-task-5',
      level: 'L3',
      title: '综合数据分析项目',
      description: '完成一个端到端的数据分析项目',
      steps: [
        {
          id: 'step-1',
          title: '项目规划',
          description: '制定项目计划和目标',
          hints: ['定义业务问题', '制定分析计划']
        },
        {
          id: 'step-2',
          title: '数据处理',
          description: '完整的数据处理流程',
          hints: ['数据收集', '数据清洗', '特征工程']
        },
        {
          id: 'step-3',
          title: '分析建模',
          description: '数据分析和建模',
          hints: ['探索性分析', '统计建模', '机器学习']
        },
        {
          id: 'step-4',
          title: '可视化展示',
          description: '创建数据可视化仪表板',
          hints: ['创建多个图表', '组合展示', '解读结果']
        }
      ],
      knowledgePoints: ['综合项目', '端到端', '数据产品'],
      isCompleted: false,
      currentStep: 0,
      userCode: ''
    }
  ]

  return [...l1Tasks, ...l2Tasks, ...l3Tasks]
}

export const useTaskStore = create(
  persist<TaskStore>(
    (set) => ({
      // 初始状态
      tasks: createTasks(),
      currentTaskId: null,
      result: '',
      
      // 操作方法
      setTasks: (tasks) => set({ tasks }),
      setCurrentTaskId: (taskId) => set({ currentTaskId: taskId }),
      setTaskProgress: (taskId, step) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, currentStep: step } : task
        )
      })),
      setTaskCompleted: (taskId, completed) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, isCompleted: completed } : task
        )
      })),
      setUserCode: (taskId, code) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, userCode: code } : task
        )
      })),
      setResult: (result) => set({ result }),
      reset: () => set({
        tasks: createTasks(),
        currentTaskId: null,
        result: ''
      }),
    }),
    {
      name: 'task-storage',
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (version !== 2) {
          return {
            tasks: createTasks(),
            currentTaskId: null,
            result: '',
          };
        }
        return persistedState;
      },
    }
  )
)