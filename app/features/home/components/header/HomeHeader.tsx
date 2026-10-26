// GLOBALCID_BRAND_HEADERS_V6
import { BrandHero } from "@/components/ui/BrandHeader";
import HeaderContent from "./HeaderContent";
import HeaderSubcontent from "./HeaderSubContent";

export default function HomeHeader() {
  return (
    <BrandHero variant="home">
      <HeaderContent />
      <HeaderSubcontent />
    </BrandHero>
  );
}
