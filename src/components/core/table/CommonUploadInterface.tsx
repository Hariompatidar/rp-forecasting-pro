import React, { useState, useEffect } from "react";
import { UploadCloud, Download, Info, FileText, CheckCircle, AlertCircle, Clock, Play } from "lucide-react";
import FileUpload from "../../common/FileUpload";
import Button from "../../common/Button";
import DraggableModal from "../../common/DraggableModal";
import {
  useGetUploadedFilesStatusMutation,
  useGetFileDetailsQuery,
  FileRow,
} from "../../../service/operations/filesAPI";
import {
  formateDateTime,
  formatFileSize,
  getProgressPercentage,
  getStatusStyles,
} from "../../../utils/gridFormatters";
import { usePresignedUrlMutation, useRegisterFileMutation } from "../../../service/operations/filesAPI";
import toast from 'react-hot-toast';

export interface UploadFieldDescription {
  name: string;
  dataType: string;
  desc: string;
}

export interface CommonUploadInterfaceProps {
  entityLabel: string;
  fileCategory: string;
  fieldsDescription: UploadFieldDescription[];
  onDownloadTemplate?: () => Promise<void>;
  title?: string;
  className?: string;
  showHeader?: boolean;
  showConsumerId?: boolean;
  consumerId?: string;
}

const CommonUploadInterface: React.FC<CommonUploadInterfaceProps> = ({
  entityLabel,
  fileCategory,
  fieldsDescription,
  onDownloadTemplate,
  title = "Upload Data",
  className = "",
  showHeader = true,
  showConsumerId = false,
  consumerId,
}) => {
  const [tab, setTab] = useState<"upload" | "description" | "files">("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [showFileModal, setShowFileModal] = useState(false);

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

  // File status mutation
  const {
    mutate: fetchFiles,
    data: filesData,
    isPending: filesLoading,
    error: filesError,
  } = useGetUploadedFilesStatusMutation(fileCategory);

  // File details query with auto-refresh
  const {
    data: selectedFileDetails,
  } = useGetFileDetailsQuery(selectedFileId || '', {
    enabled: !!selectedFileId,
    refetchInterval: (data: FileRow | undefined) => {
      // Auto-refresh every 2 seconds if status is not final
      if (data?.status && !['Failed', 'Succeeded'].includes(data.status)) {
        return 2000;
      }
      return false;
    },
  });

  // File upload mutations
  const presignedUrlMutation = usePresignedUrlMutation();
  const registerFileMutation = useRegisterFileMutation();

  // Fetch files when switching to files tab or after successful upload
  useEffect(() => {
    if (tab === "files" || localSuccess) {
      fetchFiles();
    }
  }, [tab, localSuccess, fetchFiles]);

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

  const handleFileClick = (file: FileRow) => {
    setSelectedFileId(file.id);
    setShowFileModal(true);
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

  // File upload handler
  const handleUpload = async () => {
    setLocalError(null);
    setLocalSuccess(false);

    if (!files.length) {
      setLocalError("Please select a file to upload.");
      return;
    }

    try {
      const file = files[0];
      const { url, key } = await presignedUrlMutation.mutateAsync({
        fileName: file.name,
        fileType: file.type,
        fileCategory: fileCategory,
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
        fileCategory: fileCategory,
        fileSize: file.size,
        status: 'Uploaded',
      });
      
      setLocalSuccess(true);
      setFiles([]);
      toast.success(`${entityLabel} file uploaded successfully!`);
    } catch (err: any) {
      setLocalError(err?.message || "Upload failed.");
      toast.error(err?.message || 'Upload failed');
    }
  };

  // Download template handler
  const handleDownloadTemplate = async () => {
    if (onDownloadTemplate) {
      try {
        await onDownloadTemplate();
      } catch (error: any) {
        toast.error(error.message || 'Failed to download template');
      }
    } else {
      toast.success('Template downloaded successfully!');
    }
  };

  return (
    <>
      <div className={`bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 ${className}`}>
        {/* Header */}
        {showHeader && (
          <div className="flex justify-between items-center p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
            <div className="flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary-500 dark:text-primary-400" />
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {title}
              </h3>
            </div>
            {showConsumerId && consumerId && (
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                Consumer ID: {consumerId}
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex gap-2 p-2">
            <Button
              variant={tab === "upload" ? "primary" : "outline"}
              onClick={() => setTab("upload")}
              className="flex-1 text-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              Upload
            </Button>
            <Button
              variant={tab === "description" ? "primary" : "outline"}
              onClick={() => setTab("description")}
              className="flex-1 text-sm"
            >
              <Info className="w-4 h-4 mr-2" />
              Fields
            </Button>
            <Button
              variant={tab === "files" ? "primary" : "outline"}
              onClick={() => setTab("files")}
              className="flex-1 text-sm"
            >
              <FileText className="w-4 h-4 mr-2" />
              Files
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {tab === "upload" && (
            <div className="space-y-4">
              <Button
                variant="outline"
                className="w-full text-sm"
                onClick={handleDownloadTemplate}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Format Sheet
              </Button>
              <FileUpload
                label={`Upload ${entityLabel} Excel File`}
                accept={{
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                    [".xlsx"],
                }}
                multiple={false}
                onChange={setFiles}
                value={files}
              />
              {localError && (
                <div className="text-error-500 dark:text-error-400 text-sm mt-2">
                  {localError}
                </div>
              )}
              {localSuccess && (
                <div className="text-success-600 dark:text-success-400 text-sm mt-2">
                  Upload successful!
                </div>
              )}
              <Button
                className="w-full text-sm"
                loading={presignedUrlMutation.isPending || registerFileMutation.isPending}
                onClick={handleUpload}
              >
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </div>
          )}

          {tab === "description" && (
            <div>
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-neutral-100 dark:bg-neutral-700">
                  <tr>
                    <th className="p-2 text-left font-semibold border-b border-neutral-200 dark:border-neutral-600">
                      Field
                    </th>
                    <th className="p-2 text-left font-semibold border-b border-neutral-200 dark:border-neutral-600">
                      Type
                    </th>
                    <th className="p-2 text-left font-semibold border-b border-neutral-200 dark:border-neutral-600">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fieldsDescription.map((field) => (
                    <tr
                      key={field.name}
                      className="border-t border-neutral-200 dark:border-neutral-700"
                    >
                      <td className="p-2 font-mono text-xs text-primary-600 dark:text-primary-400">
                        {field.name}
                      </td>
                      <td className="p-2">
                        <span className="px-2 py-1 text-xs rounded-full bg-neutral-200 dark:bg-neutral-600">
                          {field.dataType}
                        </span>
                      </td>
                      <td className="p-2">{field.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "files" && (
            <div className="">
              {filesLoading && (
                <div className="text-center text-neutral-500 dark:text-neutral-400">
                  Loading files...
                </div>
              )}
              {filesError && (
                <div className="text-error-500 dark:text-error-400 text-sm">
                  {filesError.message || "Failed to load files."}
                </div>
              )}
              {!filesLoading &&
                !filesError &&
                filesData?.data?.data?.length === 0 && (
                  <div className="text-center text-neutral-500 dark:text-neutral-400">
                    No files uploaded yet.
                  </div>
                )}
              {!filesLoading && filesData?.data?.data?.length > 0 && (
                <div className="grid gap-3">
                  {filesData.data.data.map((file: FileRow) => (
                    <div
                      key={file.id}
                      className="p-2 md:p-4 bg-neutral-50 dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 focus-within:ring-2 focus-within:ring-primary-500 dark:focus-within:ring-primary-400 transition-all duration-200 cursor-pointer"
                      onClick={() => handleFileClick(file)}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-neutral-500 dark:text-neutral-400 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1">
                                                          <h4
                              className="text-sm sm:text-base font-semibold text-neutral-700 dark:text-neutral-100 truncate group relative"
                              title={file.fileName}
                            >
                              {file.fileName}
                            </h4>
                            </div>
                            <span
                              className={`text-xs sm:text-sm font-medium px-3 py-1 sm:px-4 sm:py-1.5 rounded-full ${getStatusStyles(
                                file.status
                              )}`}
                            >
                              {file.status}
                            </span>
                          </div>
                          <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
                                                      <p>
                            <span className="font-medium">Type:</span>{" "}
                            {file.fileType}
                          </p>
                          <p>
                            <span className="font-medium">Size:</span>{" "}
                            {formatFileSize(file.fileSize)}
                          </p>
                          <p>
                            <span className="font-medium">Uploaded:</span>{" "}
                            {formateDateTime(file.createdAt)}
                          </p>
                          <p>
                            <span className="font-medium">Total Rows:</span>{" "}
                            {file.totalRows || "N/A"}
                          </p>
                          <p>
                            <span className="font-medium">Processed:</span>{" "}
                            {file.processedRows || "0"}
                          </p>
                          <p>
                            <span className="font-medium">Failed:</span>{" "}
                            {file.failedRows || "0"}
                          </p>
                          </div>
                          {["Parsing", "Validating", "Processing"].includes(
                            file.status
                          ) && (
                            <div className="mt-4 sm:mt-5">
                              <div className="text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-300 flex justify-between items-center">
                                <span>
                                  Progress: {getProgressPercentage(file)}%
                                </span>
                                                              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                {file.processedRows || "0"}/
                                {file.totalRows || "N/A"}
                              </span>
                              </div>
                              <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2 sm:h-2.5 mt-2 overflow-hidden">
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
                            </div>
                          )}
                          <div className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                            Click to view details
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* File Details Modal */}
      {showFileModal && selectedFileDetails && (() => {
        const file = selectedFileDetails as FileRow;
        return (
          <DraggableModal
            id="file-details-modal"
            title="File Details"
            icon={<FileText className="w-5 h-5 text-primary-500" />}
            className="!max-w-4xl !max-h-[90vh]"
            onClose={() => {
              setShowFileModal(false);
              setSelectedFileId(null);
            }}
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
                                        <span className="font-medium">{error.message}</span>
                                        {error.details?.value && (
                                          <span className="text-red-600 dark:text-red-400">
                                            {" "}(Value: {error.details.value})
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
                              <div key={index} className="text-sm text-red-700 dark:text-red-300">
                                <span className="font-medium">{error.message}:</span> {error.details?.error || String(error.details)}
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
      })()}
    </>
  );
};

export default CommonUploadInterface; 