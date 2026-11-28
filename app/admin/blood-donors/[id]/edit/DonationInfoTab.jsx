// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function DonationInfoTab({ donorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      lastDonationDate: "",
      totalDonations: 0,
      isActive: true,
      notes: "",
    },
  });

  // Fetch current donor donation info
  useEffect(() => {
    const fetchDonationInfo = async () => {
      try {
        const res = await api.get(`/blood-donor/admin/${donorId}`);
        if (res.data?.donor?.donationInfo) {
          const data = {
            ...res.data.donor.donationInfo,
            lastDonationDate: res.data.donor.donationInfo.lastDonationDate
              ? res.data.donor.donationInfo.lastDonationDate.split("T")[0]
              : "",
          };
          reset(data);
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch donation info"),
        );
      }
    };
    fetchDonationInfo();
  }, [donorId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.put(`/blood-donor/${donorId}/donation-info`, { ...data, isActive: data.isActive === true || data.isActive === "true" });

      toast.success(_t("Blood donor donation info updated successfully")); // ✅ success toast

      reset({ ...res.data.donationInfo, lastDonationDate: res.data.donationInfo.lastDonationDate ? String(res.data.donationInfo.lastDonationDate).slice(0, 10) : "" });
    } catch (error) {
      toast.error(
        _t(error.response?.data?.message || "Failed to update donation info"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Donation Info")}</CardTitle>
        <CardDescription>
          {_t("Update blood donor donation information")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("Last Donation Date")}</Label>
              <Controller name="lastDonationDate" control={control} rules={{ required: false }} render={({ field }) => <DateSelect label={"Last donation date"} locale="en-GB" value={field.value} onChange={field.onChange} required={false} max={todayISO()} />} />
            </div>

            <div className="space-y-1">
              <Label>{_t("Active Donor")}</Label>
              <select
                {...register("isActive")}
                disabled={loading}
                className="border rounded px-2 py-1 w-full"
              >
                <option value={true}>{_t("Yes")}</option>
                <option value={false}>{_t("No")}</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label>{_t("Total Donations")}</Label>
              <Input type="number" min="0" {...register("totalDonations", { valueAsNumber: true, min: 0 })} disabled={loading} />
            </div>

            <div className="md:col-span-2 space-y-1">
              <Label>{_t("Notes")}</Label>
              <Textarea {...register("notes")} rows={4} disabled={loading} />
            </div>
          </div>

          <Button type="submit" disabled={loading}>
            {_t(loading ? "Updating..." : "Update Donation Info")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
