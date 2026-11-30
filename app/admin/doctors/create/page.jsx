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

export default function CreateDoctorPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      gender: "",
      dob: "",
      phone: "",
      email: "",
      about: "",
      totalExperience: 0,
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["firstName","First Name"],["middleName","Middle Name"],["lastName","Last Name"],["$name","Full name"],["about","About"]], "Doctors");


  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.post("/doctor", {
        personalDetails: data,
      });
      await contentTranslations.sync();
      toast.success(_t("Doctor created successfully"));
      router.push("/admin/doctors");
    } catch (error) {
      toast.error(_t(error.response?.data?.message || "Failed to create doctor"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <Card>
        <CardHeader>
          <CardTitle>{_t("Create New Doctor")}</CardTitle>
          <CardDescription>
            {_t("Fill in the personal details to add a new doctor")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>{_t("First Name")} <span className="text-red-600">*</span></Label>
                <Input
                  {...register("firstName", {
                    required: "First Name is required",
                  })}
                  disabled={loading}
                />
                {errors.firstName && (
                  <p className="text-xs text-red-500">
                    {_t(errors.firstName.message)}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label>{_t("Middle Name")}</Label>
                <Input {...register("middleName")} disabled={loading} />
              </div>

              <div className="space-y-1">
                <Label>{_t("Last Name")} <span className="text-red-600">*</span></Label>
                <Input
                  {...register("lastName", {
                    required: "Last Name is required",
                  })}
                  disabled={loading}
                />
                {errors.lastName && (
                  <p className="text-xs text-red-500">
                    {_t(errors.lastName.message)}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label>{_t("Gender")} <span className="text-red-600">*</span></Label>
                <input type="hidden" {...register("gender", { required: "Gender is required" })} />
                <Select
                  value={watch("gender")}
                  onValueChange={(value) => setValue("gender", value)}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={_t("Select Gender")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">{_t("Male")}</SelectItem>
                    <SelectItem value="Female">{_t("Female")}</SelectItem>
                    <SelectItem value="Other">{_t("Other")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="text-xs text-red-500">
                    {_t(errors.gender.message)}
                  </p>
                )}
              </div>

              {/* <div className="space-y-1">
                <Label>Date of Birth *</Label>
                <Input type="date" required {...register("dob", { required: "Date of birth is required" })} disabled={loading} />
                {errors.dob && (
                  <p className="text-xs text-red-500">{errors.dob.message}</p>
                )}
              </div> */}

              <div className="space-y-1">
                <Label>{_t("Phone")} <span className="text-red-600">*</span></Label>
                <Input required {...register("phone", { required: "Phone is required" })} disabled={loading} />
                {errors.phone && (
                  <p className="text-xs text-red-500">{_t(errors.phone.message)}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label>{_t("Email")} <span className="text-red-600">*</span></Label>
                <Input type="email" required {...register("email", { required: "Email is required" })} disabled={loading} />
                {errors.email && (
                  <p className="text-xs text-red-500">{_t(errors.email.message)}</p>
                )}
              </div>

              <div className="md:col-span-2 space-y-1">
                <Label>{_t("About")}</Label>
                <Textarea {...register("about")} rows={4} disabled={loading} />
              </div>

              <div className="space-y-1">
                <Label>{_t("Total Experience (years)")}</Label>
                <Input
                  type="number"
                  {...register("totalExperience")}
                  disabled={loading}
                />
              </div>
            </div>

            {contentTranslations.panel}
            <Button type="submit" className="w-full" disabled={loading}>
              {_t(loading ? "Creating..." : "Create Doctor")}
            </Button>

        </form>
        </CardContent>
      </Card>
    </div>
  );
}
