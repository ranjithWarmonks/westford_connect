import {
  Search, Upload
} from 'lucide-react';
import React from 'react';
import { useOutletContext } from 'react-router-dom';
import AllBrochuresIcon from '../assets/icons/brochures/categories/all-brochures.svg';
import DiplomasIcon from '../assets/icons/brochures/categories/diplomas-certs.svg';
import FavoritesIcon from '../assets/icons/brochures/categories/favorites.svg';
import FoundationCourses from '../assets/icons/brochures/categories/foundation-courses.svg';
import HndIcon from '../assets/icons/brochures/categories/hnd.svg';
import MBAProgramsIcon from '../assets/icons/brochures/categories/mba-programs.svg';
import PgDiplomas from '../assets/icons/brochures/categories/pg-diplomas.svg';
import TeacherTrainingIcon from '../assets/icons/brochures/categories/teacher-training.svg';
import UgProgramsIcon from '../assets/icons/brochures/categories/ug-programs.svg';
import BrochureCard from '../components/course-brochures/BrochureCard';
import CustomToast from '../components/common/CustomToast';
import FilterSidebar, { type FilterSection } from '../components/course-brochures/FilterSidebar';
import ShareBrochureModal from '../components/course-brochures/ShareBrochureModal';
import SortDropdown, { type SortOption } from '../components/course-brochures/SortDropdown';
import type { Brochure } from '../components/course-brochures/types';
import UploadBrochureDrawer from '../components/course-brochures/UploadBrochureDrawer';
import type { AppLayoutContext } from '../components/layout/AppLayout';
import { cn } from '../lib/utils/cn';

const brochureCatalog: Brochure[] = [
  {
    id: 'mba-marketing',
    title: 'MBA in Marketing Management',
    program: 'MBA Programs',
    categoryId: 'mba-programs',
    description:
      'Dive deep into consumer behavior, branding, digital marketing, and strategic communication. This program equips professionals with leadership skills to thrive in competitive markets, manage global teams, and drive measurable growth.',
    highlights: ['Program Overview', 'Curriculum Outline', 'Admissions Process'],
    link: 'https://online.fliphtml5.com/azdbv/wlncx/',
    audience: 'All Staff',
    format: 'PDF Brochure',
    lastUpdated: '3 days ago',
    updatedAt: new Date('2025-01-17').getTime(),
    theme: { accent: '#f97316', accentDark: '#c2410c' },
    statusTag: { label: 'Featured', tone: 'info' },
    isFavorite: true,
  },
  {
    id: 'doctorate-tech',
    title: 'Doctorate in Technology Management Strategic Engineering Leadership & Innovation',
    program: 'Doctorate Programs',
    categoryId: 'doctorate-programs',
    description:
      'Designed for innovators shaping the future of engineering leadership. Explore strategic decision-making, technology governance, digital transformation, and research methodologies crafted for senior leaders.',
    highlights: ['Program Structure', 'Research Roadmap', 'Capstone Guidelines'],
    link: 'https://online.fliphtml5.com/azdbv/wlncy/',
    audience: 'Faculty & Advisors',
    format: 'Interactive PDF',
    lastUpdated: '1 week ago',
    updatedAt: new Date('2025-01-10').getTime(),
    theme: { accent: '#8b5cf6', accentDark: '#6d28d9' },
    statusTag: { label: 'New Cohort', tone: 'success' },
    isFavorite: false,
  },
  {
    id: 'cmi-level-7',
    title: 'CMI Level 7 Strategic Leadership & Management',
    program: 'Executive Education',
    categoryId: 'executive-education',
    description:
      'Level 7 programs focus on high-level decision-making, change leadership, and organizational development. Equip learners with strategic frameworks to lead transformation and inspire teams.',
    highlights: ['Learner Outcomes', 'Assessment Matrix', 'Certification Details'],
    link: 'https://online.fliphtml5.com/azdbv/wlncz/',
    audience: 'Corporate Partners',
    format: 'Downloadable PDF',
    lastUpdated: '5 days ago',
    updatedAt: new Date('2025-01-14').getTime(),
    theme: { accent: '#22c55e', accentDark: '#15803d' },
    statusTag: { label: 'Chart Courses', tone: 'info' },
    isFavorite: false,
  },
  {
    id: 'mba-hr',
    title: 'MBA in Human Resource Management',
    program: 'MBA Programs',
    categoryId: 'mba-programs',
    description:
      'Build expertise in talent acquisition, organizational behavior, performance analytics, and global HR strategy. This brochure highlights pathways for HR professionals to become strategic partners.',
    highlights: ['Career Pathways', 'Module Timeline', 'Scholarship Plans'],
    link: 'https://online.fliphtml5.com/azdbv/wlnda/',
    audience: 'Admissions Team',
    format: 'Interactive PDF',
    lastUpdated: 'Yesterday',
    updatedAt: new Date('2025-01-19').getTime(),
    theme: { accent: '#0ea5e9', accentDark: '#0369a1' },
    statusTag: { label: 'Quick Access', tone: 'success' },
    isFavorite: true,
  },
];

const sortOptions: SortOption[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title-asc', label: 'Title A-Z' },
  { value: 'title-desc', label: 'Title Z-A' },
];

const filterSections: FilterSection[] = [
  {
    id: 'all-categories',
    title: '',
    categories: [
      { id: 'all', label: 'All Brochures', icon: <img src={AllBrochuresIcon} alt="" /> },
      { id: 'favorites', label: 'Favorites', icon: <img src={FavoritesIcon} alt="" /> },
      { id: 'mba-programs', label: 'MBA Programs', icon: <img src={MBAProgramsIcon} alt="" /> },
      { id: 'ug-programs', label: 'UG Programs', icon: <img src={UgProgramsIcon} alt="" /> },
      { id: 'hnd', label: 'HND', icon: <img src={HndIcon} alt="" /> },
      { id: 'pg-diplomas', label: 'PG Diplomas', icon: <img src={PgDiplomas} alt="" /> },
      { id: 'foundation-courses', label: 'Foundation Courses', icon: <img src={FoundationCourses} alt="" /> },
      { id: 'diplomas-certs', label: 'Diplomas / Certs', icon: <img src={DiplomasIcon} alt="" /> },
      { id: 'teacher-training', label: 'Teacher Training', icon: <img src={TeacherTrainingIcon} alt="" /> },
    ],
  },
]

const CourseBrochures: React.FC = () => {
  const { setPageTitle } = useOutletContext<AppLayoutContext>();
  const [brochures, setBrochures] = React.useState<Brochure[]>(brochureCatalog);
  const [activeFilter, setActiveFilter] = React.useState('all');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortBy, setSortBy] = React.useState(sortOptions[0].value);
  const [shareTarget, setShareTarget] = React.useState<Brochure | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [showToast, setShowToast] = React.useState(false);

  React.useEffect(() => {
    setPageTitle('Course Brochures');
  }, [setPageTitle]);

  const visibleBrochures = React.useMemo(() => {
    let filtered = [...brochures];

    if (activeFilter === 'favorites') {
      filtered = filtered.filter((item) => item.isFavorite);
    } else if (activeFilter !== 'all') {
      filtered = filtered.filter((item) => item.categoryId === activeFilter);
    }

    if (searchTerm.trim()) {
      const query = searchTerm.trim().toLowerCase();
      filtered = filtered.filter((item) =>
        [item.title, item.program, item.description].some((value) =>
          value.toLowerCase().includes(query)
        )
      );
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.updatedAt - b.updatedAt;
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'newest':
        default:
          return b.updatedAt - a.updatedAt;
      }
    });

    return filtered;
  }, [activeFilter, brochures, searchTerm, sortBy]);

  const handleToggleFavorite = React.useCallback((id: string) => {
    setBrochures((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
            ...item,
            isFavorite: !item.isFavorite,
          }
          : item
      )
    );
  }, []);

  const handleCopyLink = React.useCallback((link: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(link).catch(() => {
        // fallback is not essential for mock data
      });
    }

    setShowToast(true);
  }, []);

  return (
    <div className='h-full'>
      <div className="flex w-full flex-col overflow-hidden rounded-[10px] bg-white h-full lg:w-[calc(100dvw-91px)] shadow-[2px_2px_4px_0_rgba(0,0,0,0.10)]">
        <div className="border-b border-[#E6E6E6] px-4 py-4 sm:px-5 lg:py-[15px]">
          <div className="flex flex-row gap-3 sm:items-center sm:justify-between lg:justify-center lg:flex-row lg:gap-[15px]">
            <div className="relative max-lg:flex-1 lg:w-[399px]">
              <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Find a brochure by title or keyword..."
                className="w-full rounded-full border border-[#CACACA] bg-[#E6E6E6] py-3 pl-14 pr-4 text-sm text-[#111827] placeholder:text-black outline-none lg:w-[399px]"
              />
            </div>
            <div className="flex items-center justify-end sm:justify-center sm:gap-2 lg:justify-end">
              <SortDropdown value={sortBy} onChange={setSortBy} options={sortOptions} />
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col lg:flex-row lg:items-start">
          <div className="border-b border-[#E6E6E6] lg:w-[280px] lg:flex-shrink-0 lg:border-b-0 lg:border-r-2">
            <div className="border-b border-[#E6E6E6] px-4 py-4 lg:border-b lg:px-5 lg:py-6">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008080] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B5F59]"
              >
                <Upload className="h-4 w-4" />
                Upload Brochure
              </button>
            </div>
            <FilterSidebar
              sections={filterSections}
              activeCategory={activeFilter}
              onSelect={setActiveFilter}
            />
          </div>
          <div className="flex-1 overflow-visible p-4 sm:p-5 lg:h-[calc(100dvh-171px)] lg:overflow-y-auto lg:p-[15px]">
            {visibleBrochures.length > 0 ? (
              visibleBrochures.map((brochure) => (
                <BrochureCard
                  key={brochure.id}
                  brochure={brochure}
                  onShare={setShareTarget}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))
            ) : (
              <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F1F5F9]">
                  <Search className="h-7 w-7 text-[#94A3B8]" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-[#111827]">No brochures found</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7280]">
                  Try adjusting your filters or search terms. You can also upload a new brochure to keep the library fresh.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('all');
                    setSearchTerm('');
                  }}
                  className={cn(
                    'mt-6 inline-flex items-center gap-2 rounded-2xl border border-[#E4E7EC] px-4 py-2.5 text-sm font-medium text-[#475467] transition hover:bg-[#F5F7FA] cursor-pointer'
                  )}
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomToast
        title="Link Copied"
        message="The link to the Brochure has been successfully copied! Share it with others to explore the program details."
        show={showToast}
        onClose={() => setShowToast(false)}
      />
      <UploadBrochureDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <ShareBrochureModal
        brochure={shareTarget}
        onClose={() => setShareTarget(null)}
        onCopy={(link) => {
          handleCopyLink(link);
          setShareTarget(null);
        }}
      />
    </div>
  );
};

export default CourseBrochures;
