import { ChevronDown, File, Link2, Paperclip, Plus, Search, Upload, UploadCloud, Users, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import AvatarPlaceholder from '../../assets/images/avatar-placeholder-2.png';
import BuildingIcon from '../../assets/icons/building.svg';

export type UploadBrochureDrawerProps = {
  open: boolean;
  onClose: () => void;
};

type CategoryOption = {
  id: string;
  name: string;
};

type IndividualUser = {
  id: string;
  name: string;
  position: string;
  email: string;
};

type GroupMember = {
  id: string;
  name: string;
  position: string;
};

type ProjectGroup = {
  id: string;
  name: string;
  members: GroupMember[];
};

const initialCategories: CategoryOption[] = [
  { id: 'mba', name: 'MBA Programs' },
  { id: 'doctorate', name: 'Doctorate Programs' },
  { id: 'diplomas', name: 'Professional Diplomas' },
  { id: 'executive', name: 'Executive Education' },
];

const audienceSegments = [
  { id: 'all', label: 'All Staff' },
  { id: 'individual-users', label: 'Individual Users' },
  { id: 'project-groups', label: 'Project Groups' },
];

const individualUsers: IndividualUser[] = [
  {
    id: 'user-ana',
    name: 'Ana Mendes',
    position: 'Senior Admissions Officer',
    email: 'ana.mendes@westford.edu',
  },
  {
    id: 'user-ravi',
    name: 'Ravi Patel',
    position: 'Programme Director, MBA',
    email: 'ravi.patel@westford.edu',
  },
  {
    id: 'user-lucy',
    name: 'Lucy Fernandez',
    position: 'Corporate Partnerships Lead',
    email: 'lucy.fernandez@westford.edu',
  },
  {
    id: 'user-omar',
    name: 'Omar Hussein',
    position: 'Student Success Manager',
    email: 'omar.hussein@westford.edu',
  },
  {
    id: 'user-joyce',
    name: 'Joyce Martin',
    position: 'Lead Academic Counsellor',
    email: 'joyce.martin@westford.edu',
  },
];

const projectGroups: ProjectGroup[] = [
  {
    id: 'grp-program-board',
    name: 'Program Board Leads',
    members: [
      { id: 'mbr-elena', name: 'Elena Petrova', position: 'Director, Doctorate Programmes' },
      { id: 'mbr-chris', name: 'Chris Walker', position: 'Programme Lead, MBA' },
      { id: 'mbr-fatima', name: 'Fatima Noor', position: 'Head of Executive Education' },
    ],
  },
  {
    id: 'grp-student-ambassadors',
    name: 'Student Ambassadors',
    members: [
      { id: 'mbr-samir', name: 'Samir Qureshi', position: 'MBA Student Ambassador' },
      { id: 'mbr-lina', name: 'Lina Al Said', position: 'Diploma Cohort Representative' },
      { id: 'mbr-ashley', name: 'Ashley Moore', position: 'Undergraduate Lead Ambassador' },
      { id: 'mbr-ian', name: 'Ian Carter', position: 'HND Student Liaison' },
    ],
  },
  {
    id: 'grp-corporate',
    name: 'Corporate Partners',
    members: [
      { id: 'mbr-samira', name: 'Samira Khan', position: 'Partnerships Manager' },
      { id: 'mbr-nigel', name: 'Nigel Scott', position: 'Enterprise Relations Lead' },
    ],
  },
  {
    id: 'grp-alumni',
    name: 'Alumni Relations Council',
    members: [
      { id: 'mbr-carmen', name: 'Carmen Silva', position: 'Alumni Relations Director' },
      { id: 'mbr-james', name: 'James Patel', position: 'Community Engagement Officer' },
      { id: 'mbr-dan', name: 'Danielle Brooks', position: 'Events Coordinator' },
      { id: 'mbr-kwame', name: 'Kwame Mensah', position: 'Regional Alumni Lead' },
    ],
  },
];

const UploadBrochureDrawer: React.FC<UploadBrochureDrawerProps> = ({ open, onClose }) => {
  const [categories, setCategories] = useState<CategoryOption[]>(initialCategories);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const [audienceMenuOpen, setAudienceMenuOpen] = useState(false);
  const [activeAudienceSegment, setActiveAudienceSegment] = useState(audienceSegments[0].id);
  const [audienceSearch, setAudienceSearch] = useState('');
  const [selectedAllStaff, setSelectedAllStaff] = useState(true);
  const [selectedIndividuals, setSelectedIndividuals] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [activeGroupMembersId, setActiveGroupMembersId] = useState<string | null>(null);
  const audiencePopoverRef = useRef<HTMLDivElement>(null);
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
  const attachmentMenuRef = useRef<HTMLDivElement>(null);
  const [addLinkOpen, setAddLinkOpen] = useState(false);
  const [linkDisplayText, setLinkDisplayText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const handleAddCategory = () => {
    const trimmedName = newCategoryName.trim();
    if (!trimmedName) {
      return;
    }

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const uniqueId = slug || `category-${categories.length + 1}`;

    const newCategory: CategoryOption = {
      id: uniqueId,
      name: trimmedName,
    };

    setCategories((prev) => {
      const alreadyExists = prev.some((category) => category.id === newCategory.id);
      if (alreadyExists) {
        return prev;
      }
      return [...prev, newCategory];
    });

    setSelectedCategory(newCategory.id);
    setNewCategoryName('');
    setAddCategoryOpen(false);
    setCategoryMenuOpen(false);
  };

  const selectedCategoryLabel = useMemo(() => {
    if (!selectedCategory) return '';
    return categories.find((category) => category.id === selectedCategory)?.name ?? '';
  }, [categories, selectedCategory]);

  const selectedAudienceNames = useMemo(() => {
    const labels: string[] = [];

    if (selectedAllStaff) {
      labels.push('All Staff');
    }

    selectedIndividuals.forEach((id) => {
      const user = individualUsers.find((item) => item.id === id);
      if (user) {
        labels.push(user.name);
      }
    });

    selectedGroups.forEach((id) => {
      const group = projectGroups.find((item) => item.id === id);
      if (group) {
        labels.push(group.name);
      }
    });

    return labels;
  }, [selectedAllStaff, selectedGroups, selectedIndividuals]);

  const audienceSearchPlaceholder = useMemo(() => {
    if (activeAudienceSegment === 'individual-users') {
      return 'Search people by name or email';
    }

    if (activeAudienceSegment === 'project-groups') {
      return 'Search groups by name';
    }

    return '';
  }, [activeAudienceSegment]);

  const filteredIndividuals = useMemo(() => {
    if (activeAudienceSegment !== 'individual-users') {
      return [];
    }

    if (!audienceSearch.trim()) {
      return individualUsers;
    }

    const query = audienceSearch.trim().toLowerCase();
    return individualUsers.filter((user) => {
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.position.toLowerCase().includes(query)
      );
    });
  }, [activeAudienceSegment, audienceSearch]);

  const filteredGroups = useMemo(() => {
    if (activeAudienceSegment !== 'project-groups') {
      return [];
    }

    if (!audienceSearch.trim()) {
      return projectGroups;
    }

    const query = audienceSearch.trim().toLowerCase();
    return projectGroups.filter((group) => {
      const matchesGroup = group.name.toLowerCase().includes(query);
      const matchesMember = group.members.some((member) => member.name.toLowerCase().includes(query));
      return matchesGroup || matchesMember;
    });
  }, [activeAudienceSegment, audienceSearch]);

  useEffect(() => {
    if (!categoryMenuOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!categoryDropdownRef.current?.contains(event.target as Node)) {
        setCategoryMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [categoryMenuOpen]);

  useEffect(() => {
    if (!audienceMenuOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!audiencePopoverRef.current?.contains(event.target as Node)) {
        setAudienceMenuOpen(false);
        setAudienceSearch('');
        setActiveGroupMembersId(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAudienceMenuOpen(false);
        setAudienceSearch('');
        setActiveGroupMembersId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [audienceMenuOpen]);

  const toggleIndividualSelection = (audienceId: string) => {
    setSelectedIndividuals((prev) => {
      if (prev.includes(audienceId)) {
        return prev.filter((id) => id !== audienceId);
      }
      return [...prev, audienceId];
    });
  };

  const toggleGroupSelection = (groupId: string) => {
    setSelectedGroups((prev) => {
      if (prev.includes(groupId)) {
        return prev.filter((id) => id !== groupId);
      }
      return [...prev, groupId];
    });
  };

  const handleAudienceSegmentChange = (segmentId: string) => {
    if (segmentId === activeAudienceSegment) {
      return;
    }

    setActiveAudienceSegment(segmentId);
    setAudienceSearch('');
    setActiveGroupMembersId(null);

    if (segmentId === 'all') {
      setSelectedAllStaff(true);
      setSelectedIndividuals([]);
      setSelectedGroups([]);
      return;
    }

    setSelectedAllStaff(false);
    setSelectedIndividuals([]);
    setSelectedGroups([]);
  };

  const selectedAudienceSummary = useMemo(() => {
    if (selectedAudienceNames.length === 0) {
      return 'Who is this brochure for?';
    }

    if (selectedAudienceNames.length <= 2) {
      return selectedAudienceNames;
    }

    const [first, second] = selectedAudienceNames;
    return [first, second, `+${selectedAudienceNames.length - 2} more`];
  }, [selectedAudienceNames]);

  const closeAudienceMenu = () => {
    setAudienceMenuOpen(false);
    setAudienceSearch('');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!attachmentMenuRef.current) {
        return;
      }

      if (!attachmentMenuRef.current.contains(event.target as Node)) {
        setAttachmentMenuOpen(false);
      }
    };

    if (attachmentMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [attachmentMenuOpen]);

  const closeAddLinkModal = () => {
    setAddLinkOpen(false);
    setLinkDisplayText('');
    setLinkUrl('');
  };

  const handleInsertLink = () => {
    const displayText = linkDisplayText.trim();
    const url = linkUrl.trim();

    if (!displayText || !url) {
      return;
    }

    closeAddLinkModal();
  };

  const closeDrawer = () => {
    setCategoryMenuOpen(false);
    setAddCategoryOpen(false);
    setAttachmentMenuOpen(false);
    closeAddLinkModal();
    closeAudienceMenu();
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-40 flex justify-end transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-[#0F172A]/40 cursor-pointer" onClick={closeDrawer} />
      <aside className={`relative w-full max-w-[641px] bg-[#1C2745] text-white shadow-[5px] border-t-[6px] border-t-[#232725] flex flex-col mt-16 h-[calc(100%-64px)] transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="px-6 py-5 flex items-center justify-between">
          <div className='flex items-center gap-2.5'>
            <div className="border-2 border-[#DE4A2C] rounded-full h-5"></div>
            <h2 className="text-lg font-semibold text-white">Upload Brochure</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-white text-black hover:bg-[#F3F4F6] transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4 stroke-3" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-8 py-9 bg-white m-[15px] rounded-[5px]">
          <div className="flex items-center justify-between mb-6">
            <label className="flex-1 text-[15px] font-semibold text-black">Title</label>
            <input
              type="text"
              placeholder="Add a clear, concise file title"
              className="w-[419px] rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>

          <div className="flex items-start justify-between mb-6">
            <label className="text-[15px] font-semibold text-black mt-3">
              Category<span className="text-red-500">*</span>
            </label>
            <div ref={categoryDropdownRef} className="relative w-[419px]">
              <button
                type="button"
                onClick={() => setCategoryMenuOpen((prev) => !prev)}
                className="w-full inline-flex items-center justify-between rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] cursor-pointer"
                aria-haspopup="listbox"
                aria-expanded={categoryMenuOpen}
              >
                <span className={selectedCategoryLabel ? 'text-[#111827]' : 'text-[#535352]'}>
                  {selectedCategoryLabel || 'Choose a relevant category'}
                </span>
                <ChevronDown className="w-4 h-4 text-[#475467]" />
              </button>

              {categoryMenuOpen && (
                <div className="absolute right-0 mt-2 w-full rounded-md border border-[#E2E8F0] bg-white shadow-lg z-10">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryMenuOpen(false);
                      setAddCategoryOpen(true);
                    }}
                    className="cursor-pointer w-full flex items-center gap-2 px-5 py-3 text-sm font-semibold text-black hover:bg-[#EFF6FF] border-b border-[#E6E6E6]"
                  >
                    <Plus className="w-4 h-4 text-[#1E88E5] stroke-3" />
                    Add New Category
                  </button>
                  <div className="max-h-48 overflow-y-auto">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(category.id);
                          setCategoryMenuOpen(false);
                        }}
                        className={`cursor-pointer w-full text-left px-5 py-3 text-sm font-semibold hover:bg-[#F1F5F9] border-b border-[#E6E6E6] ${category.id === selectedCategory ? 'bg-[#EFF6FF] text-[#1C64F2] font-semibold' : 'text-[#111827]'
                          }`}
                        role="option"
                        aria-selected={category.id === selectedCategory}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <label className="text-[15px] font-semibold text-black">
              Audience<span className="text-red-500">*</span>
            </label>
            <div className="relative" ref={audiencePopoverRef}>
              <button
                type="button"
                onClick={() => setAudienceMenuOpen((prev) => !prev)}
                className={`w-[419px] flex items-center justify-between gap-3 rounded-[5px] border px-[7px] py-1 text-left text-sm transition focus:outline-none cursor-pointer border-[#E6E6E6]`}
                aria-haspopup="dialog"
                aria-expanded={audienceMenuOpen}
              >
                <div className="flex flex-wrap items-center gap-2 min-h-[32px]">
                  {Array.isArray(selectedAudienceSummary) ? (
                    selectedAudienceSummary.map((label) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#E6E6E6] px-[5px] py-[3px] text-xs font-semibold text-black"
                      >
                        <div className="flex items-center justify-center rounded-full border-[1.5px] border-[#E6E6E6] w-6 h-6">
                          <svg width="13" height="16" viewBox="0 0 13 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9.53308 5.71694H13V6.25728C12.0161 6.41815 11.7643 6.65326 11.3653 7.96494C11.0322 8.93426 10.1684 11.6484 8.91716 16H8.13468C7.31734 13.6613 6.55036 11.4174 5.70203 9.02501H5.66716C4.88468 11.4174 4.1177 13.7355 3.40107 16H2.61859C2.16538 14.4161 1.03427 10.5512 0 6.97499V0C0.499702 1.83552 3.19964 11.075 3.71484 12.7992H3.7497C4.46633 10.6089 5.21394 8.21655 5.91508 5.80768H6.63171C7.48391 8.17943 8.31675 10.5883 9.14958 12.8528H9.18445C9.78099 10.9142 10.3814 8.45166 10.5828 7.56896C10.7998 6.65326 10.7339 6.38515 9.53308 6.25728V5.71694Z" fill="#DE4A2C" />
                          </svg>
                        </div>
                        {label}
                      </span>
                    ))
                  ) : (
                    <span className={`text-sm ${selectedAudienceNames.length > 0 ? 'text-[#111827]' : 'text-[#535352]'}`}>
                      {selectedAudienceSummary}
                    </span>
                  )}
                </div>
              </button>

              {audienceMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-full rounded-[5px] border border-[#E6E6E6] bg-white">
                  <div className="px-2.5 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {audienceSegments.map((segment) => {
                        const isActive = activeAudienceSegment === segment.id;
                        return (
                          <button
                            key={segment.id}
                            type="button"
                            onClick={() => handleAudienceSegmentChange(segment.id)}
                            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${isActive
                              ? 'bg-[#1E88E5] text-white'
                              : 'bg-[#232725] text-white'
                              }`}
                          >
                            {segment.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* If active segment is not all staff show search and list */}
                  <div className="mt-[13px] mx-2.5">
                    {activeAudienceSegment === 'all' ? (
                      <div className="mb-[13px] aspect-square rounded-[5px] border border-[#E6E6E6] flex flex-col items-center justify-center gap-5">
                        <img src={BuildingIcon} className="w-[102px] h-[92px]" />
                        <p className="text-[#535352] text-sm font-medium">This resource will be shared with all Westford staff.</p>
                      </div>
                    ) : (
                      <>
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
                          <input
                            type="search"
                            value={audienceSearch}
                            onChange={(event) => setAudienceSearch(event.target.value)}
                            placeholder={audienceSearchPlaceholder}
                            className="w-full rounded-[5px] border border-[#E2E8F0] bg-[#232725] py-3 pl-11 pr-4 text-sm text-white font-medium placeholder:text-white outline-none"
                          />
                        </div>

                        <div className="mt-3 px-2.5 pb-4">
                          {activeAudienceSegment === 'individual-users' ? (
                            filteredIndividuals.length === 0 ? (
                              <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                                No matches found. Try a different search term.
                              </div>
                            ) : (
                              <div>
                                {filteredIndividuals.map((user) => {
                                  const isSelected = selectedIndividuals.includes(user.id);
                                  return (
                                    <button
                                      key={user.id}
                                      type="button"
                                      onClick={() => toggleIndividualSelection(user.id)}
                                      className={`flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer ${isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                        }`}
                                    >
                                      <img
                                        src={AvatarPlaceholder}
                                        alt={`${user.name} avatar`}
                                        className="h-10 w-10 rounded-full object-cover"
                                      />
                                      <div className="flex flex-1 flex-col">
                                        <span className="text-base font-semibold text-black">{user.name}</span>
                                        <span className="text-sm font-normal text-[#535352]">{user.position}</span>
                                      </div>
                                      {isSelected && (
                                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#9A9A9A]">
                                          <X className="h-4 w-4 text-[#9A9A9A]" strokeWidth={2.5} />
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )
                          ) : filteredGroups.length === 0 ? (
                            <div className="px-3 py-10 text-center text-sm text-[#64748B]">
                              No matches found. Try a different search term.
                            </div>
                          ) : (
                            <div>
                              {filteredGroups.map((group) => {
                                const isSelected = selectedGroups.includes(group.id);
                                const memberCountLabel = `${group.members.length} ${group.members.length === 1 ? 'Member' : 'Members'}`;
                                const showMembers = activeGroupMembersId === group.id;

                                return (
                                  <div key={group.id} className="relative">
                                    <button
                                      type="button"
                                      onClick={() => toggleGroupSelection(group.id)}
                                      className={`flex w-full items-center gap-4 border-b border-[#E6E6E6] p-2.5 text-left transition cursor-pointer ${isSelected ? 'bg-[#E1E6EE]' : 'bg-white hover:bg-[#E1E6EE]'
                                        }`}
                                    >
                                      <img
                                        src={AvatarPlaceholder}
                                        alt={`${group.name} placeholder`}
                                        className="h-10 w-10 rounded-full object-cover"
                                      />
                                      <div className="flex flex-1 items-center justify-between gap-4">
                                        <div className="flex flex-col">
                                          <span className="text-base font-semibold text-[#0F172A]">{group.name}</span>
                                          <button
                                            type="button"
                                            onClick={(event) => {
                                              event.stopPropagation();
                                              setActiveGroupMembersId((prev) => (prev === group.id ? null : group.id));
                                            }}
                                            className="flex items-center gap-1 mt-1 w-max text-xs text-[#535352] cursor-pointer"
                                          >
                                            <Users className='w-[14px] h-[14px]' />
                                            {memberCountLabel}
                                          </button>
                                        </div>
                                      </div>
                                      {isSelected && (
                                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#9A9A9A]">
                                          <X className="h-4 w-4 text-[#9A9A9A]" strokeWidth={2.5} />
                                        </span>
                                      )}
                                    </button>

                                    {showMembers && (
                                      <div className="absolute left-0 rounded-[10px] border-[5px] border-[#E6E6E6] bg-[#2D3857] px-2.5 z-50 w-[300px]">
                                        <div className="max-h-48 overflow-y-auto">
                                          {group.members.map((member) => (
                                            <div key={member.id} className="flex items-center gap-3 border-b border-b-[#E6E6E6] py-2.5">
                                              <img
                                                src={AvatarPlaceholder}
                                                alt={`${member.name} avatar`}
                                                className="h-8 w-8 rounded-full object-cover"
                                              />
                                              <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-white">{member.name}</span>
                                                <span className="text-xs text-white">{member.position}</span>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start justify-between mb-6">
            <label className="text-[15px] font-semibold text-black">Description</label>
            <textarea
              rows={4}
              placeholder="Write the full update here..."
              className="w-[419px] rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
            />
          </div>

          <div className="flex items-start justify-between mb-6">
            <label className="text-[15px] font-semibold text-black">Upload File</label>
            <div className="w-[419px] rounded-[5px] border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-14 text-center space-y-3">
              <File className="mx-auto h-10 w-10 text-[#9A9A9A]" />
              <label htmlFor="upload-file" className="text-sm text-[#475467]">
                <input id="upload-file" type="file" className="hidden" />
                <span className='cursor-pointer'>Drag and drop a file, or&nbsp;</span>
                <span className="font-semibold text-[#1E88E5] underline underline-offset-4 cursor-pointer">
                  upload from device
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div className="flex-1"></div>
            <div className="w-[419px] text-[#535352] font-semibold text-[15px] text-center">Or</div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <label className="text-[15px] font-semibold text-black">Attachments</label>
            <div ref={attachmentMenuRef} className="relative w-[419px]">
              <button
                type="button"
                onClick={() => setAttachmentMenuOpen((prev) => !prev)}
                className="w-full inline-flex items-center justify-between rounded-[5px] border border-[#E6E6E6] px-4 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F3F4F6] transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Paperclip className="w-4 h-4" />
                  Add Attachment(s)
                </span>
              </button>

              {attachmentMenuOpen && (
                <div className="absolute left-0 mt-2 w-60 rounded-xl bg-[#111827] py-2 shadow-lg z-10">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Attach from Cloud
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentMenuOpen(false);
                      setAddLinkOpen(true);
                    }}
                    className="cursor-pointer flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                  >
                    <Link2 className="h-4 w-4" />
                    Add Link
                  </button>
                </div>
              )}
            </div>
          </div>
          <footer className="px-6 pt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={closeDrawer}
              className="cursor-pointer inline-flex items-center justify-center rounded-full border border-[#E6E6E6] px-10 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F3F4F6] transition"
            >
              Cancel
            </button>
            <button
              type="button"
              className="cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-10 py-2.5 text-sm font-semibold text-white hover:bg-[#C62828] transition"
            >
              Upload
            </button>
          </footer>
        </div>
      </aside>

      {addCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={() => { setAddCategoryOpen(false); setNewCategoryName(''); }}>
          <div className="w-full max-w-[480px] rounded-[10px] bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-[25px] pt-[25px]">
              <div className="flex items-center gap-[5px]">
                <Plus className="w-6 h-6" />
                <h3 className="text-[18px] font-semibold text-black">Add New Category</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddCategoryOpen(false);
                  setNewCategoryName('');
                }}
                className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0] cursor-pointer"
                aria-label="Close add category modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-[25px] pt-6 pb-6">
              <div className="mb-[10px]">
                <label className="block mb-[5px] text-[15px] font-semibold text-black" htmlFor="new-category-name">
                  Category Name<span className="text-red-500">*</span>
                </label>
                <input
                  id="new-category-name"
                  type="text"
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  placeholder="e.g., HR Policies, Course Materials"
                  className="w-full rounded-[5px] border border-[#E6E6E6] p-[10px] text-[15px] text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                />
              </div>

              <div>
                <label className="block mb-[5px] text-[15px] font-semibold text-black" htmlFor="new-category-icon">
                  Icon<span className="text-red-500">*</span>
                </label>
                <label
                  htmlFor="new-category-icon"
                  className="flex items-center gap-[10px] rounded-[5px] border border-solid border-[#E6E6E6] p-[10px] cursor-pointer"
                >
                  <div className="size-[20px] flex items-center justify-center">
                    <Upload className="w-5 h-5 text-[#535352]" />
                  </div>
                  <span className="text-[14px] text-[#535352]">Upload File</span>
                  <input id="new-category-icon" type="file" className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-center gap-[10px] px-[25px] pb-[25px]">
              <button
                type="button"
                onClick={() => {
                  setAddCategoryOpen(false);
                  setNewCategoryName('');
                }}
                className="inline-flex items-center justify-center rounded-[25px] border border-[#CACACA] px-[15px] py-[10px] w-[130px] text-[14px] font-semibold text-black hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCategory}
                className="inline-flex items-center justify-center rounded-[25px] bg-[#DE4A2C] px-[25px] py-[10px] w-[130px] text-[14px] font-semibold text-white hover:bg-[#C62828] transition cursor-pointer whitespace-nowrap"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}

      {addLinkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={closeAddLinkModal}>
          <div className="relative w-full max-w-[420px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={closeAddLinkModal}
              className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer"
              aria-label="Close"
            >
              <X className="h-3 w-3 stroke-3" />
            </button>
            <div className="px-6 pt-5">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-[#111827]">
                <Paperclip className='-rotate-45 stroke-[#9A9A9A] stroke-2' />
                Add Link
              </h3>
            </div>
            <div className="px-6 py-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="attachment-link-text">
                  Display Text
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="attachment-link-text"
                  type="text"
                  value={linkDisplayText}
                  onChange={(event) => setLinkDisplayText(event.target.value)}
                  placeholder="Give the link a name"
                  className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#111827] mb-1" htmlFor="attachment-link-url">
                  URL
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="attachment-link-url"
                  type="url"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-[5px] border border-[#E2E8F0] px-4 py-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-10 pb-4">
              <button
                type="button"
                onClick={closeAddLinkModal}
                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full border border-[#E2E8F0] px-6 py-2.5 text-sm font-medium text-[#475467] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleInsertLink}
                className="flex-1 cursor-pointer inline-flex items-center justify-center rounded-full bg-[#DE4A2C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C62828] transition"
              >
                Insert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadBrochureDrawer;