import React, { useState, useEffect, useCallback } from "react";
import { UploadCloud, Download, Info, FileText, X } from "lucide-react";
import FileUpload from "../../common/FileUpload";
import Button from "../../common/Button";
import AsyncSelect, { Option } from "../../common/AsyncSelect";
import FileCard from "../../common/FileCard";
import FileModal from "../../common/FileModal";
import {
  useGetUploadedFilesStatusMutation,
  FileRow,
} from "../../../service/operations/filesAPI";
import {
  usePresignedUrlMutation,
  useRegisterFileMutation,
} from "../../../service/operations/filesAPI";
import { useGetFeederNamesMutation } from "../../../service/operations/feederAPI";
import { consumerEndpoints } from "../../../service/api";
import { useAppSelector } from "../../../slices/hooks";
import toast from 'react-hot-toast';
import axios from 'axios';

export interface ConsumerUploadInterfaceProps {
  entityLabel: string;
  fileCategory: string;
  fieldsDescription: Array<{
    name: string;
    dataType: string;
    desc: string;
  }>;
  title?: string;
  className?: string;
  showHeader?: boolean;
  onClose: () => void;
}

const ConsumerUploadInterface: React.FC<ConsumerUploadInterfaceProps> = ({
  entityLabel,
  fileCategory,
  fieldsDescription,
  title = "Upload Data",
  className = "",
  showHeader = true,
  onClose,
}) => {
  const [tab, setTab] = useState<"upload" | "description" | "files">("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [showFileModal, setShowFileModal] = useState(false);
  const [selectedFeeders, setSelectedFeeders] = useState<Option[]>([]);
  const [feederOptions, setFeederOptions] = useState<Option[]>([]);
  const [feederOptionsLoaded, setFeederOptionsLoaded] = useState(false);

  const { token } = useAppSelector((state) => state.auth);

  // File status mutation
  const {
    mutate: fetchFiles,
    data: filesData,
    isPending: filesLoading,
    error: filesError,
  } = useGetUploadedFilesStatusMutation(fileCategory);

  // File upload mutations
  const presignedUrlMutation = usePresignedUrlMutation();
  const registerFileMutation = useRegisterFileMutation();
  const getFeederNames = useGetFeederNamesMutation();

  // Memoized feeder options loader
  const loadFeederOptions = useCallback(async () => {
    if (feederOptionsLoaded && feederOptions.length > 0) return feederOptions;
    try {
      const result = await getFeederNames.mutateAsync();
      const options = result.data.map((feeder: any) => ({
        label: feeder.name,
        value: feeder.id
      }));
      setFeederOptions(options);
      setFeederOptionsLoaded(true);
      return options;
    } catch (error) {
      console.error('Failed to load feeders:', error);
      return [];
    }
  }, []);

  // Fetch files when switching to files tab or after successful upload
  useEffect(() => {
    if (tab === "files" || localSuccess) {
      fetchFiles();
    }
  }, [tab, localSuccess, fetchFiles]);

  const handleFileClick = (file: FileRow) => {
    setSelectedFileId(file.id);
    setShowFileModal(true);
  };

  // Handle template download
  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get(consumerEndpoints.CONSUMER_TEMPLATE_API, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'consumer_template.xlsx');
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

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-30 z-40" onClick={onClose} />
      
      {/* Modal */}
      <div className={`fixed top-0 right-0 h-dvh w-[90%] md:w-1/3 bg-white dark:bg-neutral-800 shadow-2xl z-50 flex flex-col border-l border-neutral-200 dark:border-neutral-700 ${className}`}>
        {/* Header with close button */}
        <div className="flex justify-between items-center p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-primary-500 dark:text-primary-400" />
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
          >
            <X className="w-5 h-5 text-neutral-500 dark:text-neutral-300" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto">
          <div className="">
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
            <div className="p-4 h-full">
              {tab === "upload" && (
                <div className="space-y-4">
                  {/* Feeder Selection */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                      Select Feeders (Optional)
                    </label>
                    <AsyncSelect
                      isMulti
                      placeholder="Select feeders to show their IDs"
                      loadOptions={loadFeederOptions}
                      value={selectedFeeders}
                      onChange={(value) => setSelectedFeeders(Array.isArray(value) ? value : [])}
                      isClearable
                    />
                    {selectedFeeders.length > 0 && (
                      <div className="mt-2 p-3 bg-neutral-50 dark:bg-neutral-900 rounded-lg">
                        <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                          Selected Feeder IDs for reference:
                        </p>
                        <div className="space-y-1">
                          {selectedFeeders.map((feeder) => (
                            <div key={feeder.value} className="text-xs text-neutral-600 dark:text-neutral-400">
                              <span className="font-medium">{feeder.label}:</span> {feeder.value}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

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
                    <div className="grid gap-3 h-full">
                      {filesData.data.data.map((file: FileRow) => (
                        <FileCard
                          key={file.id}
                          file={file}
                          onClick={handleFileClick}
                          onRefresh={fetchFiles}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* File Details Modal */}
      <FileModal
        id="file-details-modal-consumer"
        file={filesData?.data?.data?.find((f: FileRow) => f.id === selectedFileId) || null}
        open={showFileModal}
        onClose={() => {
          setShowFileModal(false);
          setSelectedFileId(null);
        }}
      />
    </>
  );
};

export default ConsumerUploadInterface; 