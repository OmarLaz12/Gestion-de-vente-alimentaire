"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Offer = {
  id: number;
  title: string;
  description: string;
  price: number;
  pickupStart: string;
  pickupEnd: string;
};

type Booking = {
  id: number;
  status: string;
  createdAt: string;
  offer: Offer;
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setError("Veuillez vous connecter pour voir vos réservations.");
      setLoading(false);
      // option : rediriger après 1 seconde
      setTimeout(() => router.push("/login"), 1000);
      return;
    }

    async function fetchBookings() {
      try {
        const res = await fetch(
          `http://localhost:3000/bookings/by-user?userId=${userId}`,
          {
            headers: {
              Authorization: "Bearer " + token, // pas encore vérifié côté backend, mais prêt pour plus tard
            },
          }
        );

        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.message ?? "Erreur lors du chargement");
        }

        const data = await res.json();
        setBookings(data);
      } catch (err: any) {
        setError(err.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center p-8">
      <header className="w-full max-w-3xl flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mes réservations</h1>
        <a href="/" className="text-sm underline">
          Retour aux paniers
        </a>
      </header>

      {loading && <p>Chargement...</p>}

      {!loading && error && (
        <p className="text-red-600 text-sm">{error}</p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <p>Vous n&apos;avez encore aucune réservation.</p>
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

              <p className="text-sm text-slate-600 mb-2">
                {b.offer.description}
              </p>

              <p className="text-sm mb-1">
                Prix : <span className="font-semibold">{b.offer.price} DH</span>
              </p>

              <p className="text-sm mb-1">
                Statut :{" "}
                <span className="font-semibold">{b.status}</span>
              </p>

              <p className="text-xs text-slate-500 mt-2">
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
