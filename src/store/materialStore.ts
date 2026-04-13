import { create } from 'zustand';
import { Material, MaterialCategory } from '../types/material';

// 模拟资料数据
const mockMaterials: Material[] = [
  {
    id: '1',
    title: 'React入门教程',
    description: 'React框架的基础入门教程，包含组件、状态管理等核心概念',
    category: '前端开发',
    tags: ['React', '前端', '入门'],
    fileUrl: 'https://example.com/react-tutorial.pdf',
    fileName: 'react-tutorial.pdf',
    fileSize: '2.5MB',
    uploadDate: '2024-01-15',
    viewCount: 1200,
    downloadCount: 850,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=React%20tutorial%20book%20cover&image_size=square'
  },
  {
    id: '2',
    title: 'TypeScript高级特性',
    description: '深入探讨TypeScript的高级特性，包括泛型、类型推断等',
    category: '前端开发',
    tags: ['TypeScript', '前端', '高级'],
    fileUrl: 'https://example.com/typescript-advanced.pdf',
    fileName: 'typescript-advanced.pdf',
    fileSize: '3.8MB',
    uploadDate: '2024-02-20',
    viewCount: 950,
    downloadCount: 620,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TypeScript%20advanced%20programming%20book&image_size=square'
  },
  {
    id: '3',
    title: 'Node.js后端开发',
    description: 'Node.js后端开发实战，包括Express框架的使用',
    category: '后端开发',
    tags: ['Node.js', '后端', 'Express'],
    fileUrl: 'https://example.com/nodejs-backend.pdf',
    fileName: 'nodejs-backend.pdf',
    fileSize: '4.2MB',
    uploadDate: '2024-03-10',
    viewCount: 880,
    downloadCount: 510,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Node.js%20backend%20development%20book&image_size=square'
  },
  {
    id: '4',
    title: 'Python数据分析',
    description: '使用Python进行数据分析的入门教程，包括Pandas、NumPy等库的使用',
    category: '数据分析',
    tags: ['Python', '数据分析', 'Pandas'],
    fileUrl: 'https://example.com/python-data-analysis.pdf',
    fileName: 'python-data-analysis.pdf',
    fileSize: '5.1MB',
    uploadDate: '2024-04-05',
    viewCount: 1500,
    downloadCount: 980,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Python%20data%20analysis%20book&image_size=square'
  },
  {
    id: '5',
    title: 'Docker容器化实践',
    description: 'Docker容器化技术的实践指南，包括容器编排等内容',
    category: 'DevOps',
    tags: ['Docker', '容器', 'DevOps'],
    fileUrl: 'https://example.com/docker-practice.pdf',
    fileName: 'docker-practice.pdf',
    fileSize: '3.5MB',
    uploadDate: '2024-05-12',
    viewCount: 720,
    downloadCount: 430,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Docker%20containerization%20book&image_size=square'
  },
  {
    id: '6',
    title: 'React Native移动开发',
    description: '使用React Native开发跨平台移动应用的教程',
    category: '移动开发',
    tags: ['React Native', '移动开发', '跨平台'],
    fileUrl: 'https://example.com/react-native.pdf',
    fileName: 'react-native.pdf',
    fileSize: '4.8MB',
    uploadDate: '2024-06-18',
    viewCount: 1100,
    downloadCount: 750,
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=React%20Native%20mobile%20development%20book&image_size=square'
  }
];

// 计算分类
const calculateCategories = (materials: Material[]): MaterialCategory[] => {
  const categoryMap = new Map<string, number>();
  
  materials.forEach(material => {
    categoryMap.set(material.category, (categoryMap.get(material.category) || 0) + 1);
  });
  
  return Array.from(categoryMap.entries()).map(([name, count]) => ({
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    count
  }));
};

interface MaterialStore {
  materials: Material[];
  filteredMaterials: Material[];
  categories: MaterialCategory[];
  selectedCategory: string | null;
  searchTerm: string;
  tags: string[];
  selectedTags: string[];
  sortBy: 'uploadDate' | 'viewCount' | 'downloadCount';
  sortOrder: 'asc' | 'desc';
  currentMaterial: Material | null;
  
  // 操作方法
  setMaterials: (materials: Material[]) => void;
  setSelectedCategory: (category: string | null) => void;
  setSearchTerm: (term: string) => void;
  setSelectedTags: (tags: string[]) => void;
  setSortBy: (sortBy: 'uploadDate' | 'viewCount' | 'downloadCount') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  getMaterialById: (id: string) => Material | undefined;
  setCurrentMaterial: (material: Material | null) => void;
  incrementViewCount: (id: string) => void;
  incrementDownloadCount: (id: string) => void;
  filterMaterials: () => void;
  getUniqueTags: () => string[];
}

export const useMaterialStore = create<MaterialStore>((set, get) => ({
  materials: mockMaterials,
  filteredMaterials: mockMaterials,
  categories: calculateCategories(mockMaterials),
  selectedCategory: null,
  searchTerm: '',
  tags: [],
  selectedTags: [],
  sortBy: 'uploadDate',
  sortOrder: 'desc',
  currentMaterial: null,
  
  setMaterials: (materials) => {
    set({
      materials,
      categories: calculateCategories(materials)
    });
    get().filterMaterials();
  },
  
  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
    get().filterMaterials();
  },
  
  setSearchTerm: (term) => {
    set({ searchTerm: term });
    get().filterMaterials();
  },
  
  setSelectedTags: (tags) => {
    set({ selectedTags: tags });
    get().filterMaterials();
  },
  
  setSortBy: (sortBy) => {
    set({ sortBy });
    get().filterMaterials();
  },
  
  setSortOrder: (order) => {
    set({ sortOrder: order });
    get().filterMaterials();
  },
  
  getMaterialById: (id) => {
    return get().materials.find(material => material.id === id);
  },
  
  setCurrentMaterial: (material) => {
    set({ currentMaterial: material });
  },
  
  incrementViewCount: (id) => {
    const materials = get().materials.map(material => 
      material.id === id ? { ...material, viewCount: material.viewCount + 1 } : material
    );
    set({ materials });
  },
  
  incrementDownloadCount: (id) => {
    const materials = get().materials.map(material => 
      material.id === id ? { ...material, downloadCount: material.downloadCount + 1 } : material
    );
    set({ materials });
  },
  
  filterMaterials: () => {
    const { materials, selectedCategory, searchTerm, selectedTags, sortBy, sortOrder } = get();
    
    let filtered = materials;
    
    // 按分类筛选
    if (selectedCategory) {
      filtered = filtered.filter(material => material.category === selectedCategory);
    }
    
    // 按搜索词筛选
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(material => 
        material.title.toLowerCase().includes(term) ||
        material.description.toLowerCase().includes(term) ||
        material.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }
    
    // 按标签筛选
    if (selectedTags.length > 0) {
      filtered = filtered.filter(material => 
        selectedTags.every(tag => material.tags.includes(tag))
      );
    }
    
    // 排序
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy];
      let bValue: any = b[sortBy];
      
      // 处理日期排序
      if (sortBy === 'uploadDate') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    set({ filteredMaterials: filtered });
  },
  
  getUniqueTags: () => {
    const tags = new Set<string>();
    get().materials.forEach(material => {
      material.tags.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }
}));
