// productos.js
// Archivo único y fácil de editar con los tragos, precios, nombres de fotos.
// IMPORTANTE: todos los precios son EJEMPLO, no son precios reales.
// Las fotos deben ir en la carpeta imagenes/ con el nombre indicado en "imagen".
// El orden de las categorías en este archivo define el orden en que aparecen en la carta.

const PRODUCTOS = [
  // ---------- Consumición (primera) ----------
  { id: "vodka", nombre: "Vodka", descripcion: "Vaso de vodka con speed", precio: 12000, categoria: "Consumición", imagen: "vodka.webp" },
  { id: "fernet-coca", nombre: "Fernet con Coca", descripcion: "Vaso de fernet branca.", precio: 12000, categoria: "Consumición", imagen: "fernet.webp" },

  // ---------- Combos ----------
  { id: "combo-branca", nombre: "Branca + 1 Coca", descripcion: "", precio: 55000, categoria: "Combos", imagen: "combo-branca.webp" },
  { id: "combo-sky-jugo", nombre: "Skyy + 1 jugo", descripcion: "", precio: 50000, categoria: "Combos", imagen: "combo-sky-jugo.webp" },
  { id: "combo-sky-speed", nombre: "Skyy + 5 Speed", descripcion: "", precio: 55000, categoria: "Combos", imagen: "combo-sky-speed.webp" },
  { id: "combo-gin", nombre: "Gin + tónica", descripcion: "", precio: 40000, categoria: "Combos", imagen: "combo-gin.webp" },
  { id: "combo-absolut", nombre: "Absolut + 5 Speed", descripcion: "", precio: 70000, categoria: "Combos", imagen: "combo-absolut.webp" },
  { id: "combo-jagger", nombre: "Jäger + 5 Red Bull", descripcion: "", precio: 75000, categoria: "Combos", imagen: "combo-jagger.webp" },
  { id: "combo-red-label", nombre: "Red Label + 5 Red Bull", descripcion: "", precio: 75000, categoria: "Combos", imagen: "combo-red-label.webp" },
  

  // ---------- Champagne & Espumantes ----------
  { id: "baron-b", nombre: "Barón B", descripcion: "", precio: 70000, categoria: "Champagne & Espumantes", imagen: "baron-b.webp" },
  { id: "chandon", nombre: "Chandon", descripcion: "", precio: 35000, categoria: "Champagne & Espumantes", imagen: "chandon.webp" },
  { id: "mumm-navarro", nombre: "Mumm / Navarro", descripcion: "", precio: 24000, categoria: "Champagne & Espumantes", imagen: "mumm-navarro.webp" },
  { id: "novecento", nombre: "Novecento", descripcion: "", precio: 15000, categoria: "Champagne & Espumantes", imagen: "novecento.webp" },
  { id: "cosecha", nombre: "Cosecha", descripcion: "", precio: 15000, categoria: "Champagne & Espumantes", imagen: "cosecha.webp" },

  // ---------- Sin alcohol ----------
  { id: "speed", nombre: "Speed", descripcion: "", precio: 4000, categoria: "Sin alcohol", imagen: "speed.webp" },
  { id: "agua", nombre: "Agua", descripcion: "", precio: 3000, categoria: "Sin alcohol", imagen: "agua.webp" },

  // ---------- Cervezas (última) ----------
  { id: "budweiser", nombre: "Budweiser", descripcion: "", precio: 6000, categoria: "Cervezas", imagen: "budweiser.webp" },
  { id: "andes", nombre: "Andes", descripcion: "", precio: 7000, categoria: "Cervezas", imagen: "andes.webp" },
  { id: "corona", nombre: "Corona", descripcion: "", precio: 8000, categoria: "Cervezas", imagen: "corona.webp" }
];
