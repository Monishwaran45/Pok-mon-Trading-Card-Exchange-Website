export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-pokemon-red mb-4">
          Welcome to Pokémon TCG Exchange
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Your trusted marketplace for Pokémon trading cards
        </p>
        <div className="flex justify-center gap-4">
          <a
            href="/browse"
            className="bg-pokemon-red text-white px-6 py-3 rounded-lg hover:bg-red-600 transition"
          >
            Browse Cards
          </a>
          <a
            href="/register"
            className="bg-pokemon-blue text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition"
          >
            Get Started
          </a>
        </div>
      </div>
    </div>
  )
}
