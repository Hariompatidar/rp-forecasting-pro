import React, { useState, useRef, useEffect } from 'react';
import CommonTable, { CommonColumnConfig } from '../components/core/table/CommonTable';
import CommonToolbar, { ToolbarActionConfig } from '../components/core/table/CommonToolbar';
import CommonDynamicForm, { FieldConfig } from '../components/core/table/CommonDynamicForm';
import { z } from 'zod';
import { useGetFeederListQuery, useCreateFeederMutation, useDeleteFeederMutation, FeederCreateInput } from '../service/operations/feederAPI';
import DraggableModal from '../components/common/DraggableModal';
import { Plus, Trash2, Filter, Columns2, Table as TableIcon, LayoutGrid } from 'lucide-react';
import type { FilterFieldConfig } from '../components/core/table/CommonFilterPanel';
import type { FieldValues } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { dateTimeFormatter } from '../utils/gridFormatters';
import { usePresignedUrlMutation, useRegisterFileMutation } from '../service/operations/filesAPI';
import toast from 'react-hot-toast';
import CommonCardList from '../components/core/table/CommonCardList';

interface Feeder {
  id: string;
  name: string;
  numberOfConsumers: number;
  city: string;
  state: string;
  latitude: string;
  longitude: string;
  createdBy: { id: string; value: string } | null;
  updatedBy: { id: string; value: string } | null;
  createdAt: string;
  updatedAt: string | null;
}

const entityKey = 'feeder';

const defaultColumns: CommonColumnConfig[] = [
  {
    field: 'name',
    headerName: 'Feeder Name',
    visible: true,
    cellRenderer: (params: any) =>
      params.value && params.data?.id ? (
        <Link to={`/feeder/${params.data.id}`} className="text-primary-500 hover:underline">
          {params.value}
        </Link>
      ) : (
        '-'
      ),
  },
  { field: 'numberOfConsumers', headerName: 'Consumers', visible: true },
  { field: 'city', headerName: 'City', visible: true },
  { field: 'state', headerName: 'State', visible: true },
  { field: 'latitude', headerName: 'Latitude', visible: true },
  { field: 'longitude', headerName: 'Longitude', visible: true },
  {
    field: 'createdBy',
    headerName: 'Created By',
    visible: true,
    minWidth: 150,
    cellRenderer: (params: any) =>
      params.value?.id && params.value?.value ? (
        <Link to={`/profile/${params.value.id}`} className="text-blue-500 hover:underline">
          {params.value.value}
        </Link>
      ) : (
        '-'
      ),
  },
  {
    field: 'createdAt',
    headerName: 'Created At',
    visible: true,
    minWidth: 200,
    valueFormatter: dateTimeFormatter,
  },
  {
    field: 'updatedBy',
    headerName: 'Updated By',
    visible: true,
    minWidth: 150,
    cellRenderer: (params: any) =>
      params.value?.id && params.value?.value ? (
        <Link to={`/profile/${params.value.id}`} className="text-blue-500 hover:underline">
          {params.value.value}
        </Link>
      ) : (
        '-'
      ),
  },
  {
    field: 'updatedAt',
    headerName: 'Updated At',
    visible: true,
    minWidth: 200,
    valueFormatter: dateTimeFormatter,
  },
];

const feederFilterFields: FilterFieldConfig[] = [
  { key: 'name', label: 'Feeder Name', type: 'text' },
  { key: 'numberOfConsumers', label: 'Consumers', type: 'number' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'state', label: 'State', type: 'text' },
  { key: 'latitude', label: 'Latitude', type: 'number' },
  { key: 'longitude', label: 'Longitude', type: 'number' },
  { key: 'createdBy', label: 'Created By', type: 'text' },
  { key: 'createdAt', label: 'Created At', type: 'date' },
  { key: 'updatedBy', label: 'Updated By', type: 'text' },
  { key: 'updatedAt', label: 'Updated At', type: 'date' },
];

const feederFormFields: FieldConfig[] = [
  {
    name: 'name',
    label: 'Feeder Name',
    type: 'text',
    placeholder: 'Enter feeder name',
    validation: z.string().min(2, 'Feeder Name must be at least 2 characters'),
    layout: 'full',
  },
  {
    name: 'numberOfConsumers',
    label: 'Number of Consumers',
    type: 'number',
    placeholder: 'Enter number of consumers',
    validation: z.coerce.number().min(1, 'Must be at least 1'),
    inputProps: { min: 1 },
    layout: 'half',
  },
  {
    name: 'state',
    label: 'State',
    type: 'asyncSelect',
    placeholder: 'Select state',
    loadOptions: async () => [
      // all the indian states and union territories
      { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
      { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
      { label: 'Assam', value: 'Assam' },
      { label: 'Bihar', value: 'Bihar' },
      { label: 'Chhattisgarh', value: 'Chhattisgarh' },
      { label: 'Goa', value: 'Goa' },
      { label: 'Gujarat', value: 'Gujarat' },
      { label: 'Haryana', value: 'Haryana' },
      { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
      { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
      { label: 'Jharkhand', value: 'Jharkhand' },
      { label: 'Karnataka', value: 'Karnataka' },
      { label: 'Kerala', value: 'Kerala' },
      { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
      { label: 'Maharashtra', value: 'Maharashtra' },
      { label: 'Manipur', value: 'Manipur' },
      { label: 'Meghalaya', value: 'Meghalaya' },
      { label: 'Mizoram', value: 'Mizoram' },
      { label: 'Nagaland', value: 'Nagaland' },
      { label: 'Odisha', value: 'Odisha' },
      { label: 'Punjab', value: 'Punjab' },
      { label: 'Rajasthan', value: 'Rajasthan' },
      { label: 'Sikkim', value: 'Sikkim' },
      { label: 'Tamil Nadu', value: 'Tamil Nadu' },
      { label: 'Telangana', value: 'Telangana' },
      { label: 'Tripura', value: 'Tripura' },
      { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
      { label: 'Uttarakhand', value: 'Uttarakhand' },
      { label: 'West Bengal', value: 'West Bengal' },
      { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
      { label: 'Chandigarh', value: 'Chandigarh' },
      { label: 'Dadra and Nagar Haveli', value: 'Dadra and Nagar Haveli' },
      { label: 'Daman and Diu', value: 'Daman and Diu' },
      { label: 'Delhi', value: 'Delhi' },
      { label: 'Lakshadweep', value: 'Lakshadweep' },
      { label: 'Puducherry', value: 'Puducherry' }
    ],
    validation: z.string().min(1, 'State is required'),
    layout: 'half',
    isClearable: true,
  },
  {
    name: 'city',
    label: 'City',
    type: 'text',
    placeholder: 'Enter city',
    validation: z.string().min(1, 'City is required'),
    layout: 'half',
  },
  {
    name: 'latitude',
    label: 'Latitude',
    type: 'number',
    placeholder: 'Enter latitude',
    validation: z.coerce.number().min(-90).max(90, 'Must be between -90 and 90'),
    inputProps: { step: 'any' },
    layout: 'half',
 
  },
  {
    name: 'longitude',
    label: 'Longitude',
    type: 'number',
    placeholder: 'Enter longitude',
    validation: z.coerce.number().min(-180).max(180, 'Must be between -180 and 180'),
    inputProps: { step: 'any' },
    layout: 'half',
  },
];

const getColumnsKey = (entity: string) => `${entity}TableColumns`;
const getOrderKey = (entity: string) => `${entity}TableColumnOrder`;

const Feeder = () => {
  const [filters, setFilters] = useState({});
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formInitialValues, setFormInitialValues] = useState<any>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [localColumns, setLocalColumns] = useState<CommonColumnConfig[]>([]); // Initialize empty
  const [selectedView, setSelectedView] = useState<'table' | 'cards'>('table');
  const filterPanelRef = useRef<{ openPanel: () => void }>(null);
  const columnPanelRef = useRef<{ openPanel: () => void }>(null);

  // API hooks
  const { data, isLoading } = useGetFeederListQuery({ page, limit: pageSize, search, filters });
  const createFeeder = useCreateFeederMutation();
  const deleteFeeder = useDeleteFeederMutation();

  // File upload hooks
  const presignedUrlMutation = usePresignedUrlMutation();
  const registerFileMutation = useRegisterFileMutation();

  // Load columns from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(getColumnsKey(entityKey));
    let initialColumns: CommonColumnConfig[] = [];

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validate parsed columns
        if (Array.isArray(parsed) && parsed.every(col => col.field && typeof col.visible === 'boolean')) {
          // Merge with defaultColumns to ensure cellRenderer and valueFormatter are included
          initialColumns = defaultColumns.map((defaultCol) => {
            const savedCol = parsed.find((col: CommonColumnConfig) => col.field === defaultCol.field);
            return savedCol ? { ...defaultCol, visible: savedCol.visible } : defaultCol;
          });
        } else {
          console.warn('Invalid saved columns in localStorage, using defaultColumns');
          initialColumns = [...defaultColumns];
        }
      } catch (error) {
        console.error('Failed to parse saved columns:', error);
        initialColumns = [...defaultColumns];
      }
    } else {
      initialColumns = [...defaultColumns];
    }

    // Apply saved column order
    const savedOrder = localStorage.getItem(getOrderKey(entityKey));
    if (savedOrder) {
      try {
        const orderedFields: string[] = JSON.parse(savedOrder);
        initialColumns = [...initialColumns].sort(
          (a, b) => orderedFields.indexOf(a.field) - orderedFields.indexOf(b.field)
        );
      } catch (error) {
        console.error('Failed to parse saved column order:', error);
      }
    }

    setLocalColumns(initialColumns);
  }, []); // Empty dependency array ensures this runs only on mount

  // Save columns to localStorage only when localColumns changes due to user action
  useEffect(() => {
    if (localColumns.length > 0) { // Only save if localColumns is initialized
      localStorage.setItem(
        getColumnsKey(entityKey),
        JSON.stringify(localColumns.map(({ field, headerName, visible }) => ({ field, headerName, visible })))
      );
    }
  }, [localColumns]);

  // File upload handler for feeder
  const handleFeederUpload = async (files: File[]) => {
    try {
      const file = files[0];
      const { url, key } = await presignedUrlMutation.mutateAsync({
        fileName: file.name,
        fileType: file.type,
        fileCategory: 'feeder',
        fileSize: file.size,
      });

      await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      await registerFileMutation.mutateAsync({
        fileName: file.name,
        filePath: key,
        fileType: file.type,
        fileCategory: 'feeder',
        fileSize: file.size,
        status: 'Uploaded',
      });
      toast.success('Feeder file uploaded successfully!');
    } catch (error) {
      // Error is already handled by the mutation's onError handler
      // No need to do anything here, just prevent the runtime error
    }
  };

  // Toolbar actions
  const toolbarActions: ToolbarActionConfig[] = [
    {
      key: 'add',
      label: 'Add',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => setShowAddModal(true),
      variant: 'primary',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: async () => {
        if (selectedIds.length > 0) {
          try {
            await deleteFeeder.mutateAsync({ ids: selectedIds });
            setSelectedIds([]);
          } catch (error) {
            // Error is already handled by the mutation's onError handler
            // No need to do anything here, just prevent the runtime error
          }
        }
      },
      disabled: selectedIds.length === 0,
      variant: 'danger',
    },
    {
      key: 'filter',
      label: 'Filters',
      icon: <Filter className="w-4 h-4" />,
      onClick: () => filterPanelRef.current?.openPanel(),
    },
    {
      key: 'columns',
      label: 'Columns',
      icon: <Columns2 className="w-4 h-4" />,
      onClick: () => columnPanelRef.current?.openPanel(),
    },
  ];

  // Add Feeder handler
  const handleAddFeeder = async (values: FieldValues) => {
    try {
      const input: FeederCreateInput = {
        name: String(values.name),
        numberOfConsumers: Number(values.numberOfConsumers),
        city: String(values.city),
        state: String(values.state),
        latitude: Number(values.latitude),
        longitude: Number(values.longitude),
      };
      await createFeeder.mutateAsync(input);
      setShowAddModal(false);
    } catch (error) {
      // Error is already handled by the mutation's onError handler
      // No need to do anything here, just prevent the runtime error
    }
  };

  // Handle column changes
  const handleColumnsChange = (newColumns: CommonColumnConfig[]) => {
    setLocalColumns(newColumns);
  };

  // Handle column reset
  const handleResetColumns = () => {
    setLocalColumns(defaultColumns.map(col => ({ ...col, visible: true })));
    localStorage.setItem(
      getColumnsKey(entityKey),
      JSON.stringify(defaultColumns.map(col => ({ field: col.field, headerName: col.headerName, visible: true })))
    );
    localStorage.removeItem(getOrderKey(entityKey));
  };

  // Prepare table data
  const tableData = React.useMemo(() => data?.data?.data || [], [data]);
  const pagination = React.useMemo(() => data?.data?.pagination || {
    page: 1,
    limit: pageSize,
    totalCount: 0,
    totalPages: 1
  }, [data, pageSize]);

  // Pagination handler
  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  // Tabs for view switch
  const viewTabs = [
    { key: 'table', label: 'Table', icon: <TableIcon className="w-4 h-4" /> },
    { key: 'cards', label: 'Cards', icon: <LayoutGrid className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-dvh bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-800 p-2 sm:p-4 w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-1">Feeder Management</h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Manage and monitor all feeders in your system</p>
        </div>
      </div>
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 p-0">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-700">
          <CommonToolbar
            search={search}
            onSearchChange={setSearch}
            actions={toolbarActions}
            className=""
            tabs={viewTabs}
            selectedTab={selectedView}
            onTabChange={(key) => setSelectedView(key as 'table' | 'cards')}
          />
        </div>
        <div className="p-0">
          {selectedView === 'table' ? (
            <div style={{ height: 800, overflow: 'hidden' }}>
            <CommonTable
              entityKey={entityKey}
              columns={localColumns}
              defaultColumns={defaultColumns}
              data={tableData}
              filterFields={feederFilterFields}
              filters={filters}
              defaultFilters={{}}
              onFiltersChange={setFilters}
              onApplyFilters={() => {}}
              onClearFilters={() => setFilters({})}
              columnSelectorTitle="Feeder Columns"
              filterPanelTitle="Feeder Filters"
              loading={isLoading}
              onSelectionChanged={setSelectedIds}
              page={pagination.page}
              pageSize={pagination.limit}
              total={pagination.totalCount}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              refFilterPanel={filterPanelRef}
              refColumnPanel={columnPanelRef}
              className=""
              getRowId={(params: any) => params.data?.id}
              onColumnsChange={handleColumnsChange}
              onResetColumns={handleResetColumns}
            />
            </div>
          ) : (
            <CommonCardList
              data={tableData}
              columns={localColumns.filter(col => col.visible).map(col => ({ field: col.field, headerName: col.headerName }))}
              loading={isLoading}
              getRowId={(params: any) => params.data?.id}
              entityLabel="Feeder"
              entityKey="feeder"
              page={pagination.page}
              pageSize={pagination.limit}
              total={pagination.totalCount}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
      {showAddModal && (
        <DraggableModal
          id="add-feeder-modal"
          title="Add Feeder"
          icon={<Plus className="w-5 h-5 text-primary-500" />}
          className='!max-h-max'
          onClose={() => setShowAddModal(false)}
          zIndex={100}
        >
          <CommonDynamicForm
            fields={feederFormFields}
            initialValues={formInitialValues}
            onSubmit={handleAddFeeder}
            onCancel={() => setShowAddModal(false)}
            submitLabel="Add Feeder"
          />
        </DraggableModal>
      )}
    </div>
  );
};

export default Feeder;