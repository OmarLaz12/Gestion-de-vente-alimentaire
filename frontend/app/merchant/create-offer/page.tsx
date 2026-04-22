"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Merchant = {
  id: number;
  shopName: string;
};

export default function CreateOfferPage() {
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [loadingMerchant, setLoadingMerchant] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("Panier surprise du soir");
  const [description, setDescription] = useState("Invendus de la journée");
  const [price, setPrice] = useState("30");
  const [quantity, setQuantity] = useState("3");
  const [pickupDate, setPickupDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [pickupStart, setPickupStart] = useState("19:00");
  const [pickupEnd, setPickupEnd] = useState("21:00");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();

  // 1️⃣ Charger le merchant du user connecté
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setError("Vous devez être connecté pour créer une offre.");
      setLoadingMerchant(false);
      return;
    }

    async function fetchMerchant() {
      try {
        const res = await fetch(
          `http://localhost:3000/merchants/by-user?userId=${userId}`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(
            body?.message ??
              "Impossible de récupérer les informations commerçant."
          );
        }

        const data = await res.json();

        if (!data) {
          throw new Error(
            "Aucun commerce trouvé. Veuillez d'abord devenir commerçant."
          );
        }

        setMerchant({ id: data.id, shopName: data.shopName });
      } catch (err: any) {
        setError(err.message || "Erreur lors du chargement du commerce.");
      } finally {
        setLoadingMerchant(false);
      }
    }

    fetchMerchant();
  }, []);

  // 2️⃣ Soumission du formulaire
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    const token = localStorage.getItem("token");
    if (!merchant || !token) {
      setError("Informations commerçant introuvables.");
      setSubmitting(false);
      return;
    }

    try {
      const pickupStartISO = new Date(
        `${pickupDate}T${pickupStart}:00`
      ).toISOString();
      const pickupEndISO = new Date(
        `${pickupDate}T${pickupEnd}:00`
      ).toISOString();

      const res = await fetch("http://localhost:3000/offers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          merchantId: merchant.id,
          title,
          description,
          price: Number(price),
          quantity: Number(quantity),
          pickupStart: pickupStartISO,
          pickupEnd: pickupEndISO,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message || "Erreur lors de la création de l'offre."
        );
      }

      setMessage("Offre créée avec succès ✅");
      // Retour à la page d'accueil (ou futur dashboard)
      setTimeout(() => router.push("/"), 1500);
    } catch (err: any) {
      setError(err.message || "Erreur inconnue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow p-6 w-full max-w-md border border-slate-200">
        <h1 className="text-xl font-bold mb-4 text-center">
          Créer une offre
        </h1>

        {loadingMerchant && <p>Chargement des informations commerçant...</p>}

        {!loadingMerchant && error && (
          <p className="mb-4 text-sm text-red-600 text-center">{error}</p>
        )}

        {!loadingMerchant && !error && merchant && (
          <>
            <p className="mb-4 text-sm text-slate-600 text-center">
              Commerce : <strong>{merchant.shopName}</strong>
            </p>

            {message && (
              <p className="mb-4 text-sm text-green-600 text-center">
                {message}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">Titre du panier</label>
                <input
                  className="w-full border rounded px-3 py-2 text-sm"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Description</label>
                <textarea
                  className="w-full border rounded px-3 py-2 text-sm"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm mb-1">Prix (DH)</label>
                  <input
                    className="w-full border rounded px-3 py-2 text-sm"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    min={0}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm mb-1">Quantité</label>
                  <input
                    className="w-full border rounded px-3 py-2 text-sm"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    min={1}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1">Date de retrait</label>
                <input
                  className="w-full border rounded px-3 py-2 text-sm"
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm mb-1">Heure début</label>
                  <input
                    className="w-full border rounded px-3 py-2 text-sm"
                    type="time"
                    value={pickupStart}
                    onChange={(e) => setPickupStart(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm mb-1">Heure fin</label>
                  <input
                    className="w-full border rounded px-3 py-2 text-sm"
                    type="time"
                    value={pickupEnd}
                    onChange={(e) => setPickupEnd(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded bg-black text-white py-2 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? "Création..." : "Créer l'offre"}
              </button>
            </form>
          </>
        )}

        <button
          onClick={() => router.push("/")}
          className="mt-4 underline text-sm w-full text-center"
        >
          Retour aux paniers
        </button>
      </div>
    </main>
  );
}
