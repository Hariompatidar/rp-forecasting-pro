import React, { useState, useEffect, useRef } from 'react';
import CommonTable, { CommonColumnConfig } from '../components/core/table/CommonTable';
import CommonToolbar, { ToolbarActionConfig } from '../components/core/table/CommonToolbar';
import ConsumerUploadInterface from '../components/core/table/ConsumerUploadInterface';
import CommonDynamicForm, { FieldConfig } from '../components/core/table/CommonDynamicForm';
import { z } from 'zod';
import {
  useGetConsumerListQuery,
  useCreateConsumerMutation,
  useDeleteConsumerMutation,
  ConsumerCreateInput,
} from '../service/operations/consumerAPI';
import { useGetFeederNamesMutation } from '../service/operations/feederAPI';
import { useAppSelector } from '../slices/hooks';
import DraggableModal from '../components/common/DraggableModal';
import { Plus, Upload, Trash2, Filter, Columns2, Table as TableIcon, LayoutGrid } from 'lucide-react';
import type { FilterFieldConfig } from '../components/core/table/CommonFilterPanel';
import type { FieldValues } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { dateFormatter, dateTimeFormatter } from '../utils/gridFormatters';
import { usePresignedUrlMutation, useRegisterFileMutation } from '../service/operations/filesAPI';
import toast from 'react-hot-toast';
import axios from 'axios';
import { consumerDataEndpoints } from '../service/api';
import CommonCardList from '../components/core/table/CommonCardList';
import CommonFilterPanel from '../components/core/table/CommonFilterPanel';
import CommonColumnSelectorPanel from '../components/core/table/CommonColumnSelectorPanel';
import { UploadFieldDescription } from '../components/core/table/CommonUploadInterface';

interface Consumer {
  id: string;
  feederId: string;
  feederName: string;
  name: string;
  fatherName: string;
  address: string;
  consumerNumber: string;
  isSolarPanelInstalled: boolean;
  solarCapacityKw: number | null;
  numberOfInverters: number | null;
  inverterDetails: { name: string; acCapacity: number; dcCapacity: number; efficiency: number; inverterId?: string }[] | null;
  installationDate: string | null;
  plantDegradationRate: number | null;
  otherLosses: number | null;
  latitude: string;
  longitude: string;
  createdBy: { id: string; value: string } | null;
  updatedBy: { id: string; value: string } | null;
  createdAt: string;
  updatedAt: string | null;
}

const entityKey = 'consumer';

const defaultColumns: CommonColumnConfig[] = [
  {
    field: 'name',
    headerName: 'Consumer Name',
    visible: true,
    minWidth: 240,
    cellRenderer: (params: any) =>
      params.value && params.data?.id ? (
        <Link to={`/consumer/${params.data.id}`} className="text-primary-600 hover:underline font-medium">
          {params.value}
        </Link>
      ) : (
        '-'
      ),
  },
  { field: 'fatherName', headerName: 'Father Name', visible: true, minWidth: 200 },
  { field: 'address', headerName: 'Address', visible: true, minWidth: 200 },
  { field: 'consumerNumber', headerName: 'Consumer Number', visible: true, minWidth: 200 },
  {
    field: 'isSolarPanelInstalled',
    headerName: 'Solar Panel Installed',
    visible: true,
    minWidth: 200,
    valueFormatter: (params: any) => (params.value ? 'Yes' : 'No'),
  },
  { field: 'solarCapacityKw', headerName: 'Solar Capacity (kW)', visible: true, minWidth: 200 },
  { field: 'numberOfInverters', headerName: 'Number of Inverters', visible: true, minWidth: 200 },
  {
    field: 'installationDate',
    headerName: 'Installation Date',
    visible: true,
    minWidth: 200,
    valueFormatter: dateFormatter,
  },
  { field: 'plantDegradationRate', headerName: 'Degradation Rate (%)', visible: true, minWidth: 200 },
  { field: 'otherLosses', headerName: 'Other Losses (%)', visible: true, minWidth: 200 },
  { field: 'latitude', headerName: 'Latitude', visible: true, minWidth: 200 },
  { field: 'longitude', headerName: 'Longitude', visible: true, minWidth: 200 },
  {
    field: 'feederName',
    headerName: 'Feeder',
    visible: true,
    minWidth: 200,
    cellRenderer: (params: any) =>
      params.data?.feederName ? (
        <Link to={`/feeder/${params.data.feederName}`} className="text-blue-600 hover:underline">
          {params.data.feederName}
        </Link>
      ) : (
        '-'
      ),
  },
  {
    field: 'createdBy',
    headerName: 'Created By',
    visible: true,
    minWidth: 200,
    cellRenderer: (params: any) =>
      params.value?.id && params.value?.value ? (
        <Link to={`/profile/${params.value.id}`} className="text-blue-600 hover:underline">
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
    minWidth: 200,
    cellRenderer: (params: any) =>
      params.value?.id && params.value?.value ? (
        <Link to={`/profile/${params.value.id}`} className="text-blue-600 hover:underline">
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

const consumerFilterFields: FilterFieldConfig[] = [
  { key: 'name', label: 'Consumer Name', type: 'text' },
  { key: 'fatherName', label: 'Father Name', type: 'text' },
  { key: 'address', label: 'Address', type: 'text' },
  { key: 'consumerNumber', label: 'Consumer Number', type: 'text' },
  { key: 'isSolarPanelInstalled', label: 'Solar Panel Installed', type: 'boolean' },
  { key: 'solarCapacityKw', label: 'Solar Capacity (kW)', type: 'number' },
  { key: 'numberOfInverters', label: 'Number of Inverters', type: 'number' },
  { key: 'installationDate', label: 'Installation Date', type: 'date' },
  { key: 'plantDegradationRate', label: 'Degradation Rate (%)', type: 'number' },
  { key: 'otherLosses', label: 'Other Losses (%)', type: 'number' },
  { key: 'latitude', label: 'Latitude', type: 'number' },
  { key: 'longitude', label: 'Longitude', type: 'number' },
  { key: 'feederId', label: 'Feeder ID', type: 'text' },
  { key: 'createdBy', label: 'Created By', type: 'text' },
  { key: 'createdAt', label: 'Created At', type: 'date' },
  { key: 'updatedBy', label: 'Updated By', type: 'text' },
  { key: 'updatedAt', label: 'Updated At', type: 'date' },
];

const consumerUploadFields: UploadFieldDescription[] = [
  { name: 'feederId', dataType: 'Text', desc: 'Feeder ID (required)' },
  { name: 'name', dataType: 'Text', desc: 'Consumer name (required)' },
  { name: 'fatherName', dataType: 'Text', desc: 'Father name (required)' },
  { name: 'address', dataType: 'Text', desc: 'Address (required)' },
  { name: 'consumerNumber', dataType: 'Text', desc: 'Consumer number (required)' },
  { name: 'isSolarPanelInstalled', dataType: 'Boolean', desc: 'Solar panel installed' },
  { name: 'solarCapacityKw', dataType: 'Number', desc: 'Solar capacity in kW' },
  { name: 'numberOfInverters', dataType: 'Number', desc: 'Number of inverters' },
  { name: 'inverter_1_name', dataType: 'Text', desc: 'Name of inverter 1' },
  { name: 'inverter_1_acCapacity', dataType: 'Number', desc: 'AC capacity of inverter 1 (kW)' },
  { name: 'inverter_1_dcCapacity', dataType: 'Number', desc: 'DC capacity of inverter 1 (kW)' },
  { name: 'inverter_1_efficiency', dataType: 'Number', desc: 'Efficiency of inverter 1 (%)' },
  { name: 'inverter_2_name', dataType: 'Text', desc: 'Name of inverter 2' },
  { name: 'inverter_2_acCapacity', dataType: 'Number', desc: 'AC capacity of inverter 2 (kW)' },
  { name: 'inverter_2_dcCapacity', dataType: 'Number', desc: 'DC capacity of inverter 2 (kW)' },
  { name: 'inverter_2_efficiency', dataType: 'Number', desc: 'Efficiency of inverter 2 (%)' },
  { name: 'installationDate', dataType: 'Date', desc: 'Installation date' },
  { name: 'plantDegradationRate', dataType: 'Number', desc: 'Plant degradation rate (%)' },
  { name: 'otherLosses', dataType: 'Number', desc: 'Other losses (%)' },
  { name: 'latitude', dataType: 'Number', desc: 'Latitude' },
  { name: 'longitude', dataType: 'Number', desc: 'Longitude' },
];

const getColumnsKey = (entity: string) => `${entity}TableColumns`;
const getOrderKey = (entity: string) => `${entity}TableColumnOrder`;



const Consumer = () => {
  const [filters, setFilters] = useState({});
  const [search, setSearch] = useState('');
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formInitialValues, setFormInitialValues] = useState<any>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [localColumns, setLocalColumns] = useState<CommonColumnConfig[]>([]);
  const filterPanelRef = useRef<{ openPanel: () => void }>(null);
  const columnPanelRef = useRef<{ openPanel: () => void }>(null);
  const [inverterCount, setInverterCount] = useState(0);
  const { token } = useAppSelector((state) => state.auth);
  const [selectedView, setSelectedView] = useState<'table' | 'cards'>('table');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [feederOptions, setFeederOptions] = useState<Array<{ label: string; value: string }>>([]);

  // API hooks
  const { data, isLoading } = useGetConsumerListQuery({ page, limit: pageSize, search, filters });
  const createConsumer = useCreateConsumerMutation();
  const deleteConsumer = useDeleteConsumerMutation();
  const presignedUrlMutation = usePresignedUrlMutation();
  const registerFileMutation = useRegisterFileMutation();
  const getFeederNames = useGetFeederNamesMutation();

  // Load columns from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(getColumnsKey(entityKey));
    let initialColumns: CommonColumnConfig[] = [];

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every((col) => col.field && typeof col.visible === 'boolean')) {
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
  }, []);

  // Save columns to localStorage when localColumns changes
  useEffect(() => {
    if (localColumns.length > 0) {
      localStorage.setItem(
        getColumnsKey(entityKey),
        JSON.stringify(localColumns.map(({ field, headerName, visible }) => ({ field, headerName, visible })))
      );
    }
  }, [localColumns]);

  // Download template handler
  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get(consumerDataEndpoints.CONSUMER_GENERATION_TEMPLATE_API, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'consumer_generation_template.xlsx');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Template downloaded successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to download template');
    }
  };

  // File upload handler
  const handleConsumerUpload = async (files: File[]) => {
    const file = files[0];
    const { url, key } = await presignedUrlMutation.mutateAsync({
      fileName: file.name,
      fileType: file.type,
      fileCategory: 'consumer',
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
      fileCategory: 'consumer',
      fileSize: file.size,
      status: 'Uploaded',
    });
    toast.success('Consumer file uploaded successfully!');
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
      key: 'upload',
      label: 'Upload',
      icon: <Upload className="w-4 h-4" />,
      onClick: () => setShowUploadPanel(true),
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: async () => {
        if (selectedIds.length > 0) {
          await deleteConsumer.mutateAsync({ ids: selectedIds });
          setSelectedIds([]);
        }
      },
      disabled: selectedIds.length === 0,
      variant: 'danger',
    },
    {
      key: 'filter',
      label: 'Filters',
      icon: <Filter className="w-4 h-4" />,
      onClick: () => setShowFilterPanel(true),
    },
    {
      key: 'columns',
      label: 'Columns',
      icon: <Columns2 className="w-4 h-4" />,
      onClick: () => setShowColumnPanel(true),
    },
  ];

  // Add Consumer handler
  const handleAddConsumer = async (values: FieldValues) => {
    // Validate number of inverters limit
    if (values.isSolarPanelInstalled && values.numberOfInverters > 100) {
      toast.error('Maximum 100 inverters allowed');
      return;
    }
    
    // Validate inverter details if solar panel is installed
    if (values.isSolarPanelInstalled && values.numberOfInverters > 0) {
      for (let i = 0; i < values.numberOfInverters; i++) {
        const name = values[`inverterDetails_${i}_name`];
        const acCapacity = values[`inverterDetails_${i}_acCapacity`];
        const dcCapacity = values[`inverterDetails_${i}_dcCapacity`];
        const efficiency = values[`inverterDetails_${i}_efficiency`];
        
        if (!name || !acCapacity || !dcCapacity || !efficiency) {
          toast.error(`Please fill all details for Inverter ${i + 1}`);
          return;
        }
      }
    }
    
    // Extract inverter details from the form values
    const inverterDetails = values.isSolarPanelInstalled && values.numberOfInverters > 0
      ? Array.from({ length: values.numberOfInverters }, (_, index) => ({
          name: values[`inverterDetails_${index}_name`],
          acCapacity: Number(values[`inverterDetails_${index}_acCapacity`]),
          dcCapacity: Number(values[`inverterDetails_${index}_dcCapacity`]),
          efficiency: Number(values[`inverterDetails_${index}_efficiency`]),
        }))
      : null;

    const input: ConsumerCreateInput = {
      feederId: String(values.feederId),
      name: String(values.name),
      fatherName: String(values.fatherName),
      address: String(values.address),
      consumerNumber: String(values.consumerNumber),
      isSolarPanelInstalled: Boolean(values.isSolarPanelInstalled),
      solarCapacityKw: values.isSolarPanelInstalled ? Number(values.solarCapacityKw) : null,
      numberOfInverters: values.isSolarPanelInstalled ? Number(values.numberOfInverters) : null,
      inverterDetails: inverterDetails,
      installationDate: values.isSolarPanelInstalled ? values.installationDate : null,
      plantDegradationRate: values.isSolarPanelInstalled ? Number(values.plantDegradationRate) : null,
      otherLosses: values.isSolarPanelInstalled ? Number(values.otherLosses) : null,
      latitude: Number(values.latitude),
      longitude: Number(values.longitude),
    };
    
    try {
      await createConsumer.mutateAsync(input);
      toast.success('Consumer created successfully!');
      setShowAddModal(false);
      setInverterCount(0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create consumer');
    }
  };

  // Generate dynamic inverter detail fields with proper solar panel dependency
  const dynamicInverterFields: FieldConfig[] = React.useMemo(() => {
    const fields: FieldConfig[] = [];
    if (inverterCount > 0) {
      for (let i = 0; i < inverterCount; i++) {
        fields.push(
          {
            name: `inverterDetails_${i}_name`,
            label: `Inverter ${i + 1} Name`,
            type: 'text',
            placeholder: `Enter inverter ${i + 1} name`,
            validation: z.string().min(1, `Inverter ${i + 1} name is required`).optional(),
            layout: 'full',
            dependsOn: {
              field: 'isSolarPanelInstalled',
              condition: (value) => value === true,
            },
          },
          {
            name: `inverterDetails_${i}_acCapacity`,
            label: `Inverter ${i + 1} AC Capacity (kW)`,
            type: 'number',
            placeholder: `Enter AC capacity`,
            validation: z.coerce.number().min(0, `AC capacity must be non-negative`).optional(),
            inputProps: { step: '0.01' },
            layout: 'half',
            dependsOn: {
              field: 'isSolarPanelInstalled',
              condition: (value) => value === true,
            },
          },
          {
            name: `inverterDetails_${i}_dcCapacity`,
            label: `Inverter ${i + 1} DC Capacity (kW)`,
            type: 'number',
            placeholder: `Enter DC capacity`,
            validation: z.coerce.number().min(0, `DC capacity must be non-negative`).optional(),
            inputProps: { step: '0.01' },
            layout: 'half',
            dependsOn: {
              field: 'isSolarPanelInstalled',
              condition: (value) => value === true,
            },
          },
          {
            name: `inverterDetails_${i}_efficiency`,
            label: `Inverter ${i + 1} Efficiency (%)`,
            type: 'number',
            placeholder: `Enter efficiency`,
            validation: z.coerce.number().min(0, `Efficiency must be non-negative`).max(100, `Efficiency must be at most 100`).optional(),
            inputProps: { step: '0.01' },
            layout: 'full',
            dependsOn: {
              field: 'isSolarPanelInstalled',
              condition: (value) => value === true,
            },
          }
        );
      }
    }
    return fields;
  }, [inverterCount]);

  // Update inverter count when numberOfInverters changes or solar panel is toggled
  const handleFormChange = (values: FieldValues) => {
    if (values.isSolarPanelInstalled) {
      if (values.numberOfInverters) {
        const count = Number(values.numberOfInverters);
        // Limit to maximum 100 inverters
        if (count > 100) {
          toast.error('Maximum 100 inverters allowed');
          return;
        }
        setInverterCount(count);
      }
    } else {
      // Reset inverter count when solar panel is unchecked
      setInverterCount(0);
    }
  };

  // Handle column changes
  const handleColumnsChange = (newColumns: CommonColumnConfig[]) => {
    setLocalColumns(newColumns);
  };

  // Handle column reset
  const handleResetColumns = () => {
    setLocalColumns(defaultColumns.map((col) => ({ ...col, visible: true })));
    localStorage.setItem(
      getColumnsKey(entityKey),
      JSON.stringify(defaultColumns.map((col) => ({ field: col.field, headerName: col.headerName, visible: true })))
    );
    localStorage.removeItem(getOrderKey(entityKey));
  };

  // Prepare table data and pagination
  const tableData = React.useMemo(() => {
    const tableDataResult = data?.data?.data || [];
    return tableDataResult;
  }, [data]);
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

  // Load feeder options when modal opens
  React.useEffect(() => {
    if (showAddModal) {
      const loadOptions = async () => {
        try {
          const result = await getFeederNames.mutateAsync();
          const options = result.data.map((feeder: any) => ({ 
            label: feeder.name, 
            value: feeder.id 
          }));
          setFeederOptions(options);
        } catch (error) {
          console.error('Failed to load feeders:', error);
        }
      };
      loadOptions();
    }
  }, [showAddModal]);

  // Static feeder options loader
  const loadFeederOptions = React.useCallback(async () => {
    return feederOptions;
  }, [feederOptions]);

  // Consumer form fields with proper arrangement
  const consumerFormFields: FieldConfig[] = [
    {
      name: 'feederId',
      label: 'Feeder',
      type: 'asyncSelect',
      placeholder: 'Select feeder',
      loadOptions: loadFeederOptions,
      validation: z.string().min(1, 'Feeder is required'),
      layout: 'full',
      isClearable: true,
    },
    {
      name: 'name',
      label: 'Consumer Name',
      type: 'text',
      placeholder: 'Enter consumer name',
      validation: z.string().min(2, 'Consumer Name must be at least 2 characters'),
      layout: 'full',
    },
    {
      name: 'fatherName',
      label: 'Father Name',
      type: 'text',
      placeholder: 'Enter father name',
      validation: z.string().min(2, 'Father Name must be at least 2 characters'),
      layout: 'full',
    },
    {
      name: 'address',
      label: 'Address',
      type: 'textarea',
      placeholder: 'Enter address',
      validation: z.string().min(5, 'Address must be at least 5 characters'),
      layout: 'full',
      inputProps: { rows: 4 },
    },
    {
      name: 'consumerNumber',
      label: 'Consumer Number',
      type: 'text',
      placeholder: 'Enter consumer number',
      validation: z.string().min(1, 'Consumer Number is required'),
      layout: 'full',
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
    {
      name: 'isSolarPanelInstalled',
      label: 'Solar Panel Installed',
      type: 'switch',
      layout: 'full',
      inputProps: { className: 'w-5 h-5' },
    },
    {
      name: 'numberOfInverters',
      label: 'Number of Inverters',
      type: 'number',
      placeholder: 'Enter number of inverters (max 100)',
      validation: z.coerce.number().min(1, 'Must be at least 1').max(100, 'Maximum 100 inverters allowed').optional(),
      inputProps: { min: 1, max: 100 },
      layout: 'half',
      dependsOn: {
        field: 'isSolarPanelInstalled',
        condition: (value) => value === true,
      },
    },
    {
      name: 'solarCapacityKw',
      label: 'Solar Capacity (kW)',
      type: 'number',
      placeholder: 'Enter solar capacity',
      validation: z.coerce.number().min(0, 'Must be non-negative').optional(),
      inputProps: { step: '0.01' },
      layout: 'half',
      dependsOn: {
        field: 'isSolarPanelInstalled',
        condition: (value) => value === true,
      },
    },
    {
      name: 'installationDate',
      label: 'Installation Date',
      type: 'date',
      placeholder: 'Select installation date',
      validation: z.string().optional(),
      layout: 'half',
      dependsOn: {
        field: 'isSolarPanelInstalled',
        condition: (value) => value === true,
      },
    },
    {
      name: 'plantDegradationRate',
      label: 'Degradation Rate (%)',
      type: 'number',
      placeholder: 'Enter degradation rate',
      validation: z.coerce.number().min(0, 'Must be non-negative').max(100, 'Must be at most 100').optional(),
      inputProps: { step: '0.01' },
      layout: 'half',
      dependsOn: {
        field: 'isSolarPanelInstalled',
        condition: (value) => value === true,
      },
    },
    {
      name: 'otherLosses',
      label: 'Other Losses (%)',
      type: 'number',
      placeholder: 'Enter other losses',
      validation: z.coerce.number().min(0, 'Must be non-negative').max(100, 'Must be at most 100').optional(),
      inputProps: { step: '0.01' },
      layout: 'half',
      dependsOn: {
        field: 'isSolarPanelInstalled',
        condition: (value) => value === true,
      },
    },
  ];

  return (
    <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 p-2 sm:p-4 w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-1">Consumer Management</h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">Manage and monitor all consumers in your system</p>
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
              filterFields={consumerFilterFields}
              filters={filters}
              defaultFilters={{}}
              onFiltersChange={setFilters}
              onApplyFilters={() => {}}
              onClearFilters={() => setFilters({})}
              columnSelectorTitle="Consumer Columns"
              filterPanelTitle="Consumer Filters"
              loading={isLoading}
              onSelectionChanged={(ids: string[]) => {
                setSelectedIds(ids);
              }}
              page={pagination.page}
              pageSize={pagination.limit}
              total={pagination.totalCount}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              refFilterPanel={filterPanelRef}
              refColumnPanel={columnPanelRef}
              className=""
              getRowId={(params: any) => {
                return params.data?.id;
              }}
              onColumnsChange={handleColumnsChange}
              onResetColumns={handleResetColumns}
            />
            </div>
          ) : (
            <CommonCardList
              data={tableData}
              columns={localColumns.filter(col => col.visible)}
              loading={isLoading}
              getRowId={(row: any) => row.id}
              entityLabel="Consumer"
              entityKey="consumer"
              page={pagination.page}
              pageSize={pagination.limit}
              total={pagination.totalCount}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
        {/* Panels always available, regardless of view */}
        <CommonFilterPanel
          open={showFilterPanel}
          onClose={() => setShowFilterPanel(false)}
          filterFields={consumerFilterFields}
          filters={filters}
          onFiltersChange={setFilters}
          onApplyFilters={() => {}}
          onClearFilters={() => setFilters({})}
          title="Consumer Filters"
          entityKey={entityKey}
          defaultFilters={{}}
        />
        <CommonColumnSelectorPanel
          open={showColumnPanel}
          onClose={() => setShowColumnPanel(false)}
          columns={localColumns}
          onColumnsChange={handleColumnsChange}
          onResetColumns={handleResetColumns}
          title="Consumer Columns"
          entityKey={entityKey}
          defaultColumns={defaultColumns}
        />
      </div>
      {showAddModal && (
        <DraggableModal
          id="add-consumer-modal"
          title="Add Consumer"
          icon={<Plus className="w-5 h-5 text-primary-500" />}
          className="!max-w-4xl"
          onClose={() => {
            setShowAddModal(false);
            setInverterCount(0);
          }}
          zIndex={100}
        >
          <CommonDynamicForm
            fields={[...consumerFormFields, ...dynamicInverterFields]}
            initialValues={formInitialValues}
            onSubmit={handleAddConsumer}
            onCancel={() => {
              setShowAddModal(false);
              setInverterCount(0);
            }}
            submitLabel="Add Consumer"
            onChange={handleFormChange}
          />
        </DraggableModal>
      )}
      {showUploadPanel && (
        <ConsumerUploadInterface
          entityLabel="Consumer"
          fileCategory="consumer"
          fieldsDescription={consumerUploadFields}
          title="Upload Consumer Data"
          className=""
          showHeader={true}
          onClose={() => setShowUploadPanel(false)}
        />
      )}
    </div>
  );
};

export default Consumer;