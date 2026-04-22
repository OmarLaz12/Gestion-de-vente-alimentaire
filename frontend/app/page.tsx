// app/page.tsx ou src/app/page.tsx

type Offer = {
  id: number;
  title: string;
  description: string;
  price: number;
  quantity: number;
  pickupStart: string;
  pickupEnd: string;
};

async function getOffers(): Promise<Offer[]> {
  const res = await fetch("http://localhost:3000/offers", {
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Erreur en récupérant les offres", res.status);
    return [];
  }

  return res.json();
}

export default async function HomePage() {
  const offers = await getOffers();

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center p-8">
      <header className="w-full max-w-3xl flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Paniers disponibles à Fès</h1>
        <div className="flex gap-4 text-sm">
          <a href="/merchant/bookings" className="underline">
          Réservations clients
          </a>
          <a href="/my-bookings" className="underline">
            Mes réservations
          </a>
          <a href="/merchant" className="underline">
            Devenir commerçant
          </a>
          <a href="/merchant/create-offer" className="underline">
            Créer une offre
          </a>
          <a href="/merchant/my-offers" className="underline">
            Mes offres
          </a>
          <a href="/login" className="underline">
            Se connecter
          </a>
        </div>
      </header>


      {offers.length === 0 ? (
        <p>Aucun panier disponible pour le moment.</p>
      ) : (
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

              <p className="text-xs text-slate-500 mt-2 mb-4">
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

              {/* Bouton Réserver */}
              <a
                href={`/reserve?id=${offer.id}`}
                className="inline-block rounded bg-black text-white px-4 py-2 text-sm font-semibold hover:bg-gray-800"
              >
                Réserver
              </a>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
