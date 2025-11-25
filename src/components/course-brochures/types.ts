export type Brochure = {
  id: string;
  title: string;
  program: string;
  categoryId: string;
  description: string;
  highlights: string[];
  link: string;
  audience: string;
  format: string;
  lastUpdated: string;
  updatedAt: number;
  theme: {
    accent: string;
    accentDark: string;
  };
  statusTag?: {
    label: string;
    tone: 'success' | 'info';
  };
  isFavorite?: boolean;
};

export type FilterCategory = {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
};
