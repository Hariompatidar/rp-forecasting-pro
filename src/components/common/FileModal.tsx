import React from 'react';
import { FileText, CheckCircle, AlertCircle, Clock, Play } from 'lucide-react';
import DraggableModal from './DraggableModal';
import { FileRow } from '../../service/operations/filesAPI';
import { formateDateTime, formatFileSize, getProgressPercentage, getStatusStyles } from '../../utils/gridFormatters';

export interface FileModalProps {
  file: FileRow | null;
  open: boolean;
  onClose: () => void;
  id?: string;
}

const FileModal: React.FC<FileModalProps> = ({ file, open, onClose, id = "file-details-modal" }) => {
  if (!file || !open) return null;

  // File status steps configuration
  const statusSteps: Array<{
    key: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'Uploaded', label: 'Uploaded', icon: CheckCircle },
    { key: 'Parsing', label: 'Parsing', icon: Play },
    { key: 'Validating', label: 'Validating', icon: Clock },
    { key: 'Processing', label: 'Processing', icon: Clock },
    { key: 'Succeeded', label: 'Completed', icon: CheckCircle },
    { key: 'Failed', label: 'Failed', icon: AlertCircle },
  ];

  // Helper functions for stepper
  const getCurrentStepIndex = (status: string) => {
    const stepIndex = statusSteps.findIndex(step => step.key === status);
    return stepIndex >= 0 ? stepIndex : 0;
  };

  const getStepStatus = (stepKey: string, currentStatus: string) => {
    const currentIndex = getCurrentStepIndex(currentStatus);
    const stepIndex = statusSteps.findIndex(step => step.key === stepKey);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  // Status Stepper Component
  const StatusStepper: React.FC<{ status: string; className?: string }> = ({ status, className = "" }) => {
    const currentIndex = getCurrentStepIndex(status);
    
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        {statusSteps.map((step, index) => {
          const stepStatus = getStepStatus(step.key, status);
          const IconComponent = step.icon;
          
          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-200 ${
                    stepStatus === 'completed'
                      ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
                      : stepStatus === 'current'
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
                      : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-700 dark:text-neutral-500'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                <span className={`text-xs mt-1 text-center ${
                  stepStatus === 'completed'
                    ? 'text-green-600 dark:text-green-400'
                    : stepStatus === 'current'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-neutral-400 dark:text-neutral-500'
                }`}>
                  {step.label}
                </span>
              </div>
              {index < statusSteps.length - 1 && (
                <div
                  className={`w-8 h-0.5 transition-all duration-200 ${
                    index < currentIndex
                      ? 'bg-green-200 dark:bg-green-800'
                      : 'bg-neutral-200 dark:bg-neutral-700'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <DraggableModal
      id={id}
      title="File Details"
      icon={<FileText className="w-5 h-5 text-primary-500" />}
      className="!max-w-4xl !max-h-[90vh]"
      onClose={onClose}
      zIndex={100}
    >
      <div className="space-y-6">
        {/* File Header */}
        <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-neutral-500 dark:text-neutral-400" />
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {file.fileName}
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {file.fileType}
              </p>
            </div>
          </div>
          <span
            className={`text-sm font-medium px-4 py-2 rounded-full ${getStatusStyles(
              file.status
            )}`}
          >
            {file.status}
          </span>
        </div>

        {/* Status Stepper */}
        <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 mb-3">
            Processing Status
          </h4>
          <div className="overflow-x-auto">
            <StatusStepper status={file.status} className="min-w-max" />
          </div>
        </div>

        {/* File Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              File Information
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">File Size:</span>
                <span className="font-medium">{formatFileSize(file.fileSize)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Category:</span>
                <span className="font-medium capitalize">{file.fileCategory || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Uploaded:</span>
                <span className="font-medium">{file.createdAt ? formateDateTime(file.createdAt) : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Last Updated:</span>
                <span className="font-medium">{file.updatedAt ? formateDateTime(file.updatedAt) : 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Processing Information
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Total Rows:</span>
                <span className="font-medium">{file.totalRows || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Processed Rows:</span>
                <span className="font-medium">{file.processedRows || "0"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Failed Rows:</span>
                <span className="font-medium">{file.failedRows || "0"}</span>
              </div>
              {file.processingStartTime && (
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Started:</span>
                  <span className="font-medium">{formateDateTime(file.processingStartTime)}</span>
                </div>
              )}
              {file.processingEndTime && (
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Completed:</span>
                  <span className="font-medium">{formateDateTime(file.processingEndTime)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar for Active Processing */}
        {["Parsing", "Validating", "Processing"].includes(file.status) && (
          <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                Processing Progress
              </span>
              <span className="text-sm text-neutral-600 dark:text-neutral-400">
                {getProgressPercentage(file)}%
              </span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getStatusStyles(
                  file.status
                )
                  .split(" ")
                  .find((c) => c.startsWith("bg-"))}`}
                style={{
                  width: `${getProgressPercentage(file)}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              <span>{file.processedRows || "0"} processed</span>
              <span>{file.totalRows || "N/A"} total</span>
            </div>
          </div>
        )}

        <p className='text-xs text-red-700 dark:text-red-300'>TODO: Need to change the errors after both file processing services are completed</p>

        {/* Error Information */}
        {file.status === "Failed" && (
          <div className="space-y-4">
            {/* Validation Errors */}
            {file.validationErrors && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <h4 className="text-sm font-semibold text-red-900 dark:text-red-100 mb-2">
                  Validation Errors
                </h4>
                <div className="space-y-2">
                  {(() => {
                    try {
                      const errors = Array.isArray(file.validationErrors) 
                        ? file.validationErrors 
                        : JSON.parse(file.validationErrors as string);
                      return Array.isArray(errors) ? (
                        errors.map((errorGroup: any, groupIndex: number) => (
                          <div key={groupIndex} className="space-y-2">
                            {errorGroup.message && (
                              <div className="font-medium text-red-800 dark:text-red-200">
                                {errorGroup.message}
                              </div>
                            )}
                            {errorGroup.details && Array.isArray(errorGroup.details) && (
                              <div className="ml-4 space-y-1">
                                {errorGroup.details.map((error: any, index: number) => (
                                  <div key={index} className="text-sm text-red-700 dark:text-red-300">
                                    {/* <span className="font-medium">{error.message}</span>
                                    {error.details?.value && (
                                      <span className="text-red-600 dark:text-red-400">
                                        {" "}(Value: {error.details.value})
                                      </span>
                                    )} */}
                                    <span className="font-medium">{error.error}</span>
                                    {error.header && (
                                      <span className="text-red-600 dark:text-red-400">
                                        {" "}(Received Header: {error.header})
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-red-700 dark:text-red-300">
                          {String(file.validationErrors)}
                        </div>
                      );
                    } catch {
                      return (
                        <div className="text-sm text-red-700 dark:text-red-300">
                          {String(file.validationErrors)}
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            )}

            {/* General Errors */}
            {file.error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <h4 className="text-sm font-semibold text-red-900 dark:text-red-100 mb-2">
                  Processing Errors
                </h4>
                <div className="space-y-2">
                  {(() => {
                    if (Array.isArray(file.error)) {
                      return file.error.map((error: any, index: number) => (
                        // <div key={index} className="text-sm text-red-700 dark:text-red-300">
                        //   {/* <span className="font-medium">{error.message}:</span> {error.details?.error || String(error.details)} */}
                        //   <span className="font-medium">{error.message}</span>
                        <div key={index} className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                          <div className="text-sm text-red-700 dark:text-red-300 font-medium mb-2">
                            {error.message}
                          </div>
                          {error.details && Array.isArray(error.details) && (
                            <div className="space-y-2">
                              {error.details.map((detail: any, detailIndex: number) => (
                                <div key={detailIndex} className="text-sm text-red-600 dark:text-red-400 pl-4 border-l-2 border-red-300 dark:border-red-700">
                                  <div className="font-medium mb-1">{detail.error}</div>
                                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">{detail.message}</div>
                                  {detail.detailError && (
                                    <div className="text-xs text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                      <div><strong>Feeder Id:</strong> {detail.detailError.feederId}</div>
                                      <div><strong>Consumer:</strong> {detail.detailError.name}</div>
                                      <div><strong>Consumer Number:</strong> {detail.detailError.consumerNumber}</div>
                                      <div><strong>Address:</strong> {detail.detailError.address}</div>
                                      {detail.detailError.solarCapacityKw && (
                                        <div><strong>Solar Capacity:</strong> {detail.detailError.solarCapacityKw} kW</div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ));
                    } else if (typeof file.error === 'object' && file.error !== null) {
                      return Object.entries(file.error as Record<string, any>).map(([key, value]) => (
                        <div key={key} className="text-sm text-red-700 dark:text-red-300">
                          <span className="font-medium">{key}:</span> {String(value)}
                        </div>
                      ));
                    } else {
                      return (
                        <div className="text-sm text-red-700 dark:text-red-300">
                          {String(file.error)}
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Success Information */}
        {file.status === "Succeeded" && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <h4 className="text-sm font-semibold text-green-900 dark:text-green-100">
                File Processed Successfully
              </h4>
            </div>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              All {file.processedRows || 0} rows were processed successfully.
            </p>
          </div>
        )}
      </div>
    </DraggableModal>
  );
};

export default FileModal; 