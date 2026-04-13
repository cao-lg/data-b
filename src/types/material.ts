export interface Material {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  fileUrl: string;
  fileName: string;
  fileSize: string;
  uploadDate: string;
  viewCount: number;
  downloadCount: number;
  thumbnail?: string;
}

export interface MaterialCategory {
  id: string;
  name: string;
  count: number;
}
