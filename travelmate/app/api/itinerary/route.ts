import { NextRequest, NextResponse } from "next/server";

// Fallback itinerary generator for demo resilience
function getFallbackItinerary(destination: string) {
  const dest = destination || "votre destination";
  
  if (dest.toLowerCase().includes("marrakech")) {
    return {
      title: "3 Jours d'Immersion à Marrakech 🇲🇦",
      days: [
        {
          day: 1,
          theme: "Exploration de la Médina & Souks",
          morning: { activity: "Visite guidée de la place Jemaa el-Fna et des souks", place: "Médina historique", tip: "Commencez la négociation à 30% du prix proposé par l'artisan." },
          afternoon: { activity: "Découverte culturelle du Palais de la Bahia", place: "Palais de la Bahia", tip: "Prenez un guide officiel à l'entrée pour les anecdotes historiques." },
          evening: { activity: "Coucher de soleil sur un rooftop & dîner tajine", place: "Café des Épices", tip: "Réservez une table en terrasse pour le coucher de soleil." }
        },
        {
          day: 2,
          theme: "Jardins & Détente Premium",
          morning: { activity: "Balade matinale dans le Jardin Majorelle", place: "Jardin Majorelle", tip: "Achetez impérativement vos billets en ligne 24h à l'avance." },
          afternoon: { activity: "Rituel de hammam traditionnel", place: "Les Bains de Marrakech", tip: "Choisissez le forfait avec gommage au savon noir et massage à l'huile d'argan." },
          evening: { activity: "Dîner gastronomique marocain avec musique live", place: "Le Comptoir Darna", tip: "Habillez-vous chic pour correspondre à l'ambiance premium." }
        },
        {
          day: 3,
          theme: "Excursion dans l'Atlas",
          morning: { activity: "Route vers la vallée de l'Ourika", place: "Montagnes de l'Atlas", tip: "Prévoyez des chaussures de marche adhérentes pour les cascades." },
          afternoon: { activity: "Déjeuner chez l'habitant au village berbère", place: "Village de Setti Fatma", tip: "Dégustez le tajine cuit au feu de bois au bord de la rivière." },
          evening: { activity: "Dernier thé à la menthe & départ", place: "Aéroport de Marrakech", tip: "Arrivez 3 heures en avance pour passer les contrôles de sécurité sereinement." }
        }
      ],
      budget_estimate: "150€ - 250€ par personne",
      best_tips: [
        "Changez de l'argent en dirhams physiques, beaucoup de petits commerces n'acceptent pas la carte.",
        "Téléchargez l'application InDrive pour des trajets en taxi au juste prix.",
        "Respectez les coutumes locales en couvrant vos épaules et vos genoux dans les ruelles de la médina."
      ]
    };
  }

  if (dest.toLowerCase().includes("tokyo")) {
    return {
      title: "3 Jours d'Aventure Futuriste à Tokyo 🇯🇵",
      days: [
        {
          day: 1,
          theme: "Tradition & Néons",
          morning: { activity: "Temple Senso-ji à Asakusa", place: "Asakusa", tip: "Arrivez avant 8h pour éviter la foule de touristes." },
          afternoon: { activity: "Traversée de Shibuya Crossing & shopping", place: "Shibuya", tip: "Prenez un café au 2ème étage du Starbucks pour la meilleure vue sur le carrefour." },
          evening: { activity: "Dîner Izakaya traditionnel", place: "Omoide Yokocho", tip: "Les stands sont étroits, venez en petit comité (2-3 personnes max)." }
        },
        {
          day: 2,
          theme: "Art Numérique & Culture Geek",
          morning: { activity: "Expérience immersive TeamLab Planets", place: "Toyosu", tip: "Réservez vos tickets au moins 1 mois à l'avance." },
          afternoon: { activity: "Quartier électrique et anime", place: "Akihabara", tip: "Essayez les salles d'arcade Sega (Gigo) et visitez Mandarake." },
          evening: { activity: "Vue panoramique de la ville", place: "Shibuya Sky", tip: "La golden hour (coucher de soleil) est le moment idéal à réserver." }
        },
        {
          day: 3,
          theme: "Parcs & Mode Alternative",
          morning: { activity: "Balade dans le parc Yoyogi & Sanctuaire Meiji", place: "Harajuku", tip: "Écrivez un voeu sur une plaquette en bois Ema au sanctuaire." },
          afternoon: { activity: "Shopping mode vintage sur Takeshita Street", place: "Takeshita Street", tip: "Essayez les crêpes sucrées géantes, c'est l'incontournable du quartier." },
          evening: { activity: "Dîner de Ramen haut de gamme", place: "Shinjuku Golden Gai", tip: "Prévoyez du liquide, beaucoup de bars appliquent un droit d'entrée (table charge)." }
        }
      ],
      budget_estimate: "200€ - 350€ par personne",
      best_tips: [
        "Achetez une carte Suica digitale sur votre iPhone/Android avant d'arriver.",
        "Les poubelles de rue sont très rares, gardez un petit sachet plastique avec vous.",
        "Ne donnez jamais de pourboire, c'est considéré comme impoli au Japon."
      ]
    };
  }

  // Default fallback
  return {
    title: `3 Jours d'Exploration à ${dest} 🌍`,
    days: [
      {
        day: 1,
        theme: "Arrivée & Immersion locale",
        morning: { activity: "Installation à l'hébergement & café de bienvenue", place: "Centre-ville", tip: "Demandez à votre hôte ses 2 adresses secrètes préférées." },
        afternoon: { activity: "Balade d'orientation et repérage", place: "Quartier historique", tip: "Perdez-vous volontairement dans les ruelles pour vous imprégner de l'ambiance." },
        evening: { activity: "Dîner de spécialités locales", place: "Taverne traditionnelle", tip: "Évitez les restaurants avec des rabatteurs ou des menus traduits en 5 langues." }
      },
      {
        day: 2,
        theme: "Incontournables & Culture",
        morning: { activity: "Visite du monument principal de la ville", place: "Site historique", tip: "Réservez un billet coupe-file en ligne pour éviter l'attente." },
        afternoon: { activity: "Visite d'un marché local ou quartier d'artistes", place: "Marché central", tip: "Discutez avec les artisans locaux pour comprendre leur savoir-faire." },
        evening: { activity: "Coucher de soleil & verre en terrasse", place: "Point de vue panoramique", tip: "Prévoyez d'arriver 30 minutes avant l'heure du coucher de soleil." }
      },
      {
        day: 3,
        theme: "Trésors cachés & Départ",
        morning: { activity: "Exploration hors des sentiers battus", place: "Quartier alternatif", tip: "Louez un vélo ou trottinette pour couvrir plus de terrain." },
        afternoon: { activity: "Dernier shopping et souvenirs authentiques", place: "Boutiques locales", tip: "Achetez de l'artisanat ou des spécialités culinaires à rapporter." },
        evening: { activity: "Dernier repas de célébration", place: "Restaurant coup de coeur", tip: "Portez un toast à votre magnifique voyage et à vos prochaines aventures !" }
      }
    ],
    budget_estimate: "120€ - 200€ par personne",
    best_tips: [
      "Apprenez à dire 'Bonjour' et 'Merci' dans la langue locale, cela ouvre toutes les portes.",
      "Téléchargez la carte de la ville hors-ligne sur Google Maps avant de partir.",
      "Privilégiez la marche et les transports en commun pour vivre comme un local."
    ]
  };
}

export async function POST(req: NextRequest) {
  try {
    const { destination, dates, profiles } = await req.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Return a beautiful localized mock itinerary immediately if key is missing
      const mockData = getFallbackItinerary(destination);
      return NextResponse.json(mockData);
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1500,
        system: `Tu es un expert en voyages. Génère un itinéraire de voyage collaboratif en JSON uniquement, sans markdown ni backticks.
Format exact attendu (respecte scrupuleusement la casse et les clés):
{
  "title": "string",
  "days": [
    {
      "day": 1,
      "theme": "string",
      "morning": {"activity": "string", "place": "string", "tip": "string"},
      "afternoon": {"activity": "string", "place": "string", "tip": "string"},
      "evening": {"activity": "string", "place": "string", "tip": "string"}
    }
  ],
  "budget_estimate": "string",
  "best_tips": ["string", "string", "string"]
}`,
        messages: [{
          role: "user",
          content: `Destination: ${destination}, Dates: ${dates}, Profils voyageurs: ${profiles}. Génère un itinéraire de 3 jours adapté aux profils.`
        }]
      })
    });

    if (!response.ok) {
      console.warn("Anthropic API returned status: " + response.status + ". Falling back to mock itinerary.");
      return NextResponse.json(getFallbackItinerary(destination));
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || "{}";
    
    const clean = text.replace(/```json|```/g, "").trim();
    const itinerary = JSON.parse(clean);
    return NextResponse.json(itinerary);
  } catch (error) {
    console.error("Error in itinerary API:", error);
    try {
      // In case of parsing error or network error, fallback gracefully
      const body = await req.clone().json();
      return NextResponse.json(getFallbackItinerary(body.destination));
    } catch {
      return NextResponse.json(getFallbackItinerary("Marrakech"));
    }
  }
}
