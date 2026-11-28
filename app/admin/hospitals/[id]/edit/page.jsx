// eslint-disable-next-line @typescript-eslint/ban-ts-comment
//@ts-nocheck
"use client";

import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BasicInfoTab from "./BasicInfoTab";
import LogoTab from "./LogoTab";
import ImagesTab from "./ImagesTab";
import AddressTab from "./AddressTab";
import ContactTab from "./ContactTab";
import DepartmentsTab from "./DepartmentsTab";
import { useParams } from "next/navigation";

const DoctorEditPage = () => {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const { id } = useParams();

  return (
    <div className="min-w-0 sm:p-4">
      <Tabs defaultValue="basic-info" className="w-full">
        <TabsList>
          <TabsTrigger value="basic-info">{_t("Basic Info")}</TabsTrigger>
          <TabsTrigger value="logo">{_t("Logo")}</TabsTrigger>
          <TabsTrigger value="images">{_t("Images")}</TabsTrigger>
          <TabsTrigger value="address">{_t("Address")}</TabsTrigger>
          <TabsTrigger value="contact">{_t("Contact")}</TabsTrigger>
          <TabsTrigger value="departments">{_t("Departments")}</TabsTrigger>
        </TabsList>

        <TabsContent value="basic-info">
          <BasicInfoTab hospitalId={id} />
        </TabsContent>
        <TabsContent value="logo">
          <LogoTab hospitalId={id} />
        </TabsContent>
        <TabsContent value="images">
          <ImagesTab hospitalId={id} />
        </TabsContent>
        <TabsContent value="address">
          <AddressTab hospitalId={id} />
        </TabsContent>
        <TabsContent value="contact">
          <ContactTab hospitalId={id} />
        </TabsContent>
        <TabsContent value="departments">
          <DepartmentsTab hospitalId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorEditPage;
