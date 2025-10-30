import React, { JSX, useRef, useState } from "react";
import {
  Camera,
  Edit3,
  Save,
  X,
  Shield,
  Calendar,
  Clock,
  Smartphone,
  Monitor,
  Tablet,
  LogOut,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAppSelector } from "../slices/hooks";

// TypeScript interfaces
interface Device {
  deviceId: string;
  deviceName: string;
  browser: string;
  os: string;
  location: string;
  ip: string;
  loginDateTime: string;
  expirationDateTime: string;
  isCurrent: boolean;
}

interface User {
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: string;
  profilePicture?: string | null;
  isEnabled: boolean;
  isEmailVerified: boolean;
  emailVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  loggedInDevices?: Device[];
}

const Profile = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editData, setEditData] = useState<User>(user as User);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    (user as User)?.profilePicture || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState<boolean>(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            No user data available.
          </p>
        </div>
      </div>
    );
  }

  // Helper function to get device icon
  const getDeviceIcon = (deviceName: string, os: string): JSX.Element => {
    if (
      deviceName?.toLowerCase().includes("iphone") ||
      os?.toLowerCase().includes("ios")
    ) {
      return <Smartphone className="w-5 h-5" />;
    } else if (
      deviceName?.toLowerCase().includes("macbook") ||
      deviceName?.toLowerCase().includes("laptop")
    ) {
      return <Monitor className="w-5 h-5" />;
    } else if (
      deviceName?.toLowerCase().includes("ipad") ||
      deviceName?.toLowerCase().includes("tablet")
    ) {
      return <Tablet className="w-5 h-5" />;
    }
    return <Monitor className="w-5 h-5" />;
  };

  // Helper function to format dates
  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleEdit = (): void => {
    setIsEditing(true);
    setEditData({ ...user });
    setAvatarPreview(user.profilePicture || null);
  };

  const handleCancel = (): void => {
    setIsEditing(false);
    setEditData(user);
    setAvatarPreview(user.profilePicture || null);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    if (editData) {
      setEditData({ ...editData, [e.target.name]: e.target.value });
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file && editData) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setEditData({ ...editData, profilePicture: file as any });
    }
  };

  const handleSave = async (): Promise<void> => {
    setSaving(true);
    // Mock API call - replace with actual API call
    setTimeout(() => {
      setSaving(false);
      setIsEditing(false);
      // In a real app, update the Redux store with the new user data
      // dispatch(updateUser(editData));
    }, 1200);
  };

  const handleSignOut = (deviceId: string): void => {
    console.log("Signing out device:", deviceId);
    // Handle device sign out logic here
    // dispatch(signOutDevice(deviceId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-800 py-6">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-xl font-bold text-neutral-900 dark:text-white mb-1">
            Profile
          </h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Manage your account information and security settings
          </p>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 overflow-hidden mb-6">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-4 px-6 py-6 border-b border-neutral-200 dark:border-neutral-700">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-white dark:bg-neutral-900 p-1 shadow">
                <img
                  src={
                    avatarPreview ||
                    `https://api.dicebear.com/9.x/initials/svg?seed=${user.displayName}&backgroundColor=6366f1`
                  }
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
                {isEditing && (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                    <div
                      className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer rounded-full"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="w-8 h-8" />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* User Info */}
            <div className="text-center md:text-left">
              <h2 className="text-lg font-bold mb-1 text-neutral-900 dark:text-white">
                {user.displayName}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                {user.email}
              </p>
              <div className="inline-flex items-center gap-1 bg-neutral-100 dark:bg-neutral-700 rounded-full px-3 py-1">
                <Shield className="w-3 h-3 text-primary-400" />
                <span className="font-medium text-xs text-neutral-700 dark:text-neutral-200">
                  {user.role}
                </span>
              </div>
            </div>

            {/* Edit Button */}
            {!isEditing && (
              <div className="md:ml-auto mt-4 md:mt-0">
                <button
                  onClick={handleEdit}
                  className="bg-primary-500 hover:bg-primary-600 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2 text-xs shadow"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>
            )}
          </div>

          {/* Profile Content */}
          <div className="p-6">
            {isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                      First Name
                    </label>
                    <input
                      name="firstName"
                      value={editData?.firstName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded-xl focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-700 focus:border-transparent bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                      Last Name
                    </label>
                    <input
                      name="lastName"
                      value={editData?.lastName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded-xl focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-700 focus:border-transparent bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                      Phone Number
                    </label>
                    <input
                      name="phoneNumber"
                      value={editData?.phoneNumber || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded-xl focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-700 focus:border-transparent bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={editData?.address || ""}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded-xl focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-700 focus:border-transparent bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-xs"
                  >
                    {saving ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex-1 bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-700 dark:hover:bg-neutral-600 text-neutral-700 dark:text-neutral-200 font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-xs"
                  >
                    <X className="w-5 h-5" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-700 pb-2">
                    Personal Information
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        First Name
                      </label>
                      <p className="text-base font-semibold text-neutral-900 dark:text-white">
                        {user.firstName || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Last Name
                      </label>
                      <p className="text-base font-semibold text-neutral-900 dark:text-white">
                        {user.lastName || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Phone Number
                      </label>
                      <p className="text-base font-semibold text-neutral-900 dark:text-white">
                        {user.phoneNumber || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Address
                      </label>
                      <p className="text-base font-semibold text-neutral-900 dark:text-white">
                        {user.address || "-"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Account Status */}
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-neutral-700 pb-2">
                    Account Status
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Status
                      </label>
                      <div className="flex items-center gap-2 mt-1">
                        {user.isEnabled ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600" />
                        )}
                        <span
                          className={`font-semibold ${
                            user.isEnabled ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {user.isEnabled ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Email Verified
                      </label>
                      <div className="flex items-center gap-2 mt-1">
                        {user.isEmailVerified ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600" />
                        )}
                        <span
                          className={`font-semibold ${
                            user.isEmailVerified
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {user.isEmailVerified ? "Verified" : "Not Verified"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Member Since
                      </label>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-neutral-900 dark:text-white">
                          {formatDate(user.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Last Updated
                      </label>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-neutral-900 dark:text-white">
                          {formatDate(user.updatedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl shadow border border-neutral-200 dark:border-neutral-700 overflow-hidden">
          <div className="bg-neutral-50 dark:bg-neutral-700 px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Active Sessions
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
              Manage your logged-in devices and sessions
            </p>
          </div>

          <div className="p-2 sm:p-3">
            {user.loggedInDevices && user.loggedInDevices.length > 0 ? (
              <div className="grid gap-3 sm:gap-4">
                {user.loggedInDevices.map((device: Device) => (
                  <div
                    key={device.deviceId}
                    className={`border rounded-2xl p-4 sm:p-5 bg-white dark:bg-neutral-900 shadow-sm transition-all duration-200 focus-within:ring-2 focus-within:ring-primary-500 dark:focus-within:ring-primary-400 ${
                      device.isCurrent
                        ? "border-primary-200 bg-primary-50 dark:border-primary-800 dark:bg-primary-900/20"
                        : "border-neutral-200 dark:border-neutral-700"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div
                          className={`p-2.5 sm:p-3 rounded-lg flex-shrink-0 ${
                            device.isCurrent
                              ? "bg-primary-100 text-primary-600 dark:bg-primary-800 dark:text-primary-300"
                              : "bg-neutral-100 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300"
                          }`}
                        >
                          {getDeviceIcon(device.deviceName, device.os)}
                        </div>
                        <div className="space-y-2 sm:space-y-3 min-w-0">
                          <div className="flex items-center gap-3">
                            <h4
                              className="font-bold text-base sm:text-lg text-neutral-900 dark:text-white truncate"
                              title={device.deviceName}
                            >
                              {device.deviceName}
                            </h4>
                            {device.isCurrent && (
                              <span className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs sm:text-sm font-medium uppercase px-3 py-1 sm:px-4 sm:py-1.5 rounded-full">
                                Current Device
                              </span>
                            )}
                          </div>
                          <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 space-y-1.5">
                            <p>
                              <span className="font-medium">Browser:</span>{" "}
                              {device.browser} on {device.os}
                            </p>
                            <p>
                              <span className="font-medium">IP Address:</span>{" "}
                              {device.ip}
                            </p>
                            <p>
                              <span className="font-medium">Last Active:</span>{" "}
                              {formatDate(device.loginDateTime)}
                            </p>
                            <p>
                              <span className="font-medium">Expires:</span>{" "}
                              {formatDate(device.expirationDateTime)}
                            </p>
                          </div>
                        </div>
                      </div>
                      {!device.isCurrent && (
                        <button
                          onClick={() => handleSignOut(device.deviceId)}
                          className="bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 text-red-700 dark:text-red-200 font-medium px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg transition-all duration-200 flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center sm:justify-start"
                        >
                          <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                          Sign Out
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-10">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Monitor className="w-6 h-6 sm:w-7 sm:h-7 text-neutral-400" />
                </div>
                <p className="text-neutral-500 dark:text-neutral-400 text-sm sm:text-base">
                  No active sessions found
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
