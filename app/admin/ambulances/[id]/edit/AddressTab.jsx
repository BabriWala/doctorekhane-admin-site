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

export default function AddressTab({ ambulanceId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const { watch,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      address: "",
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["street","Street"],["city","City"],["district","District"],["state","State"],["country","Country"],["address","Address"]], "Ambulances");


  // Fetch current ambulance address
  useEffect(() => {
    const fetchAmbulance = async () => {
      try {
        const res = await api.get(`/ambulance/${ambulanceId}`);
        if (res.data?.ambulance?.address) {
          reset(res.data.ambulance.address);
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch ambulance address"),
        );
      }
    };
    fetchAmbulance();
  }, [ambulanceId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      const res = await api.put(`/ambulance/${ambulanceId}/address`, data);

      await contentTranslations.sync();
      toast.success(_t("Ambulance address updated successfully")); // ✅ success toast

      reset(res.data.data.address);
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
        <CardDescription>{_t("Update ambulance address details")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* <div className="space-y-1">
              <Label>City</Label>
              <Input
                {...register("city", { required: "City is required" })}
                disabled={loading}
              />
              {errors.city && (
                <p className="text-xs text-red-500">{errors.city.message}</p>
              )}
            </div> */}
            {/* <div className="space-y-1">
              <Label>Area</Label>
              <Input {...register("area")} disabled={loading} />
            </div> */}
            <div className="space-y-1">
              <Label>{_t("Address")}</Label>
              <Input {...register("address")} disabled={loading} />
            </div>
            {/* <div className="space-y-1">
              <Label>Latitude</Label>
              <Input {...register("latitude")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>Longitude</Label>
              <Input {...register("longitude")} disabled={loading} />
            </div> */}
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
