// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BasicInfoTab from "./BasicInfoTab";
import ProfilePictureTab from "./ProfilePictureTab";
import AddressTab from "./AddressTab";
import ContactTab from "./ContactTab";
import AvailabilityTab from "./AvailabilityTab";
import { useParams } from "next/navigation";

const BloodDonorEditPage = () => {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const { id } = useParams();

  return (
    <div className="min-w-0 sm:p-4">
      <Tabs defaultValue="basic-info" className="w-full">
        <TabsList>
          <TabsTrigger value="basic-info">{_t("Basic Info")}</TabsTrigger>
          <TabsTrigger value="profile-picture">{_t("Profile Picture")}</TabsTrigger>
          <TabsTrigger value="address">{_t("Address")}</TabsTrigger>
          <TabsTrigger value="contact">{_t("Contact")}</TabsTrigger>
          <TabsTrigger value="availability">{_t("Availability")}</TabsTrigger>
        </TabsList>
        <TabsContent value="basic-info">
          <BasicInfoTab ambulanceId={id} />
        </TabsContent>
        <TabsContent value="profile-picture">
          <ProfilePictureTab ambulanceId={id} />
        </TabsContent>

        <TabsContent value="address">
          <AddressTab ambulanceId={id} />
        </TabsContent>
        <TabsContent value="contact">
          <ContactTab ambulanceId={id} />
        </TabsContent>
        <TabsContent value="availability">
          <AvailabilityTab ambulanceId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BloodDonorEditPage;
