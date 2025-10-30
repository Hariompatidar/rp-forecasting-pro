import React from "react";
import { X } from "lucide-react";
import CommonUploadInterface, { UploadFieldDescription } from "./CommonUploadInterface";

export interface CommonUploadPanelProps {
  open: boolean;
  onClose: () => void;
  onDownloadTemplate?: () => Promise<void>;
  fieldsDescription: UploadFieldDescription[];
  onUpload: (files: File[]) => Promise<void>;
  uploading?: boolean;
  uploadError?: string | null;
  uploadSuccess?: boolean;
  title?: string;
  entityLabel?: string;
  className?: string;
}

const CommonUploadPanel: React.FC<CommonUploadPanelProps> = ({
  open,
  onClose,
  onDownloadTemplate,
  fieldsDescription,
  onUpload,
  uploading = false,
  uploadError,
  uploadSuccess,
  title = "Upload Data",
  entityLabel = "Data",
  className = "",
}) => {
  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-30 z-40" onClick={onClose} />
      <div
        className={`fixed top-0 right-0 h-full w-[90%] md:w-1/3 bg-white dark:bg-neutral-800 shadow-2xl z-50 flex flex-col border-l border-neutral-200 dark:border-neutral-700 ${className}`}
      >
        <div className="flex justify-between items-center p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
          >
            <X className="w-5 h-5 text-neutral-500 dark:text-neutral-300" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <CommonUploadInterface
            entityLabel={entityLabel}
            fileCategory={entityLabel.toLowerCase()}
            fieldsDescription={fieldsDescription}
            onDownloadTemplate={onDownloadTemplate}
            title={title}
            showHeader={false}
            className="h-full"
          />
        </div>
      </div>
    </>
  );
};

export default CommonUploadPanel;
