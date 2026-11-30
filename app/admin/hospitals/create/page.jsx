"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function CreateHospitalForm() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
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
      website: "",
      street: "", city: "", state: "", postalCode: "", country: "Bangladesh",
      servicesText: "", facilitiesText: "", insuranceText: "", accreditationsText: "",
      is24Hours: false, emergencyPhone: "", ambulancePhone: "", bedCount: 0,
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["name","Name"],["description","Description"],["servicesText","Services","list"],["facilitiesText","Facilities","list"],["insuranceText","Insurance","list"],["accreditationsText","Accreditations","list"],["street","Street"],["city","City"],["district","District"],["state","State"],["country","Country"],["address","Address"]], "Hospitals");


  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.post("/hospital/basic-info", {
        name: data.name,
        registrationNumber: data.registrationNumber,
        type: data.type,
        establishedYear: data.establishedYear,
        description: data.description,
        status: data.status,
        phone: data.phone,
        email: data.email,
        website: data.website,
        address: { street: data.street, city: data.city, state: data.state, postalCode: data.postalCode, country: data.country },
        services: String(data.servicesText || "").split(",").map((item) => item.trim()).filter(Boolean),
        facilities: String(data.facilitiesText || "").split(",").map((item) => item.trim()).filter(Boolean),
        insurance: String(data.insuranceText || "").split(",").map((item) => item.trim()).filter(Boolean),
        accreditations: String(data.accreditationsText || "").split(",").map((item) => item.trim()).filter(Boolean),
        is24Hours: Boolean(data.is24Hours), emergencyPhone: data.emergencyPhone, ambulancePhone: data.ambulancePhone, bedCount: Number(data.bedCount) || 0,
      });

      await contentTranslations.sync();
      toast.success(_t("Hospital created successfully"));
      router.push("/admin/hospitals");
    } catch (error) {
      toast.error(_t(error.response?.data?.message || "Failed to create hospital"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <Card>
        <CardHeader>
          <CardTitle>{_t("Create New Hospital")}</CardTitle>
          <CardDescription>{_t("Fill in the hospital details")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>{_t("Name")} <span className="text-red-600">*</span></Label>
                <Input
                  {...register("name", { required: "Name is required" })}
                  disabled={loading}
                />
                {errors.name && (
                  <p className="text-xs text-red-500">{_t(errors.name.message)}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label>{_t("Registration Number")}</Label>
                <Input {...register("registrationNumber")} disabled={loading} />
              </div>

              <div className="space-y-1">
                <Label>{_t("Type")} <span className="text-red-600">*</span></Label>
                <input type="hidden" {...register("type", { required: "Type is required" })} />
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
              <div className="md:col-span-2 space-y-1"><Label>{_t("Services")}</Label><Input {...register("servicesText")} placeholder={_t("ICU, Emergency, MRI")} /></div>
              <div className="md:col-span-2 space-y-1"><Label>{_t("Facilities")}</Label><Input {...register("facilitiesText")} placeholder={_t("Pharmacy, Parking, Cafeteria")} /></div>
              <div className="md:col-span-2 space-y-1"><Label>{_t("Insurance")}</Label><Input {...register("insuranceText")} placeholder={_t("Provider A, Provider B")} /></div>
              <div className="md:col-span-2 space-y-1"><Label>{_t("Accreditations")}</Label><Input {...register("accreditationsText")} placeholder={_t("NABH, ISO 9001")} /></div>
              <div className="space-y-1"><Label>{_t("Bed Count")}</Label><Input type="number" min="0" {...register("bedCount")} /></div>
              <label className="flex items-center gap-3 rounded-md border p-3"><input type="checkbox" {...register("is24Hours")} /><span>{_t("Open 24 hours")}</span></label>

              <div className="space-y-1">
                <Label>{_t("Status")} <span className="text-red-600">*</span></Label>
                <input type="hidden" {...register("status", { required: "Status is required" })} />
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

            <h3 className="text-lg font-semibold">{_t("Address")}</h3><div className="grid grid-cols-1 gap-4 md:grid-cols-2"><div><Label>{_t("Street")}</Label><Input {...register("street")} /></div><div><Label>{_t("City")} <span className="text-red-600">*</span></Label><Input required {...register("city", { required: "City is required" })} /></div><div><Label>{_t("State")}</Label><Input {...register("state")} /></div><div><Label>{_t("Postal Code")}</Label><Input {...register("postalCode")} /></div><div><Label>{_t("Country")}</Label><Input {...register("country")} /></div></div>

            {/* Contact */}
            <h3 className="text-lg font-semibold mt-6">{_t("Contact")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>{_t("Phone")} <span className="text-red-600">*</span></Label>
                <Input {...register("phone", { required: "Phone is required" })} required disabled={loading} />
              </div>
              <div className="space-y-1"><Label>{_t("Website")}</Label><Input type="url" {...register("website")} /></div>
              <div className="space-y-1"><Label>{_t("Emergency Phone")}</Label><Input {...register("emergencyPhone")} /></div>
              <div className="space-y-1"><Label>{_t("Ambulance Phone")}</Label><Input {...register("ambulancePhone")} /></div>
              <div className="space-y-1">
                <Label>{_t("Email")} <span className="text-red-600">*</span></Label>
                <Input type="email" {...register("email", { required: "Email is required" })} required disabled={loading} />
              </div>
            </div>

            {contentTranslations.panel}
            <Button type="submit" className="w-full" disabled={loading}>
              {_t(loading ? "Creating..." : "Create Hospital")}
            </Button>

        </form>
        </CardContent>
      </Card>
    </div>
  );
}
