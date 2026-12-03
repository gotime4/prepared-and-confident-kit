import { Droplets, ExternalLink } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HouseholdProfileCard from "@/components/HouseholdProfileCard";
import WaterStorageSidebar from "@/components/water/WaterStorageSidebar";
import WaterStorageOptions from "@/components/water/WaterStorageOptions";
import WaterPurificationMethods from "@/components/water/WaterPurificationMethods";
import WaterStorageFAQs from "@/components/water/WaterStorageFAQs";
import { waterMethods, purificationMethods } from "@/data/waterStorageData";
import { useSupply } from "@/contexts/SupplyContext";

const CDC_WATER =
  "https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html";

const WaterStorage = () => {
  const { preparednessData, updateHouseholdProfile } = useSupply();
  const profile = preparednessData.householdProfile;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <header className="border-b bg-gradient-to-br from-sky-50 via-white to-cyan-50 pt-20">
        <div className="container mx-auto px-4 py-10 text-center sm:px-6">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100">
            <Droplets className="h-8 w-8 text-sky-700" />
          </span>
          <h1 className="mt-5 text-3xl font-bold text-slate-950 sm:text-4xl">Emergency water planner</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            Calculate a household reserve, choose manageable containers, and keep safe treatment
            instructions available offline.
          </p>
          <a href={CDC_WATER} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center text-sm font-medium text-sky-700 hover:underline">
            Review CDC emergency-water guidance <ExternalLink className="ml-1 h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8"><HouseholdProfileCard /></div>
        <div className="grid gap-8 lg:grid-cols-4">
          <WaterStorageSidebar profile={profile} onChange={updateHouseholdProfile} />
          <section className="min-w-0 space-y-8 lg:col-span-3">
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-5">
              <h2 className="font-semibold text-sky-950">One gallon is a planning baseline</h2>
              <p className="mt-2 text-sm text-sky-900">
                Heat, illness, pregnancy, physical activity, and medical needs can increase water
                requirements. Pet needs vary by species and size; use veterinary guidance and set
                the pet allocation in your household profile.
              </p>
            </div>
            <WaterStorageOptions waterMethods={waterMethods} />
            <WaterPurificationMethods purificationMethods={purificationMethods} />
            <WaterStorageFAQs />
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
              <strong>Never guess at treatment.</strong> Use the current instructions from public
              health authorities and the product label. Cloudy water, chemical contamination, and
              different bleach concentrations require different handling.
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WaterStorage;
