"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Offer = {
  id: number;
  title: string;
  pickupStart: string;
  pickupEnd: string;
};

type User = {
  id: number;
  name: string;
  email: string;
};

type Booking = {
  id: number;
  status: string;
  createdAt: string;
  user: User;
  offer: Offer;
};

type Merchant = {
  id: number;
  shopName: string;
};

export default function MerchantBookingsPage() {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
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
            headers: {
              Authorization: "Bearer " + token,
            },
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

        // 2️⃣ Récupérer les bookings pour ce merchant
        const bookingsRes = await fetch(
          `http://localhost:3000/bookings/by-merchant?merchantId=${merchantData.id}`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        const bookingsData = await bookingsRes.json();

        if (!bookingsRes.ok) {
          throw new Error(
            bookingsData?.message ||
              "Erreur lors du chargement des réservations."
          );
        }

        setBookings(bookingsData);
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
        <h1 className="text-2xl font-bold">Réservations clients</h1>
        <div className="flex gap-4 text-sm">
          <a href="/merchant/my-offers" className="underline">
            Mes offres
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

      {!loading && !error && bookings.length === 0 && (
        <p>Aucune réservation pour le moment.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="grid gap-4 w-full max-w-3xl">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white shadow rounded-lg p-4 border border-slate-200"
            >
              <h2 className="text-lg font-semibold mb-1">
                {b.offer.title}
              </h2>

              <p className="text-sm mb-1">
                Client :{" "}
                <span className="font-semibold">
                  {b.user.name} ({b.user.email})
                </span>
              </p>

              <p className="text-sm mb-1">
                Statut :{" "}
                <span className="font-semibold">{b.status}</span>
              </p>

              <p className="text-xs text-slate-500 mb-1">
                Réservé le{" "}
                {new Date(b.createdAt).toLocaleString("fr-FR")}
              </p>

              <p className="text-xs text-slate-500">
                Retrait entre{" "}
                {new Date(b.offer.pickupStart).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                et{" "}
                {new Date(b.offer.pickupEnd).toLocaleTimeString("fr-FR", {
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
