// Packages.payments.tsx
import { isAfter, isBefore } from "date-fns";
import React from "react";
import { Alert, View } from "react-native";
import { ActiveOffer, CreditPackage } from "../../interfaces/CreditPackage.interface";
import { styles } from "../../styles/styles.payments";
import NormalPackageCard from "./NormalPackageCard";
import OfferPackageCard from "./OfferPackageCard";

interface PackagesPaymentsProps {
  creditPackages: CreditPackage[];
  selectedPackage: string | null;
  setSelectedPackage: (id: string) => void;
}

const PackagesPayments: React.FC<PackagesPaymentsProps> = ({
  creditPackages,
  selectedPackage,
  setSelectedPackage,
}) => {
  const isOfferActive = (offer: ActiveOffer | null) => {
    if (!offer) return false;
    const now = new Date();
    return isAfter(now, new Date(offer.validFrom)) && isBefore(now, new Date(offer.validTo));
  };

  const showOfferDetails = (pkg: CreditPackage) => {
    if (!pkg.activeOffer || !isOfferActive(pkg.activeOffer)) return;
    Alert.alert(pkg.activeOffer.title, pkg.activeOffer.description || "", [
      { text: "Entendido" },
    ]);
  };

  return (
    <View style={styles.section}>

      <View style={styles.packagesContainer}>
        {creditPackages.map((pkg) =>
          pkg.activeOffer && isOfferActive(pkg.activeOffer) ? (
            <OfferPackageCard
              key={pkg.id}
              pkg={pkg}
              isSelected={selectedPackage === pkg.id}
              setSelectedPackage={setSelectedPackage}
              showOfferDetails={showOfferDetails}
            />
          ) : (
            <NormalPackageCard
              key={pkg.id}
              pkg={pkg}
              isSelected={selectedPackage === pkg.id}
              setSelectedPackage={setSelectedPackage}
            />
          )
        )}
      </View>
    </View>
  );
};

export default PackagesPayments;
