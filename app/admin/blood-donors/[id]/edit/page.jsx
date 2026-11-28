// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BasicInfoTab from "./BasicInfoTab";
import ProfilePictureTab from "./ProfilePictureTab";
import AddressTab from "./AddressTab";
import ContactTab from "./ContactTab";
import DonationInfoTab from "./DonationInfoTab";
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
          <TabsTrigger value="donation-info">{_t("Donation Info")}</TabsTrigger>
        </TabsList>
        <TabsContent value="basic-info">
          <BasicInfoTab donorId={id} />
        </TabsContent>
        <TabsContent value="profile-picture">
          <ProfilePictureTab donorId={id} />
        </TabsContent>

        <TabsContent value="address">
          <AddressTab donorId={id} />
        </TabsContent>
        <TabsContent value="contact">
          <ContactTab donorId={id} />
        </TabsContent>
        <TabsContent value="donation-info">
          <DonationInfoTab donorId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BloodDonorEditPage;
