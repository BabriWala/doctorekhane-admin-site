// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PersonalDetailsTab from "./PersonalDetailsTab";
import AddressTab from "./AddressTab";
import ProfilePictureTab from "./ProfilePictureTab";
import EducationTab from "./EducationTab";
import ExperienceTab from "./ExperienceTab";
import SpecializationTab from "./SpecializationTab";
import ProfessionalTab from "./ProfessionalTab";
import ChambersTab from "./ChambersTab";
import { useParams } from "next/navigation";

export default function DoctorEditPageClient() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const { id } = useParams();
  return (
    <div className="min-w-0 sm:p-4">
      <Tabs defaultValue="personal-details" className="w-full">
        <TabsList>
          <TabsTrigger value="personal-details">{_t("Personal Details")}</TabsTrigger>
          <TabsTrigger value="address">{_t("Address")}</TabsTrigger>
          <TabsTrigger value="profile-picture">{_t("Profile Picture")}</TabsTrigger>
          <TabsTrigger value="education">{_t("Education")}</TabsTrigger>
          <TabsTrigger value="experience">{_t("Experience")}</TabsTrigger>
          <TabsTrigger value="specialization">{_t("Specialization")}</TabsTrigger>
          <TabsTrigger value="chambers">{_t("Chambers")}</TabsTrigger>
          <TabsTrigger value="professional">{_t("Professional")}</TabsTrigger>
        </TabsList>

        <TabsContent value="personal-details">
          <PersonalDetailsTab doctorId={id} />
        </TabsContent>
        <TabsContent value="address">
          <AddressTab doctorId={id} />
        </TabsContent>
        <TabsContent value="profile-picture">
          <ProfilePictureTab doctorId={id} />
        </TabsContent>
        <TabsContent value="education">
          <EducationTab doctorId={id} />
        </TabsContent>
        <TabsContent value="experience">
          <ExperienceTab doctorId={id} />
        </TabsContent>
        <TabsContent value="specialization">
          <SpecializationTab doctorId={id} />
        </TabsContent>
        <TabsContent value="chambers">
          <ChambersTab doctorId={id} />
        </TabsContent>
        <TabsContent value="professional">
          <ProfessionalTab doctorId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
