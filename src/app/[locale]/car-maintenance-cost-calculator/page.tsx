import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getCalc } from "@/lib/calculators/registry";
import { pageMetadata } from "@/lib/seo/metadata";
import { CalcShell, type CalcContent } from "@/components/calc-shell";
import { CarMaintenanceCalculator } from "@/components/calculators/car-maintenance";

const SLUG = "car-maintenance-cost-calculator";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const calc = getCalc(SLUG)!;
  return pageMetadata({ locale, path: SLUG, title: calc.heading, description: calc.description, keywords: calc.keywords, noindex: calc.noindex });
}

const content: CalcContent = {
  intro: [
    "AAA's 2025 Your Driving Costs study puts maintenance, repair and tires at 9.75 to 11.91 cents a mile depending on vehicle class (11.04 cents weighted average, based on 15,000 miles a year over five years), and this page lets you see how your own car compares once you add routine service, tires and the occasional repair — but the number moves a lot with the type of vehicle, how old it is and how far you drive. This car maintenance cost calculator turns that into a plan: choose a vehicle type, enter its age, the odometer reading and your yearly mileage, and it estimates the cost per year, per month and per mile, then lists every common service — oil, filters, brake fluid, pads, coolant, spark plugs, battery, tires — with how often it is due, at what odometer reading it is next due and what it typically costs.",
    "Worked example: a five-year-old compact car at 62,000 miles, driven 12,000 miles a year, comes to about $1,063 a year — $763 of scheduled maintenance plus a $300 repair reserve — or $89 a month and 8.9 cents a mile. Oil changes alone run 1.6 times a year at that pace, and the next one falls due at 67,500 miles. An electric car drops the oil, plug and coolant items entirely and wears brakes more slowly, while a luxury vehicle roughly doubles the price of every line.",
    "Use it two ways: as a budget (set aside the monthly figure so a $450 brake job or an $800 set of tires never comes as a surprise), and as a checklist — press 'Print maintenance log' for a one-page table with your next-due readings and blank columns to write down the date, odometer, shop and cost every time a service is done. Nothing you enter leaves your browser.",
  ],
  steps: [
    "Pick the vehicle type and enter its age in years, the current odometer reading and the miles you drive in a year.",
    "Read the yearly, monthly and per-mile cost, then the table of services sorted by what is due next, with each interval and typical price.",
    "Press 'Print maintenance log' (or the print icon) for a printable one-page log, or copy the result to share it.",
  ],
  methodology: [
    "Each service has a typical interval in miles and in months, and the calculator uses whichever comes first, as owner's manuals do: services per year = the larger of annual miles ÷ interval miles and 12 ÷ interval months. Yearly cost per service = typical price × services per year. Intervals follow the common manufacturer ranges — synthetic oil 5,000–10,000 miles (7,500 used here), brake fluid every two to three years, coolant about every five years, spark plugs 60,000–100,000 miles, tires about 50,000 miles. The next-due reading is the next multiple of the interval above the current odometer.",
    "The default prices and the repair reserve are our own planning assumptions, not published survey data; the sources below do not set them. Prices are for a mid-size gasoline sedan, scaled by vehicle class (compact ×0.9, SUV or truck ×1.2, luxury ×1.8), with brake wear reduced on hybrids (×0.7) and EVs (×0.6) because of regenerative braking, and engine-only services dropped for EVs. The repair reserve is a planning assumption per mile that rises with age — about 1¢ for cars under three years old, 2.5¢ for three to six, 4.5¢ for six to ten and 7¢ beyond (luxury ×1.6, EV ×0.8). Every figure is an estimate to budget with, not a quote; the real cost depends on your region, your shop and what your owner's manual specifies.",
    "Not modelled: dealer versus independent-shop labor rates, regional price differences, warranty and free-maintenance plans, severe-service schedules (towing, short trips, dust), recalls, tire size and brand, collision repair, and fuel, insurance and depreciation, which are separate ownership costs.",
  ],
  sources: [
    { label: "AAA — Your Driving Costs 2025 brochure (maintenance, repair and tires, cents per mile by vehicle class; September 2025)", url: "https://newsroom.aaa.com/wp-content/uploads/2025/09/AAA-Brochure-Your-Driving-Cost-9.2025.pdf" },
    { label: "U.S. Department of Energy — Maintaining your vehicle (fueleconomy.gov)", url: "https://www.fueleconomy.gov/feg/maintain.jsp" },
    { label: "NHTSA — Tire safety: everything rides on it", url: "https://www.nhtsa.gov/equipment/tires" },
    { label: "U.S. Department of Energy — Electric vehicle maintenance", url: "https://afdc.energy.gov/vehicles/electric-maintenance" },
  ],
  faq: [
    { q: "How much does car maintenance cost per year?", a: "AAA's 2025 Your Driving Costs study puts maintenance, repair and tires at 11.04 cents a mile on average (9.75¢ for hybrids, 10.07¢ for electric cars, 10.23¢ for small sedans and 11.79¢ for medium SUVs), which is about $1,650 a year at 15,000 miles; older, luxury and high-mileage cars cost more. The calculator gives a figure for your own vehicle type, age and mileage." },
    { q: "How often should I service my car?", a: "Follow the owner's manual: it lists each item by miles and by months, whichever comes first. Typical anchors are an oil change every 5,000–10,000 miles or once a year, tire rotation every 5,000–7,500 miles, brake fluid every two to three years and coolant at about five years. The table above lists the next due reading for each." },
    { q: "Is a maintenance plan or extended warranty worth it?", a: "Compare its price with the yearly figure here. Prepaid maintenance plans rarely beat paying for the services as they come due, and extended warranties only cover repairs — the repair reserve line — not routine service. Read what is excluded before buying." },
    { q: "Why does the cost go up as the car gets older?", a: "Scheduled items cost the same, but unscheduled repairs — water pumps, alternators, suspension parts, sensors — become more likely as mileage and age climb. The calculator models that as a repair reserve per mile that steps up with vehicle age." },
    { q: "Are electric cars really cheaper to maintain?", a: "Usually yes: no oil, spark plugs, exhaust or transmission fluid, and regenerative braking slows pad wear. Tires still wear (often faster, because EVs are heavy) and you still pay for cabin filters, brake fluid, wipers and the 12-volt battery, so the saving is real but not total." },
  ],
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <CalcShell locale={locale} slug={SLUG} content={content}>
      <CarMaintenanceCalculator />
    </CalcShell>
  );
}
