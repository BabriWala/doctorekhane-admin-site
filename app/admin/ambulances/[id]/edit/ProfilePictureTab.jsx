// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ProfilePictureTab({ ambulanceId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);

  // Fetch current profile picture on mount
  useEffect(() => {
    const fetchAmbulance = async () => {
      try {
        const res = await api.get(`/ambulance/${ambulanceId}`);
        if (res.data?.ambulance?.basicInfo?.profilePicture) {
          setProfilePicture(res.data.ambulance.basicInfo.profilePicture);
        }
      } catch (error) {

        toast.error(
          _t(error.response?.data?.message || "Failed to fetch ambulance profile picture")
        );
      }
    };
    fetchAmbulance();
  }, [ambulanceId, toast]);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  // Handle file upload
  const handleUpload = async (e) => {
    e.preventDefault();
    const fileInput = e.target.elements.profilePicture;
    if (!fileInput.files[0]) {
      toast.error(
        _t("Please select a file first")
      );
      return;
    }

    const formData = new FormData();
    formData.append("profilePicture", fileInput.files[0]);

    try {
      setLoading(true);
      const res = await api.put(
        `/ambulance/${ambulanceId}/profile-picture`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setProfilePicture(res.data.profilePicture);
      setPreview(null);

      toast.success(_t("Profile picture updated successfully")); // ✅ success toast
    } catch (error) {
      toast.error(
        _t(error.response?.data?.message || "Failed to update profile picture")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Profile Picture")}</CardTitle>
        <CardDescription>
          {_t("Upload or update ambulance profile picture")}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Current Profile Picture */}
        {profilePicture && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">{_t("Current Picture:")}</p>
            <img
              src={
                profilePicture.startsWith("http")
                  ? profilePicture
                  : `${process.env.NEXT_PUBLIC_API_URL}${profilePicture}`
              }
              alt={_t("Profile")}
              className="w-32 h-32 rounded object-cover border"
            />
          </div>
        )}

        {/* Preview */}
        {preview && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">{_t("Preview:")}</p>
            <img
              src={preview}
              alt={_t("Preview")}
              className="w-32 h-32 rounded object-cover border"
            />
          </div>
        )}

        {/* Upload Form */}
        <form onSubmit={handleUpload} className="space-y-4">
          <input
            type="file"
            name="profilePicture"
            accept="image/*"
            onChange={handleFileChange}
          />
          <Button type="submit" disabled={loading}>
            {_t(loading ? "Uploading..." : "Upload")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
