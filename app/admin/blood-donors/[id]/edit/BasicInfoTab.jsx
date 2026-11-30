// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState, useEffect } from "react";
import DateSelect, { todayISO } from "@/components/DateSelect";
import { useForm, Controller } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BasicInfoTab({ donorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const {
    control,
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
      bloodGroup: "",
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["firstName","First Name"],["middleName","Middle Name"],["lastName","Last Name"],["$name","Full name"]], "Blood donors");


  // Fetch donor data on mount
  useEffect(() => {
    const fetchDonor = async () => {
      try {
        const res = await api.get(`/blood-donor/admin/${donorId}`);
        if (res.data?.donor?.basicInfo) {
          reset({ ...res.data.donor.basicInfo, dob: res.data.donor.basicInfo.dob ? String(res.data.donor.basicInfo.dob).slice(0, 10) : "" });
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch donor info"),
        );
      }
    };
    fetchDonor();
  }, [donorId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.put(`/blood-donor/${donorId}/basic-info`, data);

      await contentTranslations.sync();
      toast.success(_t("Blood donor info updated successfully")); // ✅ success toast
    } catch (error) {
      toast.error(
        _t(error.response?.data?.message || "Failed to update donor info"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Basic Information")}</CardTitle>
        <CardDescription>
          {_t("Update blood donor’s basic information")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label>{_t("First Name *")}</Label>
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
              <Label>{_t("Last Name *")}</Label>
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
              <Label>{_t("Gender *")}</Label>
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
              <Label>{_t("Date of Birth *")}</Label>
              <Controller name="dob" control={control} rules={{ required: true }} render={({ field }) => <DateSelect label={"Date of birth"} locale="en-GB" value={field.value} onChange={field.onChange} required={true} max={todayISO()} />} />
              {errors.dob && (
                <p className="text-xs text-red-500">{_t(errors.dob.message)}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label>{_t("Blood Group *")}</Label>
              <Select
                value={watch("bloodGroup")}
                onValueChange={(value) => setValue("bloodGroup", value)}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={_t("Select Blood Group")} />
                </SelectTrigger>
                <SelectContent>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (bg) => (
                      <SelectItem key={bg} value={bg}>
                        {_t(bg)}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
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
