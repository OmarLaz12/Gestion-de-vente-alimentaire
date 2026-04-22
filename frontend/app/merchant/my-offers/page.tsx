"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Offer = {
  id: number;
  title: string;
  description: string;
  price: number;
  quantity: number;
  pickupStart: string;
  pickupEnd: string;
  createdAt: string;
};

type Merchant = {
  id: number;
  shopName: string;
};

export default function MyOffersPage() {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setError("Veuillez vous connecter en tant que commerçant.");
      setLoading(false);
      setTimeout(() => router.push("/login"), 1000);
      return;
    }

    async function fetchData() {
      try {
        // 1️⃣ Récupérer le commerce du user
        const merchantRes = await fetch(
          `http://localhost:3000/merchants/by-user?userId=${userId}`,
          {
            headers: { Authorization: "Bearer " + token },
          }
        );

        const merchantData = await merchantRes.json();

        if (!merchantRes.ok || !merchantData) {
          throw new Error(
            merchantData?.message ||
              "Aucun commerce trouvé. Créez d'abord votre commerce."
          );
        }

        setMerchant({
          id: merchantData.id,
          shopName: merchantData.shopName,
        });

        // 2️⃣ Récupérer les offres du commerce
        const offersRes = await fetch(
          `http://localhost:3000/offers/by-merchant?merchantId=${merchantData.id}`,
          {
            headers: { Authorization: "Bearer " + token },
          }
        );

        const offersData = await offersRes.json();

        if (!offersRes.ok) {
          throw new Error(
            offersData?.message || "Erreur lors du chargement des offres."
          );
        }

        setOffers(offersData);
      } catch (err: any) {
        setError(err.message || "Erreur inconnue.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center p-8">
      <header className="w-full max-w-3xl flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mes offres</h1>
        <div className="flex gap-4 text-sm">
          <a href="/merchant/create-offer" className="underline">
            Créer une offre
          </a>
          <a href="/" className="underline">
            Retour aux paniers
          </a>
        </div>
      </header>

      {loading && <p>Chargement...</p>}

      {!loading && error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && merchant && (
        <p className="mb-4 text-sm text-slate-600">
          Commerce : <strong>{merchant.shopName}</strong>
        </p>
      )}

      {!loading && !error && offers.length === 0 && (
        <p>Vous n&apos;avez pas encore créé d&apos;offre.</p>
      )}

      {!loading && !error && offers.length > 0 && (
        <div className="grid gap-4 w-full max-w-3xl">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white shadow rounded-lg p-4 border border-slate-200"
            >
              <h2 className="text-lg font-semibold mb-1">
                {offer.title}
              </h2>
              <p className="text-sm text-slate-600 mb-2">
                {offer.description}
              </p>
              <p className="text-sm mb-1">
                Prix : <span className="font-semibold">{offer.price} DH</span>
              </p>
              <p className="text-sm mb-1">
                Quantité restante :{" "}
                <span className="font-semibold">{offer.quantity}</span>
              </p>
              <p className="text-xs text-slate-500 mb-1">
                Créée le{" "}
                {new Date(offer.createdAt).toLocaleString("fr-FR")}
              </p>
              <p className="text-xs text-slate-500">
                Retrait entre{" "}
                {new Date(offer.pickupStart).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                et{" "}
                {new Date(offer.pickupEnd).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
