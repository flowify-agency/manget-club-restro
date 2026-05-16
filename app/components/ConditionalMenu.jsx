"use client";

import { usePathname } from "next/navigation";
import StaggeredMenu from "./StaggeredMenu";

export default function ConditionalMenu({ 
  menuItems, 
  socialItems, 
  menuButtonColor, 
  openMenuButtonColor, 
  colors, 
  logoUrl, 
  accentColor 
}) {
  const pathname = usePathname();

  // Hide the footer on all order-related and admin pages
  const shouldHide = pathname.startsWith("/Order/") || pathname.startsWith("/admin");

  if (shouldHide) return null;

  return (
    <StaggeredMenu
      position="right"
      items={menuItems}
      socialItems={socialItems}
      displaySocials={true}
      displayItemNumbering={true}
      menuButtonColor={menuButtonColor}
      openMenuButtonColor={openMenuButtonColor}
      changeMenuColorOnOpen={true}
      colors={colors}
      logoUrl={logoUrl}
      accentColor={accentColor}
      isFixed={true}
    />
  );
}
