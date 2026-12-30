// carta.js - Carta y pedidos de Barra El Helipuerto (sin servidor)
(function () {
  "use strict";

  // ==================== CONFIGURACIÓN (editar aquí) ====================
  // Número de WhatsApp: 54 + 9 + código de área + número (sin +, sin espacios, sin 15)
  const WHATSAPP_NUMERO = "5493446568421";
  // Alias de transferencia
  const ALIAS = "tahielguardia";

  // ==================== ESTADO ====================
  const productos = cargarProductos();
  const carrito = new Map(); // id -> cantidad

  const $ = (id) => document.getElementById(id);
  const pesos = (n) => "$" + n.toLocaleString("es-AR");
  const buscar = (id) => productos.find((p) => p.id === id);
  const foto = (p) => p.imagenDataURL || `imagenes/${p.imagen}`;
  const totalCantidad = () => [...carrito.values()].reduce((a, b) => a + b, 0);
  const totalMonto = () => [...carrito].reduce((s, [id, n]) => s + buscar(id).precio * n, 0);

  function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }

  // Si una parte falla, el resto de la página sigue andando
  function seguro(fn) {
    try { fn(); } catch (e) { console.warn(`[${fn.name}]`, e); }
  }

  // ==================== EDAD Y ATERRIZAJE ====================
  function iniciarEdad() {
    const edad = $("edad"), pagina = $("pagina"), pista = $("aterrizaje");
    const aterrizar = () => {
      pista.classList.remove("espera");
      pista.classList.add("aterriza");
    };
    let confirmado = false;
    try { confirmado = sessionStorage.getItem("mayor") === "1"; } catch {}
    if (confirmado) { edad.hidden = true; aterrizar(); return; }

    pagina.inert = true;
    pista.classList.add("espera");
    $("edad-si").addEventListener("click", () => {
      try { sessionStorage.setItem("mayor", "1"); } catch {}
      edad.classList.add("sale");
      pagina.inert = false;
      setTimeout(() => { edad.hidden = true; }, 500);
      aterrizar();
    });
    const alternar = (rechazo) => {
      $("edad-pregunta").hidden = rechazo;
      $("edad-rechazo").hidden = !rechazo;
      $(rechazo ? "edad-volver" : "edad-si").focus();
    };
    $("edad-no").addEventListener("click", () => alternar(true));
    $("edad-volver").addEventListener("click", () => alternar(false));
  }

  // ==================== CARTA ====================
  function sumador(p) {
    const nombre = escapar(p.nombre);
    return `<div class="sumador vacio" data-id="${escapar(p.id)}">
      <button type="button" class="menos" aria-label="Quitar ${nombre}">−</button>
      <span class="n">0</span>
      <button type="button" class="mas" aria-label="Agregar ${nombre}">+</button>
    </div>`;
  }

  function dibujarCarta() {
    const grupos = new Map();
    productos.forEach((p) => {
      if (!grupos.has(p.categoria)) grupos.set(p.categoria, []);
      grupos.get(p.categoria).push(p);
    });

    let estantes = "", enlaces = "", i = 0;
    grupos.forEach((lista, categoria) => {
      const id = `categoria-${++i}`;
      const columnas = lista.length <= 5 ? lista.length : Math.min(5, Math.ceil(lista.length / 2));
      enlaces += `<a href="#${id}">${escapar(categoria)}</a>`;
      estantes += `<section class="estante apagado" id="${id}" aria-labelledby="${id}-t">
        <h2 id="${id}-t">${escapar(categoria)}</h2>
        <ul class="tabla" style="--col-ancha:${columnas}">${lista.map((p) => `
          <li class="producto">
            <div class="vitrina"><img src="${escapar(foto(p))}" alt="${escapar(p.nombre)}"${i > 1 ? ' loading="lazy"' : ""}></div>
            <div class="etiqueta">
              <h3>${escapar(p.nombre)}</h3>
              ${p.descripcion ? `<p>${escapar(p.descripcion)}</p>` : ""}
              <div class="compra"><span class="precio">${pesos(p.precio)}</span>${sumador(p)}</div>
            </div>
          </li>`).join("")}
        </ul>
      </section>`;
    });
    $("carta").innerHTML = estantes;
    $("categorias").innerHTML = enlaces;

    $("carta").querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        const aviso = document.createElement("span");
        aviso.className = "sin-foto";
        aviso.textContent = "Foto no disponible";
        img.replaceWith(aviso);
      });
    });
  }

  // Los estantes se encienden al llegar, y el menú marca la categoría actual
  function iniciarEstantes() {
    const estantes = [...document.querySelectorAll(".estante")];
    const prender = (e) => e.classList.remove("apagado");
    if (!("IntersectionObserver" in window)) { estantes.forEach(prender); return; }

    const luces = new IntersectionObserver((entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) { prender(e.target); luces.unobserve(e.target); }
    }), { threshold: 0.01, rootMargin: "0px 0px -18% 0px" });
    estantes.forEach((e) => luces.observe(e));

    const menu = $("categorias");
    const actual = new IntersectionObserver((entradas) => entradas.forEach((e) => {
      const enlace = menu.querySelector(`[href="#${e.target.id}"]`);
      if (!e.isIntersecting) { enlace.removeAttribute("aria-current"); return; }
      enlace.setAttribute("aria-current", "true");
      menu.scrollTo({ left: enlace.offsetLeft - 24, behavior: "smooth" });
    }), { rootMargin: "-30% 0px -69% 0px" });
    estantes.forEach((e) => actual.observe(e));
  }

  // ==================== PEDIDO ====================
  function cambiar(id, diferencia) {
    const p = buscar(id);
    const n = Math.max(0, (carrito.get(id) || 0) + diferencia);
    if (n) carrito.set(id, n); else carrito.delete(id);
    dibujarPedido();
    $("anuncio").textContent = `${p.nombre}: ${n}. Total ${pesos(totalMonto())}`;
  }

  function actualizarSumadores() {
    document.querySelectorAll(".sumador").forEach((s) => {
      const n = carrito.get(s.dataset.id) || 0;
      s.classList.toggle("vacio", n === 0);
      s.querySelector(".n").textContent = n;
    });
  }

  function dibujarPedido() {
    const lista = $("renglones");
    // Se agregan o quitan renglones sin rehacer los demás, para no perder el foco
    [...lista.children].forEach((li) => { if (!carrito.has(li.dataset.renglon)) li.remove(); });
    carrito.forEach((n, id) => {
      const p = buscar(id);
      let li = lista.querySelector(`[data-renglon="${CSS.escape(id)}"]`);
      if (!li) {
        li = document.createElement("li");
        li.className = "renglon";
        li.dataset.renglon = id;
        li.innerHTML = `<div class="mini"><img src="${escapar(foto(p))}" alt=""></div>
          <div><strong>${escapar(p.nombre)}</strong><span class="sub"></span></div>${sumador(p)}`;
        lista.append(li);
      }
      li.querySelector(".sub").textContent = pesos(p.precio * n);
    });
    if (!carrito.size) lista.innerHTML = '<li class="vacio-texto">Todavía no elegiste nada. Tocá Agregar en la carta para sumar algo.</li>';

    const cantidad = totalCantidad(), monto = pesos(totalMonto());
    $("pedido-total").textContent = monto;
    $("barra-total").textContent = monto;
    $("barra-cantidad").textContent = cantidad;
    $("ver-pedido").hidden = cantidad === 0;
    $("ir-a-datos").disabled = cantidad === 0;
    actualizarSumadores();
  }

  function mostrarPaso(paso) {
    ["lista", "datos", "enviado"].forEach((p) => { $(`paso-${p}`).hidden = p !== paso; });
    $("pedido-titulo").textContent = { lista: "Tu pedido", datos: "Tus datos", enviado: "Falta un paso" }[paso];
  }

  function mensajeWhatsApp() {
    const valor = (id) => $(id).value.trim();
    const renglones = [...carrito].map(([id, n]) => {
      const p = buscar(id);
      return `- ${p.nombre} x${n} = ${pesos(p.precio * n)}`;
    });
    return [
      "Hola, quiero hacer un pedido en *Barra El Helipuerto*.",
      "",
      "*Datos del cliente:*",
      `- Nombre: ${valor("input-nombre")}`,
      `- Teléfono: ${valor("input-telefono")}`,
      `- Mesa / Retiro: ${valor("input-mesa")}`,
      "",
      "*Pedido:*",
      ...renglones,
      "",
      `*Total: ${pesos(totalMonto())} ARS*`,
      "",
      `*Pago:* transferencia al alias *${ALIAS}* o en la barra.`,
    ].join("\n");
  }

  function iniciarPedido() {
    const dialogo = $("pedido");
    $("alias-pago").textContent = ALIAS;

    document.addEventListener("click", (e) => {
      const boton = e.target.closest(".sumador button");
      if (boton) cambiar(boton.parentElement.dataset.id, boton.classList.contains("mas") ? 1 : -1);
    });

    $("ver-pedido").addEventListener("click", () => { mostrarPaso("lista"); dialogo.showModal(); });
    $("pedido-cerrar").addEventListener("click", () => dialogo.close());
    dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
    $("ir-a-datos").addEventListener("click", () => { mostrarPaso("datos"); $("input-nombre").focus(); });
    $("volver-a-lista").addEventListener("click", () => mostrarPaso("lista"));

    $("paso-datos").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!carrito.size) { mostrarPaso("lista"); return; }
      const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensajeWhatsApp())}`;
      $("reabrir-whatsapp").href = url;
      mostrarPaso("enviado");
      window.open(url, "_blank");
    });

    // El pedido se conserva hasta que el cliente confirma que envió el mensaje
    $("pedido-enviado").addEventListener("click", () => {
      carrito.clear();
      dibujarPedido();
      $("paso-datos").reset();
      dialogo.close();
    });
  }

  // ==================== INICIO ====================
  [iniciarEdad, dibujarCarta, iniciarEstantes, iniciarPedido, dibujarPedido].forEach(seguro);
})();
