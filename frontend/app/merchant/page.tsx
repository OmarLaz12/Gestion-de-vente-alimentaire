"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function MerchantOnboardingPage() {
  const [shopName, setShopName] = useState("Pâtisserie Omar");
  const [address, setAddress] = useState("Rue des Fleuristes");
  const [city, setCity] = useState("Fes");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      setMessage("Vous devez être connecté pour devenir commerçant.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:3000/merchants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token, // on le prépare pour plus tard
        },
        body: JSON.stringify({
          userId: Number(userId),
          shopName,
          address,
          city,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de la création du commerce");
      }

      setMessage("Commerce créé avec succès ✅");
      // plus tard on redirigera vers un dashboard marchand
      setTimeout(() => router.push("/"), 1500);
    } catch (err: any) {
      setMessage(err.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow p-6 w-full max-w-md border border-slate-200">
        <h1 className="text-xl font-bold mb-4 text-center">
          Devenir commerçant
        </h1>

        {message && (
          <p className="mb-4 text-sm text-blue-600 text-center">{message}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Nom du commerce</label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Adresse</label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Ville</label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-black text-white py-2 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? "Création..." : "Créer mon commerce"}
          </button>
        </form>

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
