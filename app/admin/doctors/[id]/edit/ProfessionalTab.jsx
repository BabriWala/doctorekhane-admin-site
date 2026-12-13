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
import { Textarea } from "@/components/ui/textarea";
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

export default function ProfessionalTab({ doctorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      allDegrees: "",
      position: "",
      department: "",
      field: "",
      consultationFee: "",
      consultationFeeNew: "",
      status: "Active",
      order: 1,
      licenseNumber: "",
      nidNumber: "",
      languagesText: "",
      servicesText: "",
      conditionsText: "",
      telemedicine: false,
      featured: false,
      verified: false,
      totalPatients: 0,
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["allDegrees","Degrees"],["position","Position"],["department","Department"],["field","Field"],["languagesText","Languages","list"],["servicesText","Services","list"],["conditionsText","Conditions treated","lines"]], "Doctors");


  const statusValue = watch("status");

  // Fetch doctor's professional info
  useEffect(() => {
    const fetchProfessional = async () => {
      try {
        const res = await api.get(`/doctor/${doctorId}`);

        if (res.data?.professional) {
          reset({
            ...res.data.professional,
            verified: res.data.professional.verified === true,
            allDegrees: res.data.professional?.allDegrees || "",
            status: res.data.professional?.status || "Active",
            languagesText: (res.data.languages || []).join(", "),
            servicesText: (res.data.services || []).join(", "),
            conditionsText: (res.data.conditionsTreated || []).join("\n"),
            telemedicine: Boolean(res.data.telemedicine),
            featured: Boolean(res.data.featured),
            totalPatients: res.data.totalPatients || 0,
          });
        }
      } catch (error) {
        toast.error(
          _t(error.response?.data?.message || "Failed to fetch professional info"),
        );
      }
    };

    fetchProfessional();
  }, [doctorId, reset]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      const splitList = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
      await api.put(`/doctor/${doctorId}/professional`, {
        ...data,
        languages: splitList(data.languagesText),
        services: splitList(data.servicesText),
        conditionsTreated: (data.conditionsText || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean),
      });
      await contentTranslations.sync();
      toast.success(_t("Professional info updated"));
    } catch (error) {
      toast.error(
        _t(error.response?.data?.message || "Failed to update professional info"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Professional Info")}</CardTitle>
        <CardDescription>{_t("Update doctor’s professional details")}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1 md:col-span-2">
              <Label htmlFor="allDegrees">{_t("All degrees")}</Label>
              <Textarea id="allDegrees" {...register("allDegrees")} disabled={loading} placeholder={_t("MBBS, BCS (Health), MCPS (Surgery), FCPS (Surgery)")} rows={3} />
              <p className="text-xs text-muted-foreground">{_t("Enter degree names only, separated by commas. Shown below the doctor’s name.")}</p>
            </div>
            <label className="flex items-center gap-3 rounded-md border p-3 md:col-span-2"><input type="checkbox" {...register("verified")} disabled={loading} /><span>{_t("Verified by admin")}</span></label>
            {/* Position */}
            <div className="space-y-1">
              <Label>{_t("Position")} <span className="text-red-600">*</span></Label>
              <Input
                {...register("position", { required: true })}
                disabled={loading}
              />
              {errors.position && (
                <p className="text-red-500 text-sm">{_t("Required")}</p>
              )}
            </div>

            {/* Department */}
            <div className="space-y-1">
              <Label>{_t("Department")}</Label>
              <Input {...register("department")} disabled={loading} />
            </div>

            {/* Field */}
            <div className="space-y-1">
              <Label>{_t("Field")}</Label>
              <Input {...register("field")} disabled={loading} />
            </div>

            {/* Consultation Fee New */}
            <div className="space-y-1">
              <Label>{_t("Consultation Fee 1st Visit")}</Label>
              <Input
                type="number"
                {...register("consultationFeeNew")}
                disabled={loading}
              />
            </div>

            {/* Consultation Fee Old */}
            <div className="space-y-1">
              <Label>{_t("Consultation Fee 2nd Visit")}</Label>
              <Input
                type="number"
                {...register("consultationFee")}
                disabled={loading}
              />
            </div>

            {/* ✅ FIXED STATUS SELECT */}
            <div className="space-y-1">
              <Label>{_t("Status")}</Label>
              <Select
                disabled={loading}
                value={statusValue}
                onValueChange={(value) => setValue("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={_t("Select Status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">{_t("Active")}</SelectItem>
                  <SelectItem value="Inactive">{_t("Inactive")}</SelectItem>
                  <SelectItem value="Suspended">{_t("Suspended")}</SelectItem>
                  <SelectItem value="Retired">{_t("Retired")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Order */}
            <div className="space-y-1">
              <Label>{_t("Order")}</Label>
              <Input type="number" {...register("order")} disabled={loading} />
            </div>

            {/* License */}
            <div className="space-y-1">
              <Label>{_t("License Number")}</Label>
              <Input {...register("licenseNumber")} disabled={loading} />
            </div>

            {/* NID */}
            <div className="space-y-1">
              <Label>{_t("NID Number")}</Label>
              <Input {...register("nidNumber")} disabled={loading} />
            </div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Languages")}</Label><Input {...register("languagesText")} placeholder={_t("Bangla, English, Hindi")} disabled={loading} /><p className="text-xs text-muted-foreground">{_t("Separate multiple values with commas.")}</p></div>
            <div className="space-y-1 md:col-span-2"><Label>{_t("Services")}</Label><Input {...register("servicesText")} placeholder={_t("Consultation, ECG, Follow-up")} disabled={loading} /></div>
            <div className="space-y-1 md:col-span-2"><Label htmlFor="conditionsText">{_t("Conditions Treated")}</Label><Textarea id="conditionsText" aria-describedby="conditions-help" {...register("conditionsText")} rows={6} disabled={loading} />
              <div id="conditions-help" className="space-y-1 rounded-lg bg-sky-50 p-3 text-sm leading-6 text-sky-950">
                <p>{_locale.startsWith("bn") ? "প্রতি লাইনে একটি করে রোগের নাম লিখুন। নম্বর বা বুলেট দেওয়ার প্রয়োজন নেই।" : "Enter one condition per line. Leave out numbers and bullets."}</p>
                <strong className="block">{_locale.startsWith("bn") ? "উদাহরণ" : "Example"}</strong>
                <p className="whitespace-pre-line">{_locale.startsWith("bn") ? "দীর্ঘমেয়াদী কিডনি রোগ\nকিডনিতে পাথর\nমূত্রনালীর সংক্রমণ" : "Chronic kidney disease\nKidney stones\nUrinary tract infection"}</p>
              </div>
            </div>
            <div className="space-y-1"><Label>{_t("Total Patients")}</Label><Input type="number" min="0" {...register("totalPatients", { valueAsNumber: true })} disabled={loading} /></div>
            <label className="flex items-center gap-3 rounded-md border p-3"><input type="checkbox" {...register("telemedicine")} disabled={loading} /><span><span className="block font-medium">{_t("Telemedicine")}</span><span className="text-xs text-muted-foreground">{_t("Allow video consultations")}</span></span></label>
            <label className="flex items-center gap-3 rounded-md border p-3"><input type="checkbox" {...register("featured")} disabled={loading} /><span><span className="block font-medium">{_t("Featured doctor")}</span><span className="text-xs text-muted-foreground">{_t("Prioritize in discovery")}</span></span></label>
          </div>

          {contentTranslations.panel}
            <Button type="submit" disabled={loading}>
            {_t(loading ? "Updating..." : "Update Professional Info")}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
