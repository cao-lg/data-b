import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMaterialStore } from '../store/materialStore';

const MaterialList = () => {
  const {
    filteredMaterials,
    categories,
    selectedCategory,
    searchTerm,
    selectedTags,
    sortBy,
    sortOrder,
    setSelectedCategory,
    setSearchTerm,
    setSelectedTags,
    setSortBy,
    setSortOrder,
    getUniqueTags
  } = useMaterialStore();

  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    setTags(getUniqueTags());
  }, []);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [newSortBy, newSortOrder] = e.target.value.split('-');
    setSortBy(newSortBy as 'uploadDate' | 'viewCount' | 'downloadCount');
    setSortOrder(newSortOrder as 'asc' | 'desc');
  };

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6">资料列表</h1>
        
        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="搜索资料..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </div>
          </div>
        </div>

        {/* 筛选和排序 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                !selectedCategory
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              全部
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.name)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === category.name
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {category.name} ({category.count})
              </button>
            ))}
          </div>

          {/* 排序 */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">排序：</label>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={handleSortChange}
              className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="uploadDate-desc">最新上传</option>
              <option value="uploadDate-asc">最早上传</option>
              <option value="viewCount-desc">最多浏览</option>
              <option value="viewCount-asc">最少浏览</option>
              <option value="downloadCount-desc">最多下载</option>
              <option value="downloadCount-asc">最少下载</option>
            </select>
          </div>
        </div>

        {/* 标签筛选 */}
        {tags.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium mb-2">标签筛选：</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-2 py-1 rounded-full text-xs ${
                    selectedTags.includes(tag)
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 资料列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMaterials.length > 0 ? (
          filteredMaterials.map((material) => (
            <Link
              to={`/materials/${material.id}`}
              key={material.id}
              className="block group"
            >
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-transform hover:scale-105 hover:shadow-lg">
                {material.thumbnail && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={material.thumbnail}
                      alt={material.title}
                      className="w-full h-full object-cover transition-transform group-hover:scale-110"
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs font-medium">
                      {material.category}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {material.uploadDate}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-blue-500 transition-colors">
                    {material.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                    {material.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {material.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        👁️ {material.viewCount}
                      </span>
                      <span className="flex items-center gap-1">
                        📥 {material.downloadCount}
                      </span>
                    </div>
                    <span>{material.fileSize}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              没有找到符合条件的资料
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaterialList;