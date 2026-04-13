import { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useMaterialStore } from '../store/materialStore';

const MaterialDetail = () => {
  const { materialId } = useParams<{ materialId: string }>();
  const navigate = useNavigate();
  const {
    getMaterialById,
    setCurrentMaterial,
    currentMaterial,
    incrementViewCount,
    incrementDownloadCount
  } = useMaterialStore();

  useEffect(() => {
    if (materialId) {
      const material = getMaterialById(materialId);
      if (material) {
        setCurrentMaterial(material);
        incrementViewCount(materialId);
      } else {
        navigate('/materials');
      }
    }
  }, [materialId, getMaterialById, setCurrentMaterial, incrementViewCount, navigate]);

  const handleDownload = () => {
    if (currentMaterial) {
      incrementDownloadCount(currentMaterial.id);
      // 模拟下载，实际项目中会打开文件URL
      window.open(currentMaterial.fileUrl, '_blank');
    }
  };

  if (!currentMaterial) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500 dark:text-gray-400">加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 面包屑导航 */}
      <div className="flex items-center gap-2 text-sm">
        <Link to="/" className="text-blue-500 hover:underline">首页</Link>
        <span>/</span>
        <Link to="/materials" className="text-blue-500 hover:underline">资料列表</Link>
        <span>/</span>
        <span className="text-gray-500 dark:text-gray-400">{currentMaterial.title}</span>
      </div>

      {/* 资料详情 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 左侧缩略图 */}
          <div className="md:col-span-1">
            {currentMaterial.thumbnail ? (
              <div className="h-64 md:h-full overflow-hidden">
                <img
                  src={currentMaterial.thumbnail}
                  alt={currentMaterial.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-64 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-gray-400 dark:text-gray-500">📄</span>
              </div>
            )}
          </div>

          {/* 右侧详情 */}
          <div className="md:col-span-2 p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                {currentMaterial.category}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                上传时间：{currentMaterial.uploadDate}
              </span>
            </div>

            <h1 className="text-2xl font-bold mb-4">{currentMaterial.title}</h1>

            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {currentMaterial.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {currentMaterial.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-6 mb-6">
              <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <span>👁️</span>
                <span>{currentMaterial.viewCount} 浏览</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <span>📥</span>
                <span>{currentMaterial.downloadCount} 下载</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <span>📦</span>
                <span>{currentMaterial.fileSize}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <span>📥</span>
                <span>下载资料</span>
              </button>
              <Link
                to="/materials"
                className="flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                <span>🔙</span>
                <span>返回列表</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 相关资料 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">相关资料</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 这里可以添加相关资料的推荐逻辑 */}
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            相关资料推荐功能开发中...
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaterialDetail;