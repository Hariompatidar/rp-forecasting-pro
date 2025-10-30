import React, { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../../slices/hooks';
import { useGetConsumerDetailQuery, useUpdateConsumerMutation } from '../../service/operations/consumerAPI';
import { useGetFeederNamesMutation } from '../../service/operations/feederAPI';
import { User, Edit, MapPin, Zap, Settings, Home, Globe } from 'lucide-react';
import { toast } from 'react-hot-toast';
import DraggableModal from '../../components/common/DraggableModal';
import CommonDynamicForm, { FieldConfig } from '../../components/core/table/CommonDynamicForm';
import { z } from 'zod';

interface ConsumerDetail {
  id: string;
  feederId: string;
  name: string;
  fatherName: string;
  address: string;
  consumerNumber: string;
  isSolarPanelInstalled: boolean;
  solarCapacityKw: string | null;
  numberOfInverters: number | null;
  inverterDetails: { name: string; efficiency: number; acCapacity: number; dcCapacity: number; inverterId: string }[] | null;
  installationDate: string | null;
  plantDegradationRate: string | null;
  otherLosses: string | null;
  latitude: string;
  longitude: string;
  createdBy: { id: string; value: string } | null;
  updatedBy: { id: string; value: string } | null;
  createdAt: string;
  updatedAt: string | null;
}

const Overview = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAppSelector((state) => state.auth);
  
  // State for update modal
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [inverterCount, setInverterCount] = useState(0);
  const [feederOptions, setFeederOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [currentFeederName, setCurrentFeederName] = useState<string>('');

  // API hooks
  const { data: consumerResponse, isLoading, error } = useGetConsumerDetailQuery({ id: id!, token: token! });
  const consumer = consumerResponse?.data;
  const updateConsumer = useUpdateConsumerMutation();
  const getFeederNames = useGetFeederNamesMutation();

  // Load feeder options
  const loadFeederOptions = React.useCallback(async () => {
    if (feederOptions.length === 0) {
      try {
        const result = await getFeederNames.mutateAsync();
        // Access the data property from the response
        const feeders = (result as any).data || result;
        const options = feeders.map((feeder: any) => ({ label: feeder.name, value: feeder.id }));
        setFeederOptions(options);
        
        // Set current feeder name if consumer data is available
        if (consumer && consumer.feederId) {
          const currentFeeder = feeders.find((feeder: any) => feeder.id === consumer.feederId);
          if (currentFeeder) {
            setCurrentFeederName(currentFeeder.name);
          }
        }
      } catch (error) {
        console.error('Failed to load feeder options:', error);
      }
    }
    return feederOptions;
  }, [feederOptions, getFeederNames, consumer]);

  // Load feeder name when consumer data is available
  useEffect(() => {
    if (consumer && consumer.feederId && feederOptions.length === 0) {
      loadFeederOptions();
    }
  }, [consumer, feederOptions.length, loadFeederOptions]);

  // Consumer form fields for update
  const consumerFormFields: FieldConfig[] = [
    {
      name: 'feederName',
      label: 'Feeder',
      type: 'text',
      placeholder: 'Feeder name',
      validation: z.string().optional(),
      layout: 'full',
      inputProps: { readOnly: true, className: 'bg-gray-50 dark:bg-gray-700' },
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

  // Generate dynamic inverter detail fields
  const dynamicInverterFields: FieldConfig[] = useMemo(() => {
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
            validation: z.coerce.number().min(0, 'Must be non-negative').optional(),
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
            validation: z.coerce.number().min(0, 'Must be non-negative').optional(),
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
            validation: z.coerce.number().min(0, 'Must be non-negative').max(100, 'Must be at most 100').optional(),
            inputProps: { step: '0.01' },
            layout: 'half',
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

  // Prepare initial values for the form
  const formInitialValues = useMemo(() => {
    if (!consumer) return {};
    
    const values: any = {
      id: id, // Use the ID from URL params instead of consumer.id
      feederId: consumer.feederId,
      feederName: currentFeederName || 'Loading...',
      name: consumer.name,
      fatherName: consumer.fatherName,
      address: consumer.address,
      consumerNumber: consumer.consumerNumber,
      latitude: parseFloat(consumer.latitude),
      longitude: parseFloat(consumer.longitude),
      isSolarPanelInstalled: consumer.isSolarPanelInstalled,
      numberOfInverters: consumer.numberOfInverters,
      solarCapacityKw: consumer.solarCapacityKw ? parseFloat(consumer.solarCapacityKw) : null,
      installationDate: consumer.installationDate ? consumer.installationDate.split('T')[0] : null,
      plantDegradationRate: consumer.plantDegradationRate ? parseFloat(consumer.plantDegradationRate) : null,
      otherLosses: consumer.otherLosses ? parseFloat(consumer.otherLosses) : null,
    };

    // Add inverter details if they exist
    if (consumer.inverterDetails && consumer.inverterDetails.length > 0) {
      setInverterCount(consumer.inverterDetails.length);
      consumer.inverterDetails.forEach((inverter: any, index: number) => {
        values[`inverterDetails_${index}_name`] = inverter.name;
        values[`inverterDetails_${index}_acCapacity`] = inverter.acCapacity;
        values[`inverterDetails_${index}_dcCapacity`] = inverter.dcCapacity;
        values[`inverterDetails_${index}_efficiency`] = inverter.efficiency;
      });
    }

    return values;
  }, [consumer, id, currentFeederName]);

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-600"></div>
      </div>
    );
  }

  if (error || !consumer) {
    return (
      <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">Consumer Not Found</h2>
          <p className="text-neutral-600 dark:text-neutral-400">The requested consumer could not be loaded.</p>
        </div>
      </div>
    );
  }

  const handleEdit = () => {
    setShowUpdateModal(true);
  };

  const handleUpdateConsumer = async (data: any) => {
    try {
      // Prepare inverter details
      const inverterDetails = [];
      for (let i = 0; i < inverterCount; i++) {
        const name = data[`inverterDetails_${i}_name`];
        const acCapacity = data[`inverterDetails_${i}_acCapacity`];
        const dcCapacity = data[`inverterDetails_${i}_dcCapacity`];
        const efficiency = data[`inverterDetails_${i}_efficiency`];
        
        if (name && acCapacity && dcCapacity && efficiency) {
          inverterDetails.push({
            name,
            acCapacity: parseFloat(acCapacity),
            dcCapacity: parseFloat(dcCapacity),
            efficiency: parseFloat(efficiency),
          });
        }
      }

      // Prepare update data
      const updateData = {
        id: id!, // Use the consumer ID from URL params
        feederId: consumer?.feederId, // Include the feeder ID from consumer data
        name: data.name,
        fatherName: data.fatherName,
        address: data.address,
        consumerNumber: data.consumerNumber,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        isSolarPanelInstalled: data.isSolarPanelInstalled,
        numberOfInverters: data.isSolarPanelInstalled ? parseInt(data.numberOfInverters) || 0 : null,
        solarCapacityKw: data.isSolarPanelInstalled ? parseFloat(data.solarCapacityKw) || null : null,
        installationDate: data.isSolarPanelInstalled && data.installationDate ? data.installationDate : null,
        plantDegradationRate: data.isSolarPanelInstalled ? parseFloat(data.plantDegradationRate) || null : null,
        otherLosses: data.isSolarPanelInstalled ? parseFloat(data.otherLosses) || null : null,
        inverterDetails: data.isSolarPanelInstalled && inverterDetails.length > 0 ? inverterDetails : null,
      };

      await updateConsumer.mutateAsync(updateData);
      setShowUpdateModal(false);
    } catch (error: any) {
      console.error('Failed to update consumer:', error);
      toast.error(error.message || 'Failed to update consumer');
    }
  };

  const handleFormChange = (data: any) => {
    // Handle form changes if needed
    if (data.isSolarPanelInstalled && data.numberOfInverters) {
      const count = parseInt(data.numberOfInverters) || 0;
      if (count !== inverterCount) {
        setInverterCount(count);
      }
    } else if (!data.isSolarPanelInstalled) {
      setInverterCount(0);
    }
  };

  return (
    <div className="min-h-dvh bg-neutral-100 dark:bg-neutral-900 p-2 md:p-4">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-2 md:p-4 mb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative md:ml-0 ml-4">
              <User className="w-8 h-8 text-neutral-600 dark:text-neutral-400 mr-4" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-neutral-900 dark:text-white">
                {consumer.name}
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                <span className="flex items-center">
                  <Zap className="w-4 h-4 mr-1" />
                  consumer: {consumer.consumerNumber}
                </span>
                <span className="flex items-center">
                  <Settings className="w-4 h-4 mr-1" />
                  ID: {consumer.id.slice(0, 8)}...
                </span>
              </div>
            </div>
          </div>
          
          <button
            onClick={handleEdit}
            className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
            title="Edit Consumer"
          >
            <Edit className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Consumer Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 mb-2">
        {/* Personal Information */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center mb-4">
            <Home className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mr-3" />
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Personal Information</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Father Name</span>
              <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.fatherName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Consumer Number</span>
              <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.consumerNumber}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Consumer ID</span>
              <span className="text-sm font-medium text-neutral-900 dark:text-white font-mono">{consumer.id.slice(0, 8)}...</span>
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center mb-4">
            <MapPin className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mr-3" />
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Location Details</h3>
          </div>
          <div className="space-y-3">
            <div className="mb-3">
              <div className="flex items-center mb-2">
                <Globe className="w-4 h-4 text-neutral-500 mr-2" />
                <span className="text-sm font-medium text-neutral-900 dark:text-white">Address</span>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{consumer.address}</p>
            </div>
            <div className="flex justify-between py-2 border-t border-neutral-100 dark:border-neutral-700">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Coordinates</span>
              <span className="text-sm font-medium text-neutral-900 dark:text-white font-mono">
                {parseFloat(consumer.latitude).toFixed(6)}, {parseFloat(consumer.longitude).toFixed(6)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Information Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 mb-2">
        {/* Solar Panel Status */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center mb-4">
            <Zap className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mr-3" />
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Solar Panel Status</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Status</span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                consumer.isSolarPanelInstalled 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {consumer.isSolarPanelInstalled ? 'Installed' : 'Not Installed'}
              </span>
            </div>
            {consumer.isSolarPanelInstalled && (
              <>
                <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">Capacity</span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.solarCapacityKw} kW</span>
                </div>
                <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">Inverters</span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.numberOfInverters}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">Installation Date</span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    {consumer.installationDate ? new Date(consumer.installationDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* System Details */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center mb-4">
            <Settings className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mr-3" />
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">System Details</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
              <span className="text-sm text-neutral-600 dark:text-neutral-400">Created</span>
              <span className="text-sm font-medium text-neutral-900 dark:text-white">
                {new Date(consumer.createdAt).toLocaleDateString()}
              </span>
            </div>
            {consumer.updatedAt && (
              <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
                <span className="text-sm text-neutral-600 dark:text-neutral-400">Last Updated</span>
                <span className="text-sm font-medium text-neutral-900 dark:text-white">
                  {new Date(consumer.updatedAt).toLocaleDateString()}
                </span>
              </div>
            )}
            {consumer.isSolarPanelInstalled && (
              <>
                <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-neutral-700">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">Degradation Rate</span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.plantDegradationRate}%</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-neutral-600 dark:text-neutral-400">Other Losses</span>
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">{consumer.otherLosses}%</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Inverter Details */}
      {consumer.isSolarPanelInstalled && consumer.inverterDetails && consumer.inverterDetails.length > 0 && (
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6 mb-2">
          <div className="flex items-center mb-6">
            <Zap className="w-5 h-5 text-neutral-600 dark:text-neutral-400 mr-3" />
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Inverter Details</h3>
            <span className="ml-auto px-3 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-full text-xs font-medium">
              {consumer.inverterDetails.length} Inverter{consumer.inverterDetails.length > 1 ? 's' : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {consumer.inverterDetails.map((inverter: any, index: number) => (
              <div key={index} className="bg-neutral-50 dark:bg-neutral-700 rounded-lg p-4 border border-neutral-200 dark:border-neutral-600">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-neutral-900 dark:text-white">
                    {inverter.name}
                  </h4>
                  <span className="px-2 py-1 bg-neutral-200 dark:bg-neutral-600 text-neutral-700 dark:text-neutral-300 rounded text-xs font-medium">
                    #{index + 1}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between py-1">
                    <span className="text-xs text-neutral-600 dark:text-neutral-400">AC Capacity</span>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white">{inverter.acCapacity} kW</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-xs text-neutral-600 dark:text-neutral-400">DC Capacity</span>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white">{inverter.dcCapacity} kW</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-xs text-neutral-600 dark:text-neutral-400">Efficiency</span>
                    <span className="text-sm font-medium text-neutral-900 dark:text-white">{inverter.efficiency}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Welcome Section */}
      <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-6 h-6 text-neutral-600 dark:text-neutral-400" />
          </div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">Consumer Overview</h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-4 max-w-md mx-auto">
            Welcome to {consumer.name}'s detailed overview. Use the navigation sidebar to explore different sections and manage this consumer's data.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <div className="flex items-center px-3 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-full">
              <Zap className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Energy Management</span>
            </div>
            <div className="flex items-center px-3 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-full">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">Location Tracking</span>
            </div>
            <div className="flex items-center px-3 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 rounded-full">
              <Settings className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">System Monitoring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Update Consumer Modal */}
      {showUpdateModal && (
        <DraggableModal
          id="update-consumer-modal"
          title="Update Consumer"
          icon={<Edit className="w-5 h-5 text-primary-500" />}
          className="!max-w-4xl"
          onClose={() => {
            setShowUpdateModal(false);
            setInverterCount(0);
          }}
          zIndex={100}
        >
          <CommonDynamicForm
            fields={[...consumerFormFields, ...dynamicInverterFields]}
            initialValues={formInitialValues}
            onSubmit={handleUpdateConsumer}
            onCancel={() => {
              setShowUpdateModal(false);
              setInverterCount(0);
            }}
            submitLabel="Update Consumer"
            onChange={handleFormChange}
          />
        </DraggableModal>
      )}
    </div>
  );
};

export default Overview; 