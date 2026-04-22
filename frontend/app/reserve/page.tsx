"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function ReservePage() {
  const params = useSearchParams();
  const offerId = params.get("id");

  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function reserve() {
    setLoading(true);
    setMessage(null);

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token || !userId) {
      setMessage("Veuillez vous connecter d'abord.");
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token, // pas encore utilisé côté backend, mais c’est ok
        },
        body: JSON.stringify({
          userId: Number(userId),
          offerId: Number(offerId),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur de réservation");
      }

      setMessage("Réservation confirmée !");
      setTimeout(() => router.push("/"), 1500);

    } catch (err: any) {
      setMessage(err.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center justify-center">
      <div className="bg-white border p-6 rounded shadow w-full max-w-md text-center">
        <h1 className="text-xl font-bold mb-4">Confirmer la réservation</h1>

        {message && (
          <p className="mb-4 text-sm text-blue-600">{message}</p>
        )}

        <button
          onClick={reserve}
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded w-full hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Réservation..." : "Réserver maintenant"}
        </button>

        <button
          onClick={() => router.push("/")}
          className="mt-4 underline text-sm"
        >
          Annuler
        </button>
      </div>
    </main>
  );
}
