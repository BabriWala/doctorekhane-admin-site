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

export default function AddressTab({ hospitalId }) {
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
      postalCode: "",
      country: "Bangladesh",
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["street","Street"],["city","City"],["district","District"],["state","State"],["country","Country"],["address","Address"]], "Hospitals");


  // Fetch current hospital address
  useEffect(() => {
    const fetchHospital = async () => {
      try {
        const res = await api.get(`/hospital/${hospitalId}`);
        if (res.data?.address) {
          reset(res.data.address);
        }
      } catch (error) {



        toast.error(
          _t(error.response?.data?.message || "Failed to fetch address")
        );
      }
    };
    fetchHospital();
  }, [hospitalId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      const res = await api.put(`/hospital/${hospitalId}/address`, data);

      await contentTranslations.sync();
      toast.success(_t("Hospital address updated successfully")); // ✅ success toast

      reset(res.data.address);
    } catch (error) {


      toast.error(
        _t(error.response?.data?.message || "Failed to update address")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Hospital Address")}</CardTitle>
        <CardDescription>{_t("Update hospital address details")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>{_t("Street")}</Label>
              <Input {...register("street")} disabled={loading} />
            </div>
            <div className="space-y-1">
              <Label>{_t("City *")}</Label>
              <Input
                {...register("city", { required: "City is required" })}
                disabled={loading}
              />
              {errors.city && (
                <p className="text-xs text-red-500">{_t(errors.city.message)}</p>
              )}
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
              <Label>{_t("Postal Code")}</Label>
              <Input {...register("postalCode")} disabled={loading} />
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
