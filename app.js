const form = document.getElementById("quote-form");
const results = document.getElementById("results");
const resetBtn = document.getElementById("reset-btn");

const baseOffers = [
  {
    name: "NovaProtect",
    highlight: "Meilleur prix",
    strengths: ["Franchise flexible", "Espace client 24/7", "Assistance incluse"],
  },
  {
    name: "Horizon Plus",
    highlight: "Équilibre",
    strengths: ["Couverture étendue", "Bonus fidélité", "Réseau partenaires"],
  },
  {
    name: "Aura Premium",
    highlight: "Protection renforcée",
    strengths: ["Options premium", "Service concierge", "Plafonds élevés"],
  },
];

const coverageMultipliers = {
  essentiel: 0.92,
  confort: 1.05,
  premium: 1.2,
};

const typeBase = {
  auto: 32,
  habitation: 22,
  sante: 28,
};

function formatCurrency(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function calculateQuotes(data) {
  const ageFactor = data.age < 25 ? 1.25 : data.age > 55 ? 1.15 : 1;
  const deductibleFactor = Math.max(0.7, 1 - data.deductible / 1500);
  const addonFactor = 1 + data.addons.length * 0.04;
  const coverageFactor = coverageMultipliers[data.coverage] || 1;
  const base = typeBase[data.type] || 25;

  return baseOffers.map((offer, index) => {
    const tierFactor = 1 + index * 0.08;
    const monthly =
      base * ageFactor * deductibleFactor * addonFactor * coverageFactor * tierFactor;
    return {
      ...offer,
      monthly: Math.round(monthly * 100) / 100,
      annual: Math.round(monthly * 12 * 100) / 100,
    };
  });
}

function renderOffers(offers) {
  results.innerHTML = "";
  offers.forEach((offer) => {
    const card = document.createElement("article");
    card.className = "offer";
    card.innerHTML = `
      <div class="offer-header">
        <h3>${offer.name}</h3>
        <span class="badge">${offer.highlight}</span>
      </div>
      <div class="price">${formatCurrency(offer.monthly)} / mois</div>
      <ul>
        <li>Annuel: ${formatCurrency(offer.annual)}</li>
        ${offer.strengths.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    `;
    results.appendChild(card);
  });
}

function getFormData() {
  const formData = new FormData(form);
  return {
    type: formData.get("insurance-type"),
    age: Number(formData.get("age")),
    coverage: formData.get("coverage"),
    deductible: Number(formData.get("deductible")),
    addons: formData.getAll("addons"),
  };
}

function updateResults() {
  const data = getFormData();
  const offers = calculateQuotes(data);
  renderOffers(offers);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateResults();
});

resetBtn.addEventListener("click", () => {
  form.reset();
  updateResults();
});

updateResults();
