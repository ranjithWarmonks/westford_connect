import { Check, Edit, Upload, X } from 'lucide-react';
import React from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import AvatarPlaceholder from '../assets/images/avatar-placeholder-2.png';
import EmployeeRegistrationIcon from '../assets/icons/profile-tabs/employee-registration.svg';
import GeneralInfoIcon from '../assets/icons/profile-tabs/general-info.svg';
import OfficialDocumentsIcon from '../assets/icons/profile-tabs/official-documents.svg';
import OtherInfoIcon from '../assets/icons/profile-tabs/other-info.svg';
import ProfessionalRecordsIcon from '../assets/icons/profile-tabs/professional-records.svg';
import type { AppLayoutContext } from '../components/layout/AppLayout';
import ProfessionalRecords from '../components/profile/ProfessionalRecords';
import OfficialDocuments from '../components/profile/OfficialDocuments';
import OtherInfo from '../components/profile/OtherInfo';
import CustomToast from '../components/common/CustomToast';
import Tooltip from '../components/ui/Tooltip';

type InfoItem = {
    label: string;
    value: string;
    inputType?: 'text' | 'gender' | 'file';
    span?: number;
};

type InfoSectionProps = {
    title: string;
    accentColor?: string;
    items: InfoItem[];
    isEditing: boolean;
    onChange: (label: string, value: string) => void;
};

const InfoSection: React.FC<InfoSectionProps> = ({ title, items, accentColor, isEditing, onChange }) => (
    <section className={`rounded-2xl border-2 border-[#E6E6E6] bg-white p-4 shadow-[0px_2px_4px_0px_#0000001A] sm:p-6`}>
        <div className='mb-6 flex flex-wrap items-center gap-2.5'>
            <div className={`w-1 h-5 rounded-full`} style={{ backgroundColor: accentColor }}></div>
            <h2 className="text-lg font-normal">{title}</h2>
        </div>

        <dl className="grid gap-x-[94px] gap-y-9 md:grid-cols-3">
            {items.map((item) => (
                <div key={item.label} className={`space-y-2 ${item.span === 2 ? 'md:col-span-2' : ''}`}>
                    {item.inputType === 'text' ? (
                        <>
                            <label className="mb-3 block text-sm font-medium sm:text-[15px]">{item.label}</label>
                            <input
                                type="text"
                                value={item.value}
                                readOnly={!isEditing}
                                onChange={(e) => onChange(item.label, e.target.value)}
                                className={`w-full rounded-[5px] border border-[#E6E6E6] p-2.5 text-[14px] leading-0 text-[#1C2745] outline-none bg-white`}
                            />
                        </>
                    ) : item.inputType === 'file' ? (
                        <>
                            {isEditing ? (
                                <div className='relative inline-block'>
                                    <span className="mb-2 inline-block text-sm font-medium sm:text-[15px]">{item.label}</span>
                                    <label htmlFor={item.label}>
                                        <input
                                            type="file"
                                            className="hidden"
                                            id={item.label}
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) onChange(item.label, URL.createObjectURL(file));
                                            }}
                                        />
                                        <div className="cursor-pointer flex w-full items-center gap-2.5 rounded-[5px] border border-[#E6E6E6] p-2 sm:w-fit">
                                            <div className="text-[#535352]">Upload</div>
                                            <Upload className='bg-[#1E88E5] rounded-full text-white p-1 w-6 h-6 mx-auto' />
                                        </div>
                                    </label>
                                    {item.value && (
                                        <img
                                            src={item.value}
                                            alt={item.label}
                                            className="mt-4 h-20 w-20 -translate-y-0 rounded-full object-cover sm:absolute sm:left-[calc(100%+30px)] sm:top-1/2 sm:mt-0 sm:h-[89px] sm:w-[89px] sm:-translate-y-1/2"
                                        />
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-4 lg:-mt-10 lg:flex-row lg:items-center lg:gap-[30px]">
                                    {item.value && (
                                        <img
                                            src={item.value}
                                            alt={item.label}
                                            className="h-24 w-24 rounded-full object-cover sm:h-[125px] sm:w-[125px]"
                                        />
                                    )}
                                    <div className="text-center lg:text-left">
                                        <div className="text-xl font-semibold">Hanil Das</div>
                                        <div className="text-sm text-[#535352] sm:text-[15px]">CEO & Co-Founder</div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : item.inputType === 'gender' ? (
                        <>
                            <label className="mb-2 block text-sm font-medium sm:text-[15px]">{item.label}</label>
                            {isEditing ? (
                                <div className="flex items-center gap-6">
                                    {['Male', 'Female'].map((genderOption) => {
                                        const isSelected = item.value === genderOption;
                                        return (
                                            <label
                                                key={genderOption}
                                                className="flex items-center gap-2 cursor-pointer select-none"
                                                onClick={() => onChange(item.label, genderOption)}
                                            >
                                                <div
                                                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'border-[#1E88E5] bg-[#1E88E5]' : 'border-[#E6E6E6] bg-white'
                                                        }`}
                                                >
                                                    {isSelected && <Check className="text-white w-6 h-6" strokeWidth={3} />}
                                                </div>
                                                <span className="text-sm">{genderOption}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <Check className="text-white bg-[#0198F1] rounded-full stroke-3" />
                                    <span className="text-sm font-medium">{item.value}</span>
                                </div>
                            )}
                        </>
                    ) : (
                        <dd className="text-sm font-medium text-[#1C2745] sm:text-base">{item.value}</dd>
                    )}
                </div>
            ))}
        </dl>
    </section>
);

type TabId = 'general' | 'records' | 'official' | 'info' | 'registration';

const Profile: React.FC = () => {
    const { setPageTitle } = useOutletContext<AppLayoutContext>();
    const location = useLocation();
    const [activeTab, setActiveTab] = React.useState<TabId>('general');
    const [isEditing, setIsEditing] = React.useState(false);
    const [toast, setToast] = React.useState<{ show: boolean; title: string; message: string }>({
        show: false,
        title: '',
        message: '',
    });

    // store original data
    const [personalInfo, setPersonalInfo] = React.useState<InfoItem[]>([
        { label: 'Full Name', value: 'Hanil Das', inputType: 'text' },
        { label: 'Date of Birth', value: '31/10/1979', inputType: 'text' },
        { label: 'Profile Picture', value: AvatarPlaceholder, inputType: 'file' },
        { label: 'Gender', value: 'Male', inputType: 'gender' },
        { label: 'Nationality', value: 'Indian', inputType: 'text' },
        { label: 'Religion', value: 'Hinduism', inputType: 'text' },
        { label: 'Marital Status', value: 'Married', inputType: 'text' },
        { label: 'Blood Group', value: 'O+', inputType: 'text' },
        { label: 'Residential Status', value: 'Residence Visa Holder', inputType: 'text' },
        { label: 'Personal Number', value: '+971 55 123 4567', inputType: 'text' },
        { label: 'Personal Email', value: 'hanildas@gmail.com', inputType: 'text' },
        { label: 'Present Address', value: 'Dubai, UAE', inputType: 'text' },
    ]);

    const [officialInfo, setOfficialInfo] = React.useState<InfoItem[]>([
        { label: 'Employee ID', value: '001', inputType: 'text' },
        { label: 'Employment Type', value: 'Permanent', inputType: 'text' },
        { label: 'Date of Joining', value: 'N/A', inputType: 'text' },
        { label: 'Designation', value: 'CEO & Co-Founder', inputType: 'text' },
        { label: 'Official Email', value: 'hanil@westford.org.uk', inputType: 'text' },
        { label: 'Official Number', value: '+971 55 123 4567', inputType: 'text' },
        { label: 'Business Unit', value: 'Westford', inputType: 'text' },
        { label: 'Division', value: 'N/A', inputType: 'text' },
        { label: 'Location', value: 'N/A', inputType: 'text' },
        { label: 'Reporting Manager', value: 'N/A', inputType: 'text' },
    ]);

    const [emergencyContact, setEmergencyContact] = React.useState<InfoItem[]>([
        { label: 'Contact Name', value: 'Hanil Das', inputType: 'text' },
        { label: 'Contact Number', value: '+971 55 123 4567', inputType: 'text' },
    ]);

    const [backup, setBackup] = React.useState({ personalInfo, officialInfo, emergencyContact });

    React.useEffect(() => {
        setPageTitle('My Profile');
    }, [setPageTitle, location.pathname]);

    const handleEdit = () => {
        setBackup({ personalInfo, officialInfo, emergencyContact });
        setIsEditing(true);
    };

    const handleCancel = () => {
        setPersonalInfo(backup.personalInfo);
        setOfficialInfo(backup.officialInfo);
        setEmergencyContact(backup.emergencyContact);
        setIsEditing(false);
    };

    const handleSave = () => {
        console.log('Saving data...', { personalInfo, officialInfo, emergencyContact });
        setIsEditing(false);
    };

    const handleChange = (
        sectionSetter: React.Dispatch<React.SetStateAction<InfoItem[]>>,
        section: InfoItem[],
        label: string,
        value: string
    ) => {
        sectionSetter(section.map((item) => (item.label === label ? { ...item, value } : item)));
    };

    const handleShowToast = (title: string, message: string) => {
        setToast({ show: true, title, message });
        setTimeout(() => {
            setToast({ show: false, title: '', message: '' });
        }, 3000);
    };

    const handleAddRecord = (section: string, data: any) => {
        console.log('Add record:', section, data);
        // Here you would typically make an API call
    };

    const handleEditRecord = (section: string, id: string, data: any) => {
        console.log('Edit record:', section, id, data);
        // Here you would typically make an API call
    };

    const handleDeleteRecord = (section: string, id: string) => {
        console.log('Delete record:', section, id);
        // Here you would typically make an API call
    };

    return (
        <div className="w-full h-full flex flex-col">
            {/* Tabs */}
            <div className="flex flex-wrap gap-3 px-2.5 py-[25px] sm:gap-5">
                {[
                    { id: 'general', label: 'General Info', icon: GeneralInfoIcon },
                    { id: 'records', label: 'Professional Records', icon: ProfessionalRecordsIcon },
                    { id: 'official', label: 'Official Documents', icon: OfficialDocumentsIcon },
                    { id: 'info', label: 'Other Info', icon: OtherInfoIcon },
                    { id: 'registration', label: 'Employee Registration', icon: EmployeeRegistrationIcon },
                ].map((tab) => {
                    const isActive = tab.id === activeTab;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id as TabId)}
                            className={`cursor-pointer flex items-center gap-[5px] rounded-full px-[15px] py-1.5 text-xs font-medium text-white transition-all sm:text-sm ${isActive ? 'bg-[#1E88E5]' : 'bg-[#232725]'
                                }`}
                        >
                            <img src={tab.icon} className='w-5 h-5' alt={tab.label} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div className="overflow-y-auto rounded-[10px] ">
                {/* General Tab Content */}
                {activeTab === 'general' && (
                    <div className="relative grid gap-4 rounded-[10px] bg-white p-4 sm:gap-[15px] sm:p-[15px]">
                        {!isEditing ? (
                            <div className="absolute right-6 top-6">
                                <Tooltip content="Edit Profile" side="bottom" delay={300}>
                                    <button
                                        type="button"
                                        onClick={handleEdit}
                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1E88E5] transition-colors hover:bg-[#1669BB]"
                                    >
                                        <Edit className='mx-auto h-4 w-4 text-white' strokeWidth={2} />
                                    </button>
                                </Tooltip>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#D93025] transition-colors hover:bg-[#C62828] sm:right-6 sm:top-6 sm:h-10 sm:w-10 lg:right-[35px] lg:top-[35px]"
                            >
                                <X className='mx-auto h-4 w-4 text-white' strokeWidth={3} />
                            </button>
                        )}

                        <InfoSection
                            title="Personal Info"
                            items={personalInfo}
                            accentColor="#DE4A2C"
                            isEditing={isEditing}
                            onChange={(label, value) => handleChange(setPersonalInfo, personalInfo, label, value)}
                        />
                        <InfoSection
                            title="Official Information"
                            items={officialInfo}
                            accentColor="#1E88E5"
                            isEditing={isEditing}
                            onChange={(label, value) => handleChange(setOfficialInfo, officialInfo, label, value)}
                        />
                        <InfoSection
                            title="Emergency Contact"
                            items={emergencyContact}
                            accentColor="#FFB74D"
                            isEditing={isEditing}
                            onChange={(label, value) => handleChange(setEmergencyContact, emergencyContact, label, value)}
                        />

                        {isEditing && (
                            <div className="flex flex-wrap items-center gap-3 justify-end sm:gap-5 lg:absolute lg:bottom-[35px] lg:right-[35px]">
                                <button type="button" onClick={handleCancel} className="w-full cursor-pointer rounded-full border border-[#CACACA] px-6 py-2.5 font-semibold transition-colors hover:bg-[#F5F5F5] sm:w-auto">
                                    Cancel
                                </button>
                                <button type="button" onClick={handleSave} className="w-full cursor-pointer rounded-full bg-[#DE4A2C] px-6 py-2.5 font-semibold text-white transition-colors hover:bg-[#B7321F] sm:w-auto">
                                    Save
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Professional Records Tab Content */}
                {activeTab === 'records' && (
                    <div className="space-y-4">
                        <ProfessionalRecords
                            onAddRecord={handleAddRecord}
                            onEditRecord={handleEditRecord}
                            onDeleteRecord={handleDeleteRecord}
                            onShowToast={handleShowToast}
                        />
                    </div>
                )}

                {/* Official Documents Tab Content */}
                {activeTab === 'official' && (
                    <div className="space-y-4">
                        <OfficialDocuments
                            onAddRecord={handleAddRecord}
                            onEditRecord={handleEditRecord}
                            onDeleteRecord={handleDeleteRecord}
                            onShowToast={handleShowToast}
                        />
                    </div>
                )}

                {/* Other Info Tab Content */}
                {activeTab === 'info' && (
                    <div className="space-y-4">
                        <OtherInfo
                            onAddRecord={handleAddRecord}
                            onEditRecord={handleEditRecord}
                            onDeleteRecord={handleDeleteRecord}
                            onShowToast={handleShowToast}
                        />
                    </div>
                )}
            </div>

            {/* Toast Notification */}
            <CustomToast
                title={toast.title}
                message={toast.message}
                show={toast.show}
                onClose={() => setToast({ show: false, title: '', message: '' })}
            />
        </div>
    );
};

export default Profile;
