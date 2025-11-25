import React from 'react';
import { Plus, Edit, Download, MoreVertical, Trash2, X, Trash } from 'lucide-react';
import { cn } from '../../lib/utils/cn';
import AddIcon from '../../assets/icons/add.svg';
import Tooltip from '../ui/Tooltip';

// Types
export type PassportDetail = {
    id: string;
    for: string;
    passportNo: string;
    passportHolder: string;
    country: string;
    issuedDate: string;
    validTill: string;
    status: 'Active' | 'Inactive';
};

export type VisaDetail = {
    id: string;
    fileNo: string;
    visaHolder: string;
    visaType: string;
    country: string;
    issuedBy: string;
    issuedDate: string;
    validTill: string;
    status: 'Active' | 'Inactive';
};

export type ContractDetail = {
    id: string;
    contract: string;
    startDate: string;
    endDate: string;
    status: 'Active' | 'Inactive';
    remarks: string;
};

export type Asset = {
    id: string;
    assetType: string;
    detail: string;
    issuedOn: string;
    validTill: string;
    returnedOn: string;
    status: 'Received' | 'Returned';
    value: string;
    remark: string;
};

export type OfficialDocument = {
    id: string;
    document: string;
    documentNo: string;
    nameAsInDocument: string;
    issuedDate: string;
    validTill: string;
    status: 'Active' | 'Inactive';
};

export type OfficialAuthorizedLetter = {
    id: string;
    bank: string;
    branch: string;
    accountNo: string;
    ibanNo: string;
    accountType: string;
    name: string;
    status: 'Active' | 'Inactive';
};

export type OfficialDocumentsProps = {
    onAddRecord: (section: string, data: any) => void;
    onEditRecord: (section: string, id: string, data: any) => void;
    onDeleteRecord: (section: string, id: string) => void;
    onShowToast: (title: string, message: string) => void;
};

// Modal Components (same as ProfessionalRecords)
type RecordModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    fields: { label: string; key: string; type?: 'text' | 'select'; options?: string[] }[];
    initialData?: Record<string, string>;
    onSubmit: (data: Record<string, string>) => void;
    submitLabel?: string;
};

const RecordModal: React.FC<RecordModalProps> = ({
    isOpen,
    onClose,
    title,
    fields,
    initialData,
    onSubmit,
    submitLabel = 'Save',
}) => {
    const [formData, setFormData] = React.useState<Record<string, string>>(
        initialData || {}
    );

    React.useEffect(() => {
        if (isOpen) {
            setFormData(initialData || {});
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
        onClose();
    };

    const handleChange = (key: string, value: string) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
            <div className="relative w-full max-w-[500px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer z-10"
                    aria-label="Close"
                >
                    <Plus className="h-3 w-3 stroke-3 rotate-45" />
                </button>

                <div className="px-6 pt-6 pb-4">
                    <div className="flex items-center gap-2">
                        <img src={AddIcon} alt="Add" className="h-5 w-5" />
                        <h3 className="text-lg font-semibold text-[#1C2745]">{title}</h3>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-[28px]">
                    {fields.map((field) => (
                        <div key={field.key} className="flex items-center gap-2 space-y-2">
                            <label className="block text-sm font-semibold text-[#1C2745] w-[125px]">
                                {field.label}
                            </label>
                            {field.type === 'select' ? (
                                <select
                                    value={formData[field.key] || ''}
                                    onChange={(e) => handleChange(field.key, e.target.value)}
                                    className="w-full rounded-[5px] border border-[#E6E6E6] p-2.5 text-[15px] text-[#535352] outline-none focus:border-[#1E88E5]"
                                >
                                    <option value="">Select {field.label}</option>
                                    {field.options?.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={formData[field.key] || ''}
                                    onChange={(e) => handleChange(field.key, e.target.value)}
                                    className="w-full rounded-[5px] border border-[#E6E6E6] p-2.5 text-[15px] text-[#535352] outline-none focus:border-[#1E88E5]"
                                />
                            )}
                        </div>
                    ))}

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-full border border-[#CACACA] px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-[#F5F5F5]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="cursor-pointer rounded-full bg-[#DE4A2C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B7321F]"
                        >
                            {submitLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

type DeleteConfirmModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
            <div className="relative w-full max-w-[370px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#232725] text-white transition hover:bg-[#1F2937] cursor-pointer z-10"
                    aria-label="Close"
                >
                    <Plus className="h-3 w-3 stroke-3 rotate-45" />
                </button>

                <div className="flex items-center gap-2 px-6 pt-6 pb-4">
                    <Trash className="h-5 w-5 bg-[#D93025] rounded-full p-1 text-white" />
                    <h3 className="text-lg font-semibold text-black">Delete Record?</h3>
                </div>

                <div className="px-6 pb-6">
                    <p className="text-base font-normal tracking-normal leading-[130%] text-black mb-[15px]">
                        This record will be permanently deleted from your account. This action
                        cannot be undone.
                    </p>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                onConfirm();
                                onClose();
                            }}
                            className="flex-1 cursor-pointer rounded-full border border-[#CACACA] text-[#D93025] px-6 py-2.5 text-sm font-semibold transition-colors"
                        >
                            Delete
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 cursor-pointer rounded-full border border-[#CACACA] px-6 py-2.5 text-sm font-semibold transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Dropdown Component
type DropdownMenuProps = {
    isOpen: boolean;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
    position: { top: number; left: number };
};

const DropdownMenu: React.FC<DropdownMenuProps> = ({
    isOpen,
    onClose,
    onEdit,
    onDelete,
    position,
}) => {
    if (!isOpen) return null;

    return (
        <>
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />
            <div
                className="fixed z-50 min-w-[200px] rounded-[10px] bg-[#232725] shadow-[0_2px_20px_0_#00000040] p-2.5"
                style={{
                    top: `${position.top}px`,
                    left: `${position.left}px`,
                }}
            >
                <button
                    type="button"
                    onClick={() => {
                        onEdit();
                        onClose();
                    }}
                    className="cursor-pointer flex w-full items-center gap-2 p-2.5 text-sm text-white transition-colors hover:bg-[#2F3432] first:rounded-t-lg"
                >
                    <Edit className="h-4 w-4" />
                    <span>Edit</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onDelete();
                        onClose();
                    }}
                    className="cursor-pointer flex w-full items-center gap-2 p-2.5 text-sm text-[#D93025] transition-colors hover:bg-[#2F3432] last:rounded-b-lg"
                >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                </button>
            </div>
        </>
    );
};

// Section Component
type RecordSectionProps<T> = {
    title: string;
    badgeColor: string,
    records: T[];
    columns: { key: string; label: string }[];
    section: string;
    onAdd: () => void;
    onEdit: (record: T, section: string) => void;
    onDelete: (recordId: string, section: string) => void;
    renderCell?: (record: T, key: string) => React.ReactNode;
};

const rowPseudoClasses = "relative before:content-[''] before:h-[17px] before:border before:rounded-full before:border-[#CACACA] before:absolute before:left-3 before:top-1/2 before:-translate-y-1/2";

function RecordSection<T extends { id: string }>({
    title,
    badgeColor,
    records,
    columns,
    section,
    onAdd,
    onEdit,
    onDelete,
    renderCell,
}: RecordSectionProps<T>) {
    const [isEditMode, setIsEditMode] = React.useState(false);
    const [dropdownState, setDropdownState] = React.useState<{
        isOpen: boolean;
        recordId: string;
        position: { top: number; left: number };
    }>({
        isOpen: false,
        recordId: '',
        position: { top: 0, left: 0 },
    });

    const handleDropdownToggle = (
        e: React.MouseEvent<HTMLButtonElement>,
        recordId: string
    ) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setDropdownState({
            isOpen: true,
            recordId,
            position: {
                top: rect.bottom + 4,
                left: rect.right - 120,
            },
        });
    };

    const handleCloseDropdown = () => {
        setDropdownState((prev) => ({ ...prev, isOpen: false }));
    };

    const handleEditModeToggle = () => {
        setIsEditMode(!isEditMode);
        if (isEditMode) {
            handleCloseDropdown();
        }
    };

    return (
        <section className="rounded-[15px] border-2 border-[#E6E6E6] bg-white shadow-[0_2px_4px_0_#0000001A]">
            <div className="flex items-center justify-between p-[15px]">
                <div className="flex items-center gap-2.5">
                    <div
                        className="w-1 h-5 rounded-full"
                        style={{ backgroundColor: badgeColor }}
                    ></div>
                    <h2 className="text-lg font-normal text-[#1C2745]">{title}</h2>
                </div>
                <div className="flex items-center gap-2">
                    {isEditMode && (
                        <button
                            type="button"
                            onClick={onAdd}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1E88E5] transition-colors hover:bg-[#1669BB]"
                            aria-label={`Add ${title}`}
                        >
                            <Plus className='mx-auto h-4 w-4 text-white' strokeWidth={2} />
                        </button>
                    )}
                    <Tooltip content="Edit Records" side="bottom" delay={300} disabled={isEditMode}>
                        <button
                            type="button"
                            onClick={handleEditModeToggle}
                            className={cn(
                                "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors",
                                isEditMode ? "bg-[#D93025] hover:bg-[#C62828]" : "bg-[#1E88E5] hover:bg-[#1669BB]"
                            )}
                            aria-label={isEditMode ? 'Close' : 'Edit'}
                        >
                            {isEditMode ? (
                                <X className='mx-auto h-4 w-4 text-white' strokeWidth={2} />
                            ) : (
                                <Edit className='mx-auto h-4 w-4 text-white' strokeWidth={2} />
                            )}
                        </button>
                    </Tooltip>
                </div>
            </div>

            <div className="px-4 pb-4 sm:px-6 sm:pb-6 overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="rounded-full">
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={cn(
                                        "px-[25px] py-[15px] text-left text-sm font-semibold text-black bg-[#F2F7FA] first:rounded-l-[25px]",
                                        columns.indexOf(col) !== 0 && rowPseudoClasses
                                    )}
                                >
                                    {col.label}
                                </th>
                            ))}
                            <th className="px-[25px] py-[15px] w-[20px] bg-[#F2F7FA] rounded-r-[25px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + 1} className="text-sm text-[#535352] py-4 px-[25px] text-left">
                                    No Document Details Added.
                                </td>
                            </tr>
                        ) : (
                            records.map((record) => (
                                <tr
                                    key={record.id}
                                    className={cn(
                                        records.indexOf(record) !== records.length - 1 && "border-b border-[#E6E6E6]",
                                    )}
                                >
                                    {columns.map((col) => (
                                        <td key={col.key} className={cn(
                                            "px-[25px] py-[15px] text-sm text-[#535352] font-medium",
                                            columns.indexOf(col) !== 0 && rowPseudoClasses
                                        )}>
                                            {renderCell
                                                ? renderCell(record, col.key)
                                                : (record as any)[col.key] || '-'}
                                        </td>
                                    ))}
                                    <td className="px-[25px] py-[15px] w-[20px]">
                                        <div
                                            className={cn(
                                                "flex items-center justify-end transition-opacity duration-300",
                                                isEditMode ? "opacity-100" : "opacity-0 pointer-events-none"
                                            )}
                                        >
                                            <button
                                                type="button"
                                                onClick={(e) => handleDropdownToggle(e, record.id)}
                                                className="cursor-pointer p-1.5 rounded hover:bg-[#E6E6E6] transition-colors relative"
                                                aria-label="More options"
                                            >
                                                <MoreVertical className="h-4 w-4 text-[#535352]" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <DropdownMenu
                isOpen={dropdownState.isOpen}
                onClose={handleCloseDropdown}
                onEdit={() => {
                    const record = records.find((r) => r.id === dropdownState.recordId);
                    if (record) {
                        onEdit(record, section);
                    }
                }}
                onDelete={() => {
                    onDelete(dropdownState.recordId, section);
                }}
                position={dropdownState.position}
            />
        </section>
    );
}

// Main Component
const OfficialDocuments: React.FC<OfficialDocumentsProps> = ({
    onAddRecord,
    onEditRecord,
    onDeleteRecord,
    onShowToast,
}) => {
    // Sample data
    const [passportDetails, setPassportDetails] = React.useState<PassportDetail[]>([
        {
            id: '1',
            for: 'Self',
            passportNo: 'NC998877',
            passportHolder: 'Hanil Haridas',
            country: 'India',
            issuedDate: '01/02/2009',
            validTill: '01/02/2009',
            status: 'Active',
        },
        {
            id: '2',
            for: 'Family Member',
            passportNo: 'NB945858',
            passportHolder: 'Joanna',
            country: 'India',
            issuedDate: '01/02/2009',
            validTill: '01/02/2009',
            status: 'Active',
        },
    ]);

    const [visaDetails, setVisaDetails] = React.useState<VisaDetail[]>([
        {
            id: '1',
            fileNo: '307/2024/7/30810',
            visaHolder: 'Hanil Haridas',
            visaType: 'Residential',
            country: 'UAE',
            issuedBy: 'WUCFZE-SPCF',
            issuedDate: '04/05/2024',
            validTill: '04/05/2024',
            status: 'Active',
        },
    ]);

    const [contractDetails, setContractDetails] = React.useState<ContractDetail[]>([
        {
            id: '1',
            contract: '-',
            startDate: '11/03/2024',
            endDate: '-',
            status: 'Active',
            remarks: '-',
        },
    ]);

    const [assets, setAssets] = React.useState<Asset[]>([
        {
            id: '1',
            assetType: 'Other Assets',
            detail: 'Mobile - Redmi 9A IMEI-863537057700558',
            issuedOn: '11/03/2024',
            validTill: '-',
            returnedOn: '-',
            status: 'Received',
            value: '2,000 AED',
            remark: '-',
        },
        {
            id: '2',
            assetType: 'Company Sim Card',
            detail: 'Du - +971 55 123 4567',
            issuedOn: '11/03/2024',
            validTill: '-',
            returnedOn: '-',
            status: 'Received',
            value: '-',
            remark: '-',
        },
        {
            id: '3',
            assetType: 'Desktop',
            detail: 'OptiPlex Tower Plus 7010 Dell Inc',
            issuedOn: '11/03/2024',
            validTill: '-',
            returnedOn: '-',
            status: 'Received',
            value: '-',
            remark: '-',
        },
    ]);

    const [otherDocuments, setOtherDocuments] = React.useState<OfficialDocument[]>([
        {
            id: '1',
            document: 'Offer Letter',
            documentNo: 'OL-2015-01',
            nameAsInDocument: 'Hanil Haridas',
            issuedDate: '01/03/2025',
            validTill: '-',
            status: 'Active',
        },
        {
            id: '2',
            document: 'Employment Key Terms',
            documentNo: 'EKT-2015-01',
            nameAsInDocument: 'Hanil Haridas',
            issuedDate: '01/01/2006',
            validTill: '-',
            status: 'Active',
        },
        {
            id: '3',
            document: 'Social Memo',
            documentNo: 'SM-2021-05',
            nameAsInDocument: 'Hanil Haridas',
            issuedDate: '01/03/2023',
            validTill: '-',
            status: 'Inactive',
        },
        {
            id: '4',
            document: 'Experience Letter',
            documentNo: 'EL-2009-06',
            nameAsInDocument: 'Hanil Haridas',
            issuedDate: '15/06/2020',
            validTill: '-',
            status: 'Active',
        },
    ]);

    const [officialAuthorizedLetters, setOfficialAuthorizedLetters] = React.useState<OfficialAuthorizedLetter[]>([]);

    // Modal states
    const [modalState, setModalState] = React.useState<{
        isOpen: boolean;
        section: string;
        mode: 'add' | 'edit';
        recordId?: string;
        initialData?: Record<string, string>;
    }>({
        isOpen: false,
        section: '',
        mode: 'add',
    });

    const [deleteModalState, setDeleteModalState] = React.useState<{
        isOpen: boolean;
        section: string;
        recordId: string;
    }>({
        isOpen: false,
        section: '',
        recordId: '',
    });

    const getFieldsForSection = (section: string) => {
        const fieldMap: Record<
            string,
            { label: string; key: string; type?: 'text' | 'select'; options?: string[] }[]
        > = {
            passportDetails: [
                {
                    label: 'For',
                    key: 'for',
                    type: 'select',
                    options: ['Self', 'Family Member'],
                },
                { label: 'Passport No', key: 'passportNo' },
                { label: 'Passport Holder', key: 'passportHolder' },
                { label: 'Country', key: 'country' },
                { label: 'Issued Date', key: 'issuedDate' },
                { label: 'Valid Till', key: 'validTill' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Active', 'Inactive'],
                },
            ],
            visaDetails: [
                { label: 'File No.', key: 'fileNo' },
                { label: 'Visa Holder', key: 'visaHolder' },
                {
                    label: 'Visa Type',
                    key: 'visaType',
                    type: 'select',
                    options: ['Residential', 'Tourist', 'Transit', 'Business'],
                },
                { label: 'Country', key: 'country' },
                { label: 'Issued By', key: 'issuedBy' },
                { label: 'Issued Date', key: 'issuedDate' },
                { label: 'Valid Till', key: 'validTill' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Active', 'Inactive'],
                },
            ],
            contractDetails: [
                { label: 'Contract', key: 'contract' },
                { label: 'Start Date', key: 'startDate' },
                { label: 'End Date', key: 'endDate' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Active', 'Inactive'],
                },
                { label: 'Remarks', key: 'remarks' },
            ],
            assets: [
                {
                    label: 'Asset Type',
                    key: 'assetType',
                    type: 'select',
                    options: ['Other Assets', 'Company Sim Card', 'Desktop', 'Laptop', 'Mobile'],
                },
                { label: 'Detail', key: 'detail' },
                { label: 'Issued On', key: 'issuedOn' },
                { label: 'Valid Till', key: 'validTill' },
                { label: 'Returned On', key: 'returnedOn' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Received', 'Returned'],
                },
                { label: 'Value', key: 'value' },
                { label: 'Remark', key: 'remark' },
            ],
            otherDocuments: [
                {
                    label: 'Document',
                    key: 'document',
                    type: 'select',
                    options: ['Offer Letter', 'Employment Key Terms', 'Social Memo', 'Experience Letter'],
                },
                { label: 'Document No. / ID', key: 'documentNo' },
                { label: 'Name as in Document', key: 'nameAsInDocument' },
                { label: 'Issued Date', key: 'issuedDate' },
                { label: 'Valid Till', key: 'validTill' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Active', 'Inactive'],
                },
            ],
            officialAuthorizedLetters: [
                { label: 'Bank', key: 'bank' },
                { label: 'Branch', key: 'branch' },
                { label: 'A/C No.', key: 'accountNo' },
                { label: 'IBAN No.', key: 'ibanNo' },
                {
                    label: 'A/C Type',
                    key: 'accountType',
                    type: 'select',
                    options: ['Current', 'Savings'],
                },
                { label: 'Name', key: 'name' },
                {
                    label: 'Status',
                    key: 'status',
                    type: 'select',
                    options: ['Active', 'Inactive'],
                },
            ],
        };
        return fieldMap[section] || [];
    };

    const handleAdd = (section: string) => {
        setModalState({
            isOpen: true,
            section,
            mode: 'add',
            initialData: {},
        });
    };

    const handleEdit = (record: any, section: string) => {
        setModalState({
            isOpen: true,
            section,
            mode: 'edit',
            recordId: record.id,
            initialData: record,
        });
    };

    const handleDelete = (recordId: string, section: string) => {
        setDeleteModalState({
            isOpen: true,
            section,
            recordId,
        });
    };

    const handleModalSubmit = (data: Record<string, string>) => {
        const { section, mode, recordId } = modalState;

        if (mode === 'add') {
            const newRecord = { ...data, id: Date.now().toString() };
            const setters: Record<string, React.Dispatch<React.SetStateAction<any[]>>> = {
                passportDetails: setPassportDetails,
                visaDetails: setVisaDetails,
                contractDetails: setContractDetails,
                assets: setAssets,
                otherDocuments: setOtherDocuments,
                officialAuthorizedLetters: setOfficialAuthorizedLetters,
            };

            const setter = setters[section];
            if (setter) {
                setter((prev) => [...prev, newRecord]);
            }

            onAddRecord(section, newRecord);
            onShowToast('Record Added', 'Your record has been saved successfully.');
        } else {
            const setters: Record<string, React.Dispatch<React.SetStateAction<any[]>>> = {
                passportDetails: setPassportDetails,
                visaDetails: setVisaDetails,
                contractDetails: setContractDetails,
                assets: setAssets,
                otherDocuments: setOtherDocuments,
                officialAuthorizedLetters: setOfficialAuthorizedLetters,
            };

            const setter = setters[section];
            if (setter) {
                setter((prev) =>
                    prev.map((r) => (r.id === recordId ? { ...r, ...data } : r))
                );
            }

            onEditRecord(section, recordId!, data);
            onShowToast('Record Updated', 'Your record has been updated successfully.');
        }
    };

    const handleDeleteConfirm = () => {
        const { section, recordId } = deleteModalState;

        const setters: Record<string, React.Dispatch<React.SetStateAction<any[]>>> = {
            passportDetails: setPassportDetails,
            visaDetails: setVisaDetails,
            contractDetails: setContractDetails,
            assets: setAssets,
            otherDocuments: setOtherDocuments,
            officialAuthorizedLetters: setOfficialAuthorizedLetters,
        };

        const setter = setters[section];
        if (setter) {
            setter((prev) => prev.filter((r) => r.id !== recordId));
        }

        onDeleteRecord(section, recordId);
    };

    const renderStatusBadge = (status: string) => {
        const isActive = status === 'Active' || status === 'Received';
        return (
            <span
                className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium text-white',
                    isActive
                        ? 'bg-[#16A34A]'
                        : 'bg-[#9A9A9A]'
                )}
            >
                {status}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-[10px] p-[15px] space-y-[15px]">
            <RecordSection
                title="Passport Details"
                badgeColor="#008080"
                records={passportDetails}
                columns={[
                    { key: 'for', label: 'For' },
                    { key: 'passportNo', label: 'Passport No' },
                    { key: 'passportHolder', label: 'Passport Holder' },
                    { key: 'country', label: 'Country' },
                    { key: 'issuedDate', label: 'Issued Date' },
                    { key: 'validTill', label: 'Valid Till' },
                    { key: 'status', label: 'Status' },
                ]}
                section="passportDetails"
                onAdd={() => handleAdd('passportDetails')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'passportNo') {
                        return (
                            <div className="flex items-center gap-2">
                                <span>{(record as PassportDetail).passportNo}</span>
                                <Download className="cursor-pointer h-5 w-5 bg-[#1E88E5] rounded-full p-[3px] stroke-3 text-white" />
                            </div>
                        );
                    }
                    if (key === 'status') {
                        return renderStatusBadge((record as PassportDetail).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            <RecordSection
                title="Visa Details"
                badgeColor="#FFB74D"
                records={visaDetails}
                columns={[
                    { key: 'fileNo', label: 'File No.' },
                    { key: 'visaHolder', label: 'Visa Holder' },
                    { key: 'visaType', label: 'Visa Type' },
                    { key: 'country', label: 'Country' },
                    { key: 'issuedBy', label: 'Issued By' },
                    { key: 'issuedDate', label: 'Issued Date' },
                    { key: 'validTill', label: 'Valid Till' },
                    { key: 'status', label: 'Status' },
                ]}
                section="visaDetails"
                onAdd={() => handleAdd('visaDetails')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'fileNo') {
                        return (
                            <div className="flex items-center gap-2">
                                <span>{(record as VisaDetail).fileNo}</span>
                                <Download className="cursor-pointer h-5 w-5 bg-[#1E88E5] rounded-full p-[3px] stroke-3 text-white" />
                            </div>
                        );
                    }
                    if (key === 'status') {
                        return renderStatusBadge((record as VisaDetail).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            <RecordSection
                title="Contract Details"
                badgeColor="#3F51B5"
                records={contractDetails}
                columns={[
                    { key: 'contract', label: 'Contract' },
                    { key: 'startDate', label: 'Start Date' },
                    { key: 'endDate', label: 'End Date' },
                    { key: 'status', label: 'Status' },
                    { key: 'remarks', label: 'Remarks' },
                ]}
                section="contractDetails"
                onAdd={() => handleAdd('contractDetails')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'status') {
                        return renderStatusBadge((record as ContractDetail).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            <RecordSection
                title="Assets"
                badgeColor="#16A34A"
                records={assets}
                columns={[
                    { key: 'assetType', label: 'Asset Type' },
                    { key: 'detail', label: 'Detail' },
                    { key: 'issuedOn', label: 'Issued On' },
                    { key: 'validTill', label: 'Valid Till' },
                    { key: 'returnedOn', label: 'Returned On' },
                    { key: 'status', label: 'Status' },
                    { key: 'value', label: 'Value' },
                    { key: 'remark', label: 'Remark' },
                ]}
                section="assets"
                onAdd={() => handleAdd('assets')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'status') {
                        return renderStatusBadge((record as Asset).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            <RecordSection
                title="Other Documents"
                badgeColor="#DC3545"
                records={otherDocuments}
                columns={[
                    { key: 'document', label: 'Document' },
                    { key: 'documentNo', label: 'Document No. / ID' },
                    { key: 'nameAsInDocument', label: 'Name as in Document' },
                    { key: 'issuedDate', label: 'Issued Date' },
                    { key: 'validTill', label: 'Valid Till' },
                    { key: 'status', label: 'Status' },
                ]}
                section="otherDocuments"
                onAdd={() => handleAdd('otherDocuments')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'document') {
                        return (
                            <div className="flex items-center gap-2">
                                <span>{(record as OfficialDocument).document}</span>
                                <Download className="cursor-pointer h-5 w-5 bg-[#1E88E5] rounded-full p-[3px] stroke-3 text-white" />
                            </div>
                        );
                    }
                    if (key === 'status') {
                        return renderStatusBadge((record as OfficialDocument).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            <RecordSection
                title="Official Authorized Letters"
                badgeColor="#9A9A9A"
                records={officialAuthorizedLetters}
                columns={[
                    { key: 'bank', label: 'Bank' },
                    { key: 'branch', label: 'Branch' },
                    { key: 'accountNo', label: 'A/C No.' },
                    { key: 'ibanNo', label: 'IBAN No.' },
                    { key: 'accountType', label: 'A/C Type' },
                    { key: 'name', label: 'Name' },
                    { key: 'status', label: 'Status' },
                ]}
                section="officialAuthorizedLetters"
                onAdd={() => handleAdd('officialAuthorizedLetters')}
                onEdit={handleEdit}
                onDelete={handleDelete}
                renderCell={(record, key) => {
                    if (key === 'status') {
                        return renderStatusBadge((record as OfficialAuthorizedLetter).status);
                    }
                    return (record as any)[key] || '-';
                }}
            />

            {/* Add/Edit Modal */}
            <RecordModal
                isOpen={modalState.isOpen}
                onClose={() => setModalState({ ...modalState, isOpen: false })}
                title={`${modalState.mode === 'add' ? 'Add New' : 'Edit'} ${modalState.section === 'passportDetails'
                    ? 'Passport Detail'
                    : modalState.section === 'visaDetails'
                        ? 'Visa Detail'
                        : modalState.section === 'contractDetails'
                            ? 'Contract Detail'
                            : modalState.section === 'assets'
                                ? 'Asset'
                                : modalState.section === 'otherDocuments'
                                    ? 'Other Document'
                                    : 'Official Authorized Letter'
                    }`}
                fields={getFieldsForSection(modalState.section)}
                initialData={modalState.initialData}
                onSubmit={handleModalSubmit}
                submitLabel={modalState.mode === 'add' ? 'Save' : 'Update'}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmModal
                isOpen={deleteModalState.isOpen}
                onClose={() =>
                    setDeleteModalState({ ...deleteModalState, isOpen: false })
                }
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
};

export default OfficialDocuments;

