import React, { useState } from 'react';
import { FileText, CheckCircle, AlertCircle, Clock, Play, Pause, Trash2 } from 'lucide-react';
import { FileRow, useDeleteFileMutation, useUpdateFileStatusMutation } from '../../service/operations/filesAPI';
import { formateDateTime, formatFileSize, getProgressPercentage, getStatusStyles } from '../../utils/gridFormatters';
import toast from 'react-hot-toast';
import ConfirmationDialog from './ConfirmationDialog';

export interface FileCardProps {
  file: FileRow;
  onClick: (file: FileRow) => void;
  onDelete?: (fileId: string) => void;
  onStatusUpdate?: (fileId: string, newStatus: string) => void;
  onRefresh?: () => void;
  className?: string;
}

const FileCard: React.FC<FileCardProps> = ({ file, onClick, onDelete, onStatusUpdate, onRefresh, className = "" }) => {
  const deleteFileMutation = useDeleteFileMutation();
  const updateFileStatusMutation = useUpdateFileStatusMutation();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string>('');

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the card click
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteFileMutation.mutateAsync(file.id);
      toast.success('File deleted successfully!');
      onDelete?.(file.id);
      onRefresh?.(); // Refresh the files list
      setShowDeleteConfirm(false);
    } catch (error) {
      // Error is already handled by the mutation's onError
    }
  };

  const handleStatusUpdate = (newStatus: string) => {
    setPendingStatus(newStatus);
    setShowStatusConfirm(true);
  };

  const confirmStatusUpdate = async () => {
    try {
      await updateFileStatusMutation.mutateAsync({ id: file.id, status: pendingStatus });
      toast.success(`File status updated to "${pendingStatus}" successfully!`);
      onStatusUpdate?.(file.id, pendingStatus);
      onRefresh?.(); // Refresh the files list
      setShowStatusConfirm(false);
      setPendingStatus('');
    } catch (error) {
      // Error is already handled by the mutation's onError
    }
  };
  return (
    <>
      <div
        className={`p-2 md:p-4 bg-neutral-50 dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 focus-within:ring-2 focus-within:ring-primary-500 dark:focus-within:ring-primary-400 transition-all duration-200 cursor-pointer ${className}`}
        onClick={() => onClick(file)}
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
            <div className="flex items-center gap-2">
              <span
                className={`text-xs sm:text-sm font-medium px-3 py-1 sm:px-4 sm:py-1.5 rounded-full ${getStatusStyles(
                  file.status
                )}`}
              >
                {file.status}
              </span>
              <div className="flex items-center gap-1">
                {/* Status Update Button - Only for Uploaded, Pause, Parsing, and Validating statuses */}
                {["Uploaded", "Pause", "Parsing", "Validating"].includes(file.status) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Show Pause option for Uploaded, Parsing, and Validating
                      if (["Uploaded", "Parsing", "Validating"].includes(file.status)) {
                        handleStatusUpdate("Pause");
                      }
                      // Show Uploaded option for Pause
                      else if (file.status === "Pause") {
                        handleStatusUpdate("Uploaded");
                      }
                    }}
                    disabled={updateFileStatusMutation.isPending}
                    className="p-1.5 text-neutral-400 hover:text-blue-500 dark:text-neutral-500 dark:hover:text-blue-400 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={["Uploaded", "Parsing", "Validating"].includes(file.status) ? "Pause file processing" : "Resume file processing"}
                  >
                    {["Uploaded", "Parsing", "Validating"].includes(file.status) ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                )}

                {/* Delete Button */}
                {(file.status === "Uploaded" || file.status === "Pause" || file.status === "Failed") && (
                  <button
                    onClick={handleDelete}
                    disabled={deleteFileMutation.isPending}
                    className="p-1.5 text-neutral-400 hover:text-red-500 dark:text-neutral-500 dark:hover:text-red-400 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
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

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete File"
        message={`Are you sure you want to delete "${file.fileName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={deleteFileMutation.isPending}
      />

      {/* Status Update Confirmation Dialog */}
      <ConfirmationDialog
        open={showStatusConfirm}
        onClose={() => {
          setShowStatusConfirm(false);
          setPendingStatus('');
        }}
        onConfirm={confirmStatusUpdate}
        title="Update File Status"
        message={`Are you sure you want to update the status to "${pendingStatus}"?`}
        confirmText="Update"
        cancelText="Cancel"
        type="warning"
        isLoading={updateFileStatusMutation.isPending}
      />
    </>
  );
};

export default FileCard; 