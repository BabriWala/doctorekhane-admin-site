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

export default function AddressTab({ donorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const { watch,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      address: "", street: "", city: "", district: "", postalCode: "", country: "Bangladesh",
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["street","Street"],["city","City"],["district","District"],["state","State"],["country","Country"],["address","Address"]], "Blood donors");


  // Fetch current donor address
  useEffect(() => {
    const fetchDonor = async () => {
      try {
        const res = await api.get(`/blood-donor/admin/${donorId}`);
        if (res.data?.donor?.address) {
          reset({ ...res.data.donor.address, district: res.data.donor.address.district || res.data.donor.address.state || "" });
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch donor address"),
        );
      }
    };
    fetchDonor();
  }, [donorId, reset, toast]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      const res = await api.put(`/blood-donor/${donorId}/address`, data);

      await contentTranslations.sync();
      toast.success(_t("Blood donor address updated successfully")); // ✅ success toast

      reset(res.data.address);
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
        <CardDescription>{_t("Update blood donor address details")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[["district", "District", true], ["city", "Upazila / City", true], ["street", "Area / Village", false], ["address", "Street / House details", false], ["postalCode", "Postal code", false], ["country", "Country", false]].map(([key, label, required]) => <div key={key} className="space-y-1"><Label htmlFor={key}>{_t(label)}{_t(required ? " *" : "")}</Label><Input id={key} {...register(key, { required })} required={required} disabled={loading} /></div>)}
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
