import React, { useState, useEffect, useCallback } from "react";
import { UploadCloud, Download, Info, FileText } from "lucide-react";
import FileUpload from "../../common/FileUpload";
import Button from "../../common/Button";
import FileCard from "../../common/FileCard";
import FileModal from "../../common/FileModal";
import TemplateDownloadModal from "../../common/TemplateDownloadModal";
import {
  useGetUploadedFilesStatusMutation,
  FileRow,
} from "../../../service/operations/filesAPI";
import {
  usePresignedUrlMutation,
  useRegisterFileMutation,
} from "../../../service/operations/filesAPI";
import { useConsumerGenerationTemplateMutation } from "../../../service/operations/consumerGenerationAPI";
import toast from "react-hot-toast";

export interface ConsumerGenerationUploadInterfaceProps {
  entityLabel: string;
  fileCategory: string;
  consumerId: string;
  title?: string;
  className?: string;
  showHeader?: boolean;
}

const ConsumerGenerationUploadInterface: React.FC<
  ConsumerGenerationUploadInterfaceProps
> = ({
  entityLabel,
  fileCategory,
  consumerId,
  title = "Upload Data",
  className = "",
  showHeader = true,
}) => {
  const [tab, setTab] = useState<"upload" | "description" | "files">("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [showFileModal, setShowFileModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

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
  const templateMutation = useConsumerGenerationTemplateMutation();

  // Fetch files when switching to files tab or after successful upload
  useEffect(() => {
    if (tab === "files" || localSuccess) {
      fetchFiles();
    }
  }, [tab, localSuccess, fetchFiles]);

  const handleFileClick = useCallback((file: FileRow) => {
    setSelectedFileId(file.id);
    setShowFileModal(true);
  }, []);

  // Handle template download
  const handleDownloadTemplate = useCallback(
    async (params: {
      startDate?: string;
      endDate?: string;
      inverters?: string[];
      withWeather: boolean;
      consumerId: string;
    }) => {
      try {
        await templateMutation.mutateAsync(params);
      } catch (error: any) {
        throw new Error(error.message || "Failed to download template");
      }
    },
    [templateMutation]
  );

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
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      await registerFileMutation.mutateAsync({
        fileName: file.name,
        filePath: key,
        fileType: file.type,
        fileCategory: fileCategory,
        fileSize: file.size,
        status: "Uploaded",
        metadata: {
          consumerId: consumerId,
        },
      });

      setLocalSuccess(true);
      setFiles([]);
      toast.success(`${entityLabel} file uploaded successfully!`);
    } catch (err: any) {
      setLocalError(err?.message || "Upload failed.");
      toast.error(err?.message || "Upload failed");
    }
  };

  // Consumer generation fields description
  const consumerGenerationFields = [
    {
      name: "timestamp",
      dataType: "DateTime",
      desc: "Timestamp of the data point (required)",
    },
    {
      name: "generation",
      dataType: "Number",
      desc: "Generation value in kW (required)",
    },
    {
      name: "ghi",
      dataType: "Number",
      desc: "Global Horizontal Irradiance in W/m² (optional)",
    },
    {
      name: "dhi",
      dataType: "Number",
      desc: "Diffuse Horizontal Irradiance in W/m² (optional)",
    },
    {
      name: "dni",
      dataType: "Number",
      desc: "Direct Normal Irradiance in W/m² (optional)",
    },
    {
      name: "elevation_angle",
      dataType: "Number",
      desc: "Solar elevation angle in degrees (optional)",
    },
    {
      name: "clouds",
      dataType: "Number",
      desc: "Cloud cover percentage (optional)",
    },
    {
      name: "temperature",
      dataType: "Number",
      desc: "Ambient temperature in °C (optional)",
    },
    {
      name: "wind_speed",
      dataType: "Number",
      desc: "Wind speed in m/s (optional)",
    },
    {
      name: "relative_humidity",
      dataType: "Number",
      desc: "Relative humidity percentage (optional)",
    },
    {
      name: "precipitation",
      dataType: "Number",
      desc: "Precipitation in mm (optional)",
    },
    {
      name: "season",
      dataType: "Text",
      desc: "Season (Spring, Summer, Autumn, Winter) (optional)",
    },
  ];

  return (
    <>
      <div
        className={`bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 ${className}`}
      >
        {/* Header */}
        {showHeader && (
          <div className="flex justify-between items-center p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
            <div className="flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary-500 dark:text-primary-400" />
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {title}
              </h3>
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              Consumer ID: {consumerId}
            </div>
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
        <div className="p-4 overflow-y-auto max-h-[calc(100vh-200px)]">
          {tab === "upload" && (
            <div className="space-y-4">
              <Button
                variant="outline"
                className="w-full text-sm"
                onClick={() => setShowTemplateModal(true)}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Template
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
                loading={
                  presignedUrlMutation.isPending ||
                  registerFileMutation.isPending
                }
                onClick={handleUpload}
              >
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </div>
          )}

          {tab === "description" && (
            <div>
              <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Template Information
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  The template will include generation columns for each inverter
                  of this consumer. You can optionally include weather data
                  columns and specify date ranges for timestamp generation.
                </p>
              </div>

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
                  {consumerGenerationFields.map((field) => (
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

      {/* File Details Modal - Unique ID */}
      {
        showFileModal && (
          <FileModal
          id={`file-details-modal-${consumerId}`}
          file={
            filesData?.data?.data?.find(
              (f: FileRow) => f.id === selectedFileId
            ) || null
          }
          open={showFileModal}
          onClose={() => {
            setShowFileModal(false);
            setSelectedFileId(null);
          }}
        /> 
        )
      }

      {/* Template Download Modal - Unique ID */}
      {showTemplateModal && (
        <TemplateDownloadModal
          open={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          consumerId={consumerId}
          onDownload={handleDownloadTemplate}
        />
      )}
    </>
  );
};

export default ConsumerGenerationUploadInterface;
