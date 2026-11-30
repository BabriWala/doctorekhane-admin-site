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

export default function AddressTab({ doctorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const { watch,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      street: "",
      city: "",
      state: "",
      country: "",
      zip: "",
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["street","Street"],["city","City"],["district","District"],["state","State"],["country","Country"],["address","Address"]], "Doctors");


  // Fetch doctor's current address
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctor/${doctorId}`);
        if (res.data?.personalDetails?.address) {
          reset(res.data.personalDetails.address);
        }
      } catch (error) {
        toast.error(_t(error.response?.data?.message || "Failed to fetch address"));
      }
    };
    fetchDoctor();
  }, [doctorId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      await api.put(`/doctor/${doctorId}/address`, data);
      await contentTranslations.sync();
      toast.success(_t("Address updated successfully"));
    } catch (error) {
      toast.error(_t(error.response?.data?.message || "Failed to update address"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Address")}</CardTitle>
        <CardDescription>{_t("Update doctor’s address details")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("Street")}</Label>
              <Input {...register("street")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>{_t("City")}</Label>
              <Input {...register("city")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>{_t("State")}</Label>
              <Input {...register("state")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>{_t("Country")}</Label>
              <Input {...register("country")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>{_t("ZIP")}</Label>
              <Input {...register("zip")} disabled={loading} />
            </div>
          </div>

          {contentTranslations.panel}
            <Button type="submit" disabled={loading}>
            {_t(loading ? "Updating..." : "Update Address")}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
