import { ValueFormatterParams } from "@ag-grid-community/core";
import { FileRow } from "../service/operations/filesAPI";

export const dateTimeFormatter = (params: ValueFormatterParams): string => {
  if (!params.value) return "";
  try {
    return new Date(params.value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch (error) {
    return "";
  }
};

export const dateFormatter = (params: ValueFormatterParams): string => {
  if (!params.value) return "";
  try {
    return new Date(params.value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch (error) {
    return "";
  }
};

export const formateDateTime = (params: String) => {
  return new Date(String(params)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const naFormatter = (params: ValueFormatterParams): string => {
  return params.value === null ||
    params.value === undefined ||
    params.value === "N/A"
    ? ""
    : params.value;
};

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const getStatusStyles = (status: FileRow["status"]) => {
  switch (status) {
    case "Uploaded":
      return "bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-200";
    case "Parsing":
      return "bg-purple-100 text-purple-700 dark:bg-purple-800 dark:text-purple-200";
    case "Validating":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-800 dark:text-yellow-200";
    case "Processing":
      return "bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-200";
    case "Succeeded":
      return "bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200";
    case "Failed":
      return "bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
  }
};

// Calculate progress percentage for in-progress statuses
export const getProgressPercentage = (file: FileRow) => {
  if (
    ["Parsing", "Validating", "Processing"].includes(file.status) &&
    file.totalRows &&
    file.processedRows
  ) {
    return Math.min((file.processedRows / file.totalRows) * 100, 100).toFixed(
      0
    );
  }
  return 0;
};
