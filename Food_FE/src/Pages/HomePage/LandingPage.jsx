import React from "react";
import { Link } from "react-router-dom";
import HeroBanner from "../../Components/Home/HeroBanner";
import MemberAppSection from "../../Components/Home/MemberAppSection";
import CompanionSection from "../../Components/Home/CompanionSection";
import PromoStrip from "../../Components/Home/PromoStrip";
import StoreCallout from "../../Components/Home/StoreCallout";

export default function LandingPage() {
  return (
    <div className="max-w-[1920px] mx-auto overflow-hidden">
      <HeroBanner />
      <MemberAppSection />
      <CompanionSection />
      <PromoStrip />
      <StoreCallout />
    </div>
  );
}

