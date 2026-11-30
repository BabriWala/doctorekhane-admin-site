// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";
import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { formatTime, parseTime, parseWeekday } from "@/lib/time";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import api from "@/lib/api";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BasicInfoTab({ hospitalId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      registrationNumber: "",
      type: "",
      establishedYear: "",
      description: "",
      status: "Active",
      phone: "",
      email: "",
      servicesText: "",
      facilitiesText: "",
      insuranceText: "",
      accreditationsText: "",
      visitingHoursText: "",
      is24Hours: false,
      emergencyPhone: "",
      ambulancePhone: "",
      bedCount: 0,
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["name","Name"],["description","Description"],["servicesText","Services","list"],["facilitiesText","Facilities","list"],["insuranceText","Insurance","list"],["accreditationsText","Accreditations","list"]], "Hospitals");


  // Fetch hospital data on mount
  useEffect(() => {
    const fetchHospital = async () => {
      try {
        const res = await api.get(`/hospital/${hospitalId}`);
        if (res.data?.basicInfo) {
          reset({
            ...res.data.basicInfo,
            phone: res.data.contact?.phone || "",
            email: res.data.contact?.email || "",
            servicesText: (res.data.basicInfo.services || []).join(", "),
            facilitiesText: (res.data.basicInfo.facilities || []).join(", "),
            insuranceText: (res.data.basicInfo.insurance || []).join(", "),
            accreditationsText: (res.data.basicInfo.accreditations || []).join(", "),
            visitingHoursText: (res.data.basicInfo.visitingHours || []).map((slot) => `${slot.day}|${formatTime(slot.open)}|${formatTime(slot.close)}`).join("\n"),
          });
        }
      } catch (error) {


        toast.error(
          _t(error.response?.data?.message || "Failed to fetch hospital details")
        );
      }
    };
    fetchHospital();
  }, [hospitalId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      // Only update basic info + contact, exclude logo/images
      const updatePayload = {
        name: data.name,
        registrationNumber: data.registrationNumber,
        type: data.type,
        establishedYear: data.establishedYear,
        description: data.description,
        status: data.status,
        phone: data.phone,
        email: data.email,
        services: String(data.servicesText || "").split(",").map((item) => item.trim()).filter(Boolean),
        facilities: String(data.facilitiesText || "").split(",").map((item) => item.trim()).filter(Boolean),
        insurance: String(data.insuranceText || "").split(",").map((item) => item.trim()).filter(Boolean),
        accreditations: String(data.accreditationsText || "").split(",").map((item) => item.trim()).filter(Boolean),
        visitingHours: String(data.visitingHoursText || "").split("\n").map((line) => { const [day, open, close] = line.split("|").map((item) => item.trim()); return { day: parseWeekday(day), open: open ? parseTime(open) : "", close: close ? parseTime(close) : "" }; }).filter((slot) => slot.day && slot.open && slot.close),
        is24Hours: Boolean(data.is24Hours),
        emergencyPhone: data.emergencyPhone,
        ambulancePhone: data.ambulancePhone,
        bedCount: Number(data.bedCount) || 0,
      };

      await api.put(`/hospital/${hospitalId}/basic-info`, updatePayload);


      await contentTranslations.sync();
      toast.success(_t("Hospital basic info updated successfully")); // ✅ success toast

    } catch (error) {


      toast.error(
        _t(error.response?.data?.message || error.message || "Failed to update hospital info")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Basic Information")}</CardTitle>
        <CardDescription>{_t("Update hospital’s basic information")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("Name *")}</Label>
              <Input
                {...register("name", { required: "Name is required" })}
                disabled={loading}
              />
              {errors.name && (
                <p className="text-xs text-red-500">{_t(errors.name.message)}</p>
              )}
            </div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Services")}</Label><Input {...register("servicesText")} placeholder={_t("ICU, Emergency, MRI, Dialysis")} disabled={loading} /></div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Facilities")}</Label><Input {...register("facilitiesText")} placeholder={_t("Pharmacy, Parking, Cafeteria")} disabled={loading} /></div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Accepted Insurance")}</Label><Input {...register("insuranceText")} placeholder={_t("Provider A, Provider B")} disabled={loading} /></div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Accreditations")}</Label><Input {...register("accreditationsText")} placeholder={_t("NABH, ISO 9001")} disabled={loading} /></div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Visiting Hours")}</Label><Textarea {...register("visitingHoursText")} rows={5} placeholder={_t("Sunday|09:00 AM|08:00 PM\nMonday|09:00 AM|08:00 PM")} disabled={loading} /><p className="text-xs text-muted-foreground">{_t("One line per day: Day|Opening time AM/PM|Closing time AM/PM")}</p></div>
            <div className="space-y-1"><Label>{_t("Bed Count")}</Label><Input type="number" min="0" {...register("bedCount")} disabled={loading} /></div>
            <label className="flex items-center gap-3 rounded-md border p-3"><input type="checkbox" {...register("is24Hours")} disabled={loading} /><span className="font-medium">{_t("Open 24 hours")}</span></label>

            <div className="space-y-1">
              <Label>{_t("Registration Number")}</Label>
              <Input {...register("registrationNumber")} disabled={loading} />
            </div>

            <div className="space-y-1">
              <Label>{_t("Type *")}</Label>
              <Select
                value={watch("type")}
                onValueChange={(value) => setValue("type", value)}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={_t("Select Type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Public">{_t("Public")}</SelectItem>
                  <SelectItem value="Private">{_t("Private")}</SelectItem>
                  <SelectItem value="Specialized">{_t("Specialized")}</SelectItem>
                  <SelectItem value="Clinic">{_t("Clinic")}</SelectItem>
                  <SelectItem value="Diagnostic Center">{_t("Diagnostic Center")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-xs text-red-500">{_t(errors.type.message)}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label>{_t("Established Year")}</Label>
              <Input
                type="number"
                {...register("establishedYear")}
                disabled={loading}
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <Label>{_t("Description")}</Label>
              <Textarea
                {...register("description")}
                rows={4}
                disabled={loading}
              />
            </div>

            <div className="space-y-1">
              <Label>{_t("Status *")}</Label>
              <Select
                value={watch("status")}
                onValueChange={(value) => setValue("status", value)}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={_t("Select Status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">{_t("Active")}</SelectItem>
                  <SelectItem value="Inactive">{_t("Inactive")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <h3 className="text-lg font-semibold mt-6">{_t("Contact")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("Phone")}</Label>
              <Input {...register("phone")} disabled={loading} />
            </div>

            <div className="space-y-1">
              <Label>{_t("Email")}</Label>
              <Input type="email" {...register("email")} disabled={loading} />
            </div>
            <div className="space-y-1"><Label>{_t("Emergency Phone")}</Label><Input {...register("emergencyPhone")} disabled={loading} /></div>
            <div className="space-y-1"><Label>{_t("Ambulance Phone")}</Label><Input {...register("ambulancePhone")} disabled={loading} /></div>
          </div>

          {contentTranslations.panel}
            <Button type="submit" disabled={loading}>
            {_t(loading ? "Updating..." : "Update Info")}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
