// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useContentTranslations } from "@/components/ContentTranslations";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useState, useEffect } from "react";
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
import { leaveDate } from "@/lib/chamber-leave";
import { TimeInput } from "@/components/ui/time-input";
import { sortChambers, numberedChambers } from "@/lib/chamber-schedule";
import { formatTime } from "@/lib/time";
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

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export default function ChambersTab({ doctorId }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [loading, setLoading] = useState(false);
  const [chambers, setChambers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { watch, setValue,
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      chamberName: "",
      contactNumber: "",
      leaveFrom: "", leaveTo: "",
      day: "",
      from: "",
      to: "",
      address: {
        street: "",
        city: "",
        state: "",
        country: "",
        zip: "",
      },
    },
  });
  const contentTranslations = useContentTranslations(watch(), [["chamberName","Chamber name"],["address.street","Street"],["address.city","City"],["address.district","District"],["address.state","State"],["address.country","Country"],["address.address","Address"]], "Doctors");


  // Fetch
  useEffect(() => {
    const fetchChambers = async () => {
      try {
        const res = await api.get(`/doctor/${doctorId}`);
        setChambers(sortChambers(res.data?.chambers || []));
      } catch {
        toast.error(_t("Failed to fetch chambers"));
      }
    };

    fetchChambers();
  }, [doctorId]);

  // Add / Update
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contentTranslations.save();
      if (editingId) {
        await api.put(`/doctor/${doctorId}/chamber/${editingId}`, data);
        await contentTranslations.sync();
      toast.success(_t("Chamber updated"));
      } else {
        await api.post(`/doctor/${doctorId}/chamber`, data);
        await contentTranslations.sync();
      toast.success(_t("Chamber added"));
      }

      const res = await api.get(`/doctor/${doctorId}`);
      setChambers(sortChambers(res.data.chambers || []));

      reset();
      setEditingId(null);
    } catch {
      toast.error(_t("Failed to save chamber"));
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const handleDelete = async (id) => {
    setDeleteLoading(true);
    try {
      await api.delete(`/doctor/${doctorId}/chamber/${id}`);

      toast.success(_t("Chamber deleted"));

      setChambers((prev) => prev.filter((c) => c._id !== id));
    } catch {
      toast.error(_t("Failed to delete chamber"));
    } finally {
      setDeleteLoading(false);
    }
  };

  // Edit
  const handleEdit = (c) => {
    reset({
      chamberName: c.chamberName || "",
      contactNumber: c.contactNumber || "",
      leaveFrom: c.leaveFrom || "", leaveTo: c.leaveTo || "",
      day: c.day || "",
      from: c.from || "",
      to: c.to || "",
      address: {
        street: c.address?.street || "",
        city: c.address?.city || "",
        state: c.address?.state || "",
        country: c.address?.country || "",
        zip: c.address?.zip || "",
      },
    });
    setEditingId(c._id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{_t("Chambers")}</CardTitle>
        <CardDescription>{_t("Add a separate chamber for each visit. The same day can have different chambers with their own start and end times.")}</CardDescription>
        <DayPeriods />
      </CardHeader>

      <CardContent>
        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>{_t("Chamber Name")} <span className="text-red-600">*</span></Label>
              <Input {...register("chamberName", { required: true })} />
            </div>

            <div>
              <Label>{_t("Contact Number")}</Label>
              <Input {...register("contactNumber")} />
            </div>

            <div>
              <Label>{_t("Day")} <span className="text-red-600">*</span></Label>
              <Controller
                control={control}
                name="day"
                rules={{ required: true }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder={_t("Select Day")} />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        "Saturday",
                        "Sunday",
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                      ].map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label>{_t("From")} <span className="text-red-600">*</span></Label>
              <Controller name="from" control={control} rules={{ required: true }} render={({ field }) => <TimeInput label={"From"} value={field.value} onChange={field.onChange} onBlur={field.onBlur} inputRef={field.ref} disabled={loading} />} />
            </div>

            <div>
              <Label>{_t("To")} <span className="text-red-600">*</span></Label>
              <Controller name="to" control={control} rules={{ required: true }} render={({ field }) => <TimeInput label={"To"} value={field.value} onChange={field.onChange} onBlur={field.onBlur} inputRef={field.ref} disabled={loading} />} />
            </div>

            <div>
              <Label>{_t("Street")}</Label>
              <Input {...register("address.street")} />
            </div>

            <div>
              <Label>{_t("City")}</Label>
              <Input {...register("address.city")} />
            </div>

            <div>
              <Label>{_t("State")}</Label>
              <Input {...register("address.state")} />
            </div>

            <div>
              <Label>{_t("Country")}</Label>
              <Input {...register("address.country")} />
            </div>

            <div>
              <Label>{_t("Zip")}</Label>
              <Input {...register("address.zip")} />
            </div>
          </div>

          <fieldset className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4"><legend className="px-1 font-semibold">{_t('Chamber leave')}</legend><p className="text-sm">{_t('During leave, the schedule is hidden and new bookings are blocked. Both dates are included. Existing appointments are unchanged.')}</p><div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1">{_t('Leave from')}<Input aria-label={_t('Leave from')} type="date" {...register('leaveFrom')} required={Boolean(watch('leaveTo'))} disabled={loading} /></label><label className="space-y-1">{_t('Leave until')}<Input aria-label={_t('Leave until')} type="date" {...register('leaveTo')} min={watch('leaveFrom') || undefined} required={Boolean(watch('leaveFrom'))} disabled={loading} /></label></div><Button type="button" variant="outline" disabled={loading} onClick={() => { setValue('leaveFrom',''); setValue('leaveTo',''); }}>{_t('Clear leave dates')}</Button></fieldset>
          {contentTranslations.panel}
            <Button type="submit" disabled={loading}>
            {_t(loading
              ? "Saving..."
              : editingId
                ? "Update Chamber"
                : "Add Chamber")}
          </Button>

          {editingId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setEditingId(null);
              }}
            >
              {_t("Cancel")}</Button>
          )}

        </form>

        {/* LIST */}
        <div className="space-y-4">
          {chambers.length === 0 ? (
            <p className="text-gray-500">{_t("No chambers yet.")}</p>
          ) : (
            numberedChambers(chambers).map((c) => (
              <div
                key={c._id}
                className="flex flex-col gap-3 sm:flex-row sm:justify-between border p-3 rounded-lg"
              >
                <div>
                  <p className="text-xs font-semibold text-sky-700">{_t("Chamber")} {_t(c.chamberNumber)}</p><p className="font-medium">{_t(c.chamberName)}</p>{c.leaveFrom && c.leaveTo && <p className="text-sm text-amber-800">{_t("On leave from {{p0}} to {{p1}}", { p0: leaveDate(c.leaveFrom, _locale), p1: leaveDate(c.leaveTo, _locale) })}</p>}
                  <p className="text-sm text-gray-600">
                    {_t(c.day)} | {_t(formatTime(c.from))} - {_t(formatTime(c.to))}
                  </p>
                  <p className="text-xs text-gray-500">
                    {_t(c.address?.street)}, {_t(c.address?.city)}, {_t(c.address?.country)}
                  </p>
                </div>

                <div className="flex gap-2">
                  {/* EDIT */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(c)}
                  >
                    {_t("Edit")}</Button>

                  {/* DELETE CONFIRM */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        {_t("Delete")}</Button>
                    </AlertDialogTrigger>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{_t("Delete Chamber")}</AlertDialogTitle>

                        <AlertDialogDescription>
                          {_t("Are you sure you want to delete this chamber? This action cannot be undone.")}</AlertDialogDescription>
                      </AlertDialogHeader>

                      <AlertDialogFooter>
                        <AlertDialogCancel>{_t("Cancel")}</AlertDialogCancel>

                        <AlertDialogAction
                          onClick={() => handleDelete(c._id)}
                          disabled={deleteLoading}
                        >
                          {_t(deleteLoading ? "Deleting..." : "Delete")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DayPeriods() {
  const {locale, refresh}=useInterfaceLanguage();
  const bn=locale.startsWith('bn');
  const [times,setTimes]=useState([]);
  const [busy,setBusy]=useState(false);
  const labels=bn?['সকাল','দুপুর','বিকেল','রাত']:['Morning','Noon','Afternoon','Night'];
  useEffect(()=>{ api.get('/translations/periods').then(r=>setTimes(r.data)).catch(()=>toast.error(bn?'সময় লোড হয়নি':'Could not load times')); },[bn]);
  async function save(){
    if(times.some((v,i)=>i && v<=times[i-1]))return toast.error(bn?'সকাল থেকে রাত পর্যন্ত ক্রমানুসারে সময় দিন।':'Enter start times in order from morning to night.');
    setBusy(true);
    try {await api.put('/translations/periods',{periods:times});await refresh();toast.success(bn?'সময় সংরক্ষিত হয়েছে':'Times saved');}
    catch {toast.error(bn?'সময় সংরক্ষণ হয়নি':'Could not save times');}
    finally {setBusy(false);}
  }
  return <details className="mt-3 rounded-xl border p-3">
    <summary className="cursor-pointer font-medium">{bn?'সকল চেম্বারের সময়ের নাম ও সীমা':'Time labels for all chambers'}</summary>
    <p className="my-3 text-sm">{bn?'প্রতিটি পর্বের শুরুর সময় দিন। পরবর্তী পর্ব শুরু হলে আগেরটি শেষ হবে। রাত চলবে সকাল পর্যন্ত।':'Set each start time. Each period ends when the next begins. Night continues until morning.'}</p>
    <div className="grid gap-3 sm:grid-cols-2">{times.map((v,i)=><div key={i}>{labels[i]}<TimeInput label={labels[i]} value={v} disabled={busy} onChange={next=>setTimes(old=>old.map((x,j)=>j===i?next:x))}/></div>)}</div>
    <button type="button" disabled={busy||times.length!==4} onClick={save} className="mt-3 rounded-lg bg-sky-700 px-4 py-2 text-white">{bn?'সবার জন্য সংরক্ষণ করুন':'Save for all chambers'}</button>
  </details>
}
