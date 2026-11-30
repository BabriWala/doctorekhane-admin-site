// @ts-nocheck
"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function CreateBloodDonorForm() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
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


  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.post("/blood-donor/basic-info", data);

      await contentTranslations.sync();
      toast.success(_t("Blood donor created successfully")); // ✅ success toast

      router.push("/admin/blood-donors");
    } catch (error) {
      toast.error(
        _t(error.response?.data?.message || "Failed to create blood donor")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <Card>
        <CardHeader>
          <CardTitle>{_t("Create Blood Donor")}</CardTitle>
          <CardDescription>{_t("Fill in the donor's basic info")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

              <div className="space-y-1">
                <Label>{_t("Date of Birth")} <span className="text-red-600">*</span></Label>
                <Controller name="dob" control={control} rules={{ required: true }} render={({ field }) => <DateSelect label={"Date of birth"} locale="en-GB" value={field.value} onChange={field.onChange} required={true} max={todayISO()} />} />
              </div>

              <div className="space-y-1">
                <Label>{_t("Blood Group")} <span className="text-red-600">*</span></Label>
                <input type="hidden" {...register("bloodGroup", { required: "Blood group is required" })} />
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
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {contentTranslations.panel}
            <Button type="submit" className="w-full" disabled={loading}>
              {_t(loading ? "Creating..." : "Create Blood Donor")}
            </Button>

        </form>
        </CardContent>
      </Card>
    </div>
  );
}
