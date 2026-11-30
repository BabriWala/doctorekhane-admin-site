// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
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

export default function PersonalDetailsTab({ doctorId }) {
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


  // Fetch doctor data on mount
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctor/${doctorId}`);
        if (res.data?.personalDetails) {
          reset({ ...res.data.personalDetails, dob: res.data.personalDetails.dob ? String(res.data.personalDetails.dob).slice(0, 10) : "" });
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch doctor details"),
        );
      }
    };
    fetchDoctor();
  }, [doctorId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.put(`/doctor/${doctorId}/personal-details`, data);

      await contentTranslations.sync();
      toast.success(_t("Personal details updated"));
    } catch (error) {
      toast.error(_t(error.response?.data?.message || "Failed to update details"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Personal Details")}</CardTitle>
        <CardDescription>{_t("Update doctor’s personal information")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("First Name")}</Label>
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
              <Label>{_t("Last Name")}</Label>
              <Input
                {...register("lastName", { required: "Last Name is required" })}
                disabled={loading}
              />
              {errors.lastName && (
                <p className="text-xs text-red-500">
                  {_t(errors.lastName.message)}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label>{_t("Gender")}</Label>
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
                <p className="text-xs text-red-500">{_t(errors.gender.message)}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label>{_t("Date of Birth")} </Label>
              <Input type="date" {...register("dob")} disabled={loading} />
            </div>

            <div className="space-y-1">
              <Label>{_t("Phone")}</Label>
              <Input {...register("phone")} disabled={loading} />
            </div>

            <div className="space-y-1">
              <Label>{_t("Email")}</Label>
              <Input type="email" {...register("email")} disabled={loading} />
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
            <Button type="submit" disabled={loading}>
            {_t(loading ? "Updating..." : "Update Details")}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
