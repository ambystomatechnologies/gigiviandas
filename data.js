/* ==========================================================================
   GIGI VIANDAS — Catálogo, Planes, Menú Semanal y Configuración
   San Carlos de Bariloche, Patagonia Argentina
   ========================================================================== */

window.GIGI_DATA = {
  business: {
    name: "Gigi Viandas",
    subtitle: "by El Chúcaro",
    legal: "JAL Servicios Gastronómicos SAS",
    city: "San Carlos de Bariloche, Patagonia Argentina",
    locationNote: "A metros de la Catedral de Bariloche",
    instagram: "gigiviandasbrc",
    instagramUrl: "https://www.instagram.com/gigiviandasbrc/",
    whatsappDisplay: "11 5574-0073",
    whatsappRaw: "5491155740073",
    aliasDemo: "gigi.viandas.brc",
    freeShippingThreshold: 45000,
    transferDiscountRate: 0.05,
    coupons: {
      GIGI10: { rate: 0.10, label: "10% OFF Bienvenida" },
      BARILOCHE: { rate: 0.15, label: "15% OFF Vecinos BRC" }
    }
  },

  deliveryZones: [
    { id: "centro", label: "Centro / A metros de Catedral", fee: 1800, eta: "30–45 min" },
    { id: "km1-6", label: "Av. Bustillo / Pioneros (Km 1 a 6)", fee: 2500, eta: "40–55 min" },
    { id: "km7-12", label: "Km 7 a Km 12 / Zona Sur", fee: 3200, eta: "50–70 min" }
  ],

  categories: [
    { id: "todos", label: "Todos", icon: "utensils" },
    { id: "clasicos", label: "Clásicos Caseros", icon: "flame" },
    { id: "fit", label: "Fit & Proteico", icon: "dumbbell" },
    { id: "descenso", label: "Livianos & Descenso", icon: "leaf" },
    { id: "vegetariano", label: "Vegetariano", icon: "sprout" },
    { id: "sandwiches", label: "Burgers & Sándwiches", icon: "sandwich" }
  ],

  dietFilters: [
    { id: "sintacc", label: "Sin TACC" },
    { id: "sinsal", label: "Opción Sin Sal" },
    { id: "proteico", label: "Alto en Proteínas" },
    { id: "vegetariano", label: "Vegetariano" }
  ],

  specialPrepOptions: [
    { id: "estandar", label: "Receta casera tradicional", extra: 0, note: "Sazón equilibrada y artesanal" },
    { id: "sintacc", label: "Preparación Sin TACC (Celíacos)", extra: 0, note: "Elaborada con protocolos cuidados" },
    { id: "sinsal", label: "Sin sal ni condimentos fuertes", extra: 0, note: "Ideal cuidado cardiovascular / suave" },
    { id: "extraprot", label: "Extra porción de proteína (+80g)", extra: 2200, note: "Ideal planes deportivos" }
  ],

  sideOptions: [
    { id: "chef", label: "Guarnición original del plato", extra: 0 },
    { id: "ensalada", label: "Cambiar por mix de verdes y cherry", extra: 0 },
    { id: "calabaza", label: "Cambiar por puré de calabaza asada", extra: 0 },
    { id: "arroz", label: "Cambiar por arroz integral y semillas", extra: 0 }
  ],

  dishes: [
    {
      id: "pollo-crema",
      name: "Pollo a la Crema con Papas y Verduras",
      shortDesc: "Suprema en cubos tiernos con salsa crema suave a las finas hierbas, papas doradas y arvejas.",
      fullDesc: "Una de nuestras especialidades más pedidas. Elaborado al momento con pechuga fresca, crema liviana de hierbas, papines al natural y vegetales de estación. Porción generosa de 480g.",
      price: 11500,
      oldPrice: null,
      category: "clasicos",
      image: "./assets/dish-pollo-crema.jpg",
      badge: "Más pedido",
      badgeType: "rose",
      kcal: 540,
      protein: 42,
      weight: "480g",
      tags: ["sintacc", "sinsal", "proteico"],
      dayOfWeek: "lunes"
    },
    {
      id: "pastas-bolognesa",
      name: "Pastas Caseras con Salsa Bolognesa",
      shortDesc: "Pasta artesanal al dente con abundante bolognesa de carne magra cocida a fuego lento.",
      fullDesc: "Clásico reconfortante hecho como en casa. Salsa bolognesa de tomates frescos y carne magra picada a cuchillo, con toque de albahaca y perejil. Disponible con pasta sin TACC a pedido.",
      price: 10800,
      oldPrice: null,
      category: "clasicos",
      image: "./assets/dish-pastas-bolognesa.jpg",
      badge: "Casero",
      badgeType: "amber",
      kcal: 590,
      protein: 34,
      weight: "500g",
      tags: ["sintacc", "sinsal"],
      dayOfWeek: "martes"
    },
    {
      id: "estofado-portuguesa",
      name: "Estofado a la Portuguesa con Papas al Natural",
      shortDesc: "Carne braseada súper tierna en salsa de tomates, morrones dulces y cebollas con papas al natural.",
      fullDesc: "Cocción lenta durante horas para lograr una carne que se deshace. Acompañado con papas al natural espolvoreadas con perejil fresco. Naturalmente libre de gluten.",
      price: 12200,
      oldPrice: null,
      category: "clasicos",
      image: "./assets/dish-estofado-portuguesa.jpg",
      badge: "Especialidad",
      badgeType: "rose",
      kcal: 560,
      protein: 44,
      weight: "500g",
      tags: ["sintacc", "sinsal", "proteico"],
      dayOfWeek: "miercoles"
    },
    {
      id: "guiso-montanes",
      name: "Guiso Montañés Patagónico",
      shortDesc: "El favorito de Bariloche: carne tierna, lentejas, calabaza, zanahoria y hierbas serranas.",
      fullDesc: "Pensado para los días frescos de la cordillera. Guiso nutritivo, sabroso y súper abundante con legumbres seleccionadas, vegetales frescos y carne magra en trozos.",
      price: 11900,
      oldPrice: null,
      category: "clasicos",
      image: "./assets/dish-guiso-montanes.jpg",
      badge: "Clásico BRC",
      badgeType: "amber",
      kcal: 580,
      protein: 38,
      weight: "520g",
      tags: ["sintacc", "sinsal", "proteico"],
      dayOfWeek: "jueves"
    },
    {
      id: "albondigas-pure",
      name: "Albóndigas Caseras con Puré Cremoso",
      shortDesc: "Albóndigas artesanales de carne magra en salsa fileto suave con puré de papas bien cremoso.",
      fullDesc: "Elaboradas a mano todos los días, sin conservantes. Acompañadas de un puré suave de papas naturales con un toque de nuez moscada. Ideal para grandes y chicos.",
      price: 11200,
      oldPrice: null,
      category: "clasicos",
      image: "./assets/dish-albondigas-pure.jpg",
      badge: "Favorito",
      badgeType: "rose",
      kcal: 550,
      protein: 36,
      weight: "480g",
      tags: ["sinsal", "proteico"],
      dayOfWeek: "viernes"
    },
    {
      id: "fit-pollo-quinoa",
      name: "Pechuga Grillada con Quinoa, Calabaza y Brócoli",
      shortDesc: "Vianda deportiva de alto aporte proteico con carbohidratos complejos y vegetales al vapor.",
      fullDesc: "Diseñada con criterio de nutrición deportiva. Pechuga marinada al limón y romero, quinoa tricolor esponjosa, cubos de calabaza asada y arbolitos de brócoli crujientes.",
      price: 11800,
      oldPrice: null,
      category: "fit",
      image: "./assets/dish-fit-pollo-quinoa.jpg",
      badge: "48g Proteína",
      badgeType: "green",
      kcal: 460,
      protein: 48,
      weight: "460g",
      tags: ["sintacc", "sinsal", "proteico"]
    },
    {
      id: "trucha-vegetales",
      name: "Trucha Patagónica con Vegetales Asados",
      shortDesc: "Filete fresco a la plancha con limón y eneldo, junto a zucchini, cherrys y batata asada.",
      fullDesc: "Sabor patagónico saludable y liviano. Rica en Omega-3, perfecta para planes de descenso de peso o alimentación balanceada. Elaboración fresca a pedido.",
      price: 14500,
      oldPrice: null,
      category: "fit",
      image: "./assets/dish-trucha-vegetales.jpg",
      badge: "Premium BRC",
      badgeType: "green",
      kcal: 430,
      protein: 44,
      weight: "440g",
      tags: ["sintacc", "sinsal", "proteico"]
    },
    {
      id: "bowl-proteico",
      name: "Bowl Proteico de Carne Magra, Batata y Palta",
      shortDesc: "Tiras de lomo magro sellado, batata horneada, palta fresca, cherrys y hojas verdes.",
      fullDesc: "Energía limpia y saciedad prolongada. Combinación balanceada de proteínas magras, grasas saludables de la palta y batata caramelizada al horno sin fritura.",
      price: 12400,
      oldPrice: null,
      category: "descenso",
      image: "./assets/dish-bowl-proteico.jpg",
      badge: "Plan Fit",
      badgeType: "green",
      kcal: 450,
      protein: 45,
      weight: "450g",
      tags: ["sintacc", "sinsal", "proteico"]
    },
    {
      id: "wok-vegetariano",
      name: "Wok de Vegetales, Tofu Dorado y Arroz Integral",
      shortDesc: "Salteado crocante de vegetales de estación con tofu marinado, sésamo tostado y arroz integral.",
      fullDesc: "100% vegetariano, liviano y lleno de color. Salteado en aceite de oliva suave con brócoli, morrón, zanahoria, chauchas y cubos de tofu sellado.",
      price: 10200,
      oldPrice: null,
      category: "vegetariano",
      image: "./assets/dish-wok-vegetariano.jpg",
      badge: "100% Veggie",
      badgeType: "green",
      kcal: 410,
      protein: 24,
      weight: "460g",
      tags: ["sintacc", "sinsal", "vegetariano"]
    },
    {
      id: "tarta-espinaca",
      name: "Tarta Integral de Espinaca, Ricota y Calabaza",
      shortDesc: "Porción generosa de masa integral con semillas, relleno cremoso y ensalada fresca del día.",
      fullDesc: "Ideal para planes de descenso de peso y almuerzos livianos. Masa casera con harina integral, rellena de espinaca fresca, ricota magra y calabaza dulce.",
      price: 9900,
      oldPrice: null,
      category: "descenso",
      image: "./assets/dish-tarta-espinaca.jpg",
      badge: "Liviano",
      badgeType: "green",
      kcal: 390,
      protein: 22,
      weight: "420g",
      tags: ["sinsal", "vegetariano"]
    },
    {
      id: "hamburguesa-completa",
      name: "Hamburguesa Casera Completa con Papas al Horno",
      shortDesc: "Medallón 100% carne vacuna artesanal en pan brioche con queso, tomate, lechuga, huevo y papas.",
      fullDesc: "Nuestro clásico irresistible hecho con materia prima de calidad y papas rústicas doradas al horno (mucho más livianas que fritas). También opción sin pan / al plato.",
      price: 11500,
      oldPrice: null,
      category: "sandwiches",
      image: "./assets/dish-hamburguesa-completa.jpg",
      badge: "Artesanal",
      badgeType: "amber",
      kcal: 640,
      protein: 40,
      weight: "470g",
      tags: ["sinsal", "proteico"]
    },
    {
      id: "sandwich-especial",
      name: "Sándwich Especial de Pollo Grillado y Palta",
      shortDesc: "Pan artesanal con semillas, pechuga grillada, palta cremosa, tomates asados y rúcula fresca.",
      fullDesc: "Práctico, fresco y súper completo para llevar al trabajo o disfrutar al aire libre. Elaborado en el día con pan crujiente y aderezo suave de queso crema y ciboulette.",
      price: 9800,
      oldPrice: null,
      category: "sandwiches",
      image: "./assets/dish-sandwich-especial.jpg",
      badge: "Fresco del día",
      badgeType: "amber",
      kcal: 470,
      protein: 35,
      weight: "380g",
      tags: ["sinsal", "proteico"]
    }
  ],

  weeklySchedule: [
    { day: "Lunes", short: "Lun", dishId: "pollo-crema", alt: "Opción Veggie: Wok de vegetales y tofu" },
    { day: "Martes", short: "Mar", dishId: "pastas-bolognesa", alt: "Opción Fit: Pechuga grillada con quinoa" },
    { day: "Miércoles", short: "Mié", dishId: "estofado-portuguesa", alt: "Opción Liviana: Tarta integral de espinaca" },
    { day: "Jueves", short: "Jue", dishId: "guiso-montanes", alt: "Opción Fit: Trucha patagónica con vegetales" },
    { day: "Viernes", short: "Vie", dishId: "albondigas-pure", alt: "Opción Especial: Hamburguesa casera completa" }
  ],

  planProfiles: [
    { id: "clasico", label: "Clásico Casero Variado", desc: "Todos nuestros platos rotativos de la semana" },
    { id: "descenso", label: "Descenso de Peso", desc: "Porciones controladas con foco en nutrición deportiva" },
    { id: "deportivo", label: "Deportivo / Alto Proteico", desc: "Extra proteína y carbohidratos de calidad" },
    { id: "sintacc", label: "Menú Celíaco (Sin TACC)", desc: "100% adaptado sin trigo, avena, cebada ni centeno" },
    { id: "vegetariano", label: "Menú Vegetariano", desc: "Proteínas vegetales, legumbres, tartas y woks" },
    { id: "sinsal", label: "Sin Sal ni Condimentos", desc: "Sabor casero natural y suave" }
  ],

  plans: [
    {
      id: "plan-semanal",
      name: "Plan Semanal",
      count: 5,
      unitLabel: "5 viandas",
      price: 51500,
      regularPrice: 57500,
      perMeal: 10300,
      savings: "Ahorrás 10%",
      featured: false,
      tagline: "Ideal para probar y resolver tus almuerzos de lunes a viernes.",
      perks: [
        "5 viandas frescas elaboradas a pedido",
        "Menú rotativo distinto cada día",
        "Adaptable a Sin TACC, Sin Sal o Fit",
        "Envío GRATIS incluido en zona Centro"
      ]
    },
    {
      id: "plan-quincenal",
      name: "Plan Quincenal",
      count: 10,
      unitLabel: "10 viandas",
      price: 98000,
      regularPrice: 115000,
      perMeal: 9800,
      savings: "Ahorrás 15%",
      featured: true,
      badge: "Más elegido",
      tagline: "El favorito para despreocuparte dos semanas enteras con excelente precio.",
      perks: [
        "10 viandas caseras con +20 opciones rotativas",
        "Personalización completa según tus gustos",
        "Seguimiento para descenso de peso o deporte",
        "Envío GRATIS a domicilio en Bariloche"
      ]
    },
    {
      id: "plan-mensual",
      name: "Plan Mensual",
      count: 20,
      unitLabel: "20 viandas",
      price: 186000,
      regularPrice: 230000,
      perMeal: 9300,
      savings: "Ahorrás 20%",
      featured: false,
      tagline: "Vos vivís tranquila, nosotros cocinamos todo el mes por vos.",
      perks: [
        "20 viandas mensuales con máxima variedad",
        "Mejor precio por vianda garantizado",
        "Prioridad en entregas al mediodía",
        "Envío GRATIS en todas tus entregas"
      ]
    }
  ],

  specialties: [
    {
      title: "Menú Celíaco (Sin TACC)",
      desc: "Platos adaptados con ingredientes certificados y cuidados en cocina.",
      tone: "green",
      icon: "wheat-off"
    },
    {
      title: "Sin Sal ni Condimentos",
      desc: "Elaboración suave y natural pensada para cuidar tu salud todos los días.",
      tone: "sky",
      icon: "droplet"
    },
    {
      title: "Menú Vegetariano",
      desc: "Opciones creativas, coloridas y nutritivas con vegetales frescos de estación.",
      tone: "green",
      icon: "sprout"
    },
    {
      title: "Viandas Personalizadas",
      desc: "Armamos cada vianda como te guste: sin cebolla, menos salsa o cambio de guarnición.",
      tone: "amber",
      icon: "sparkles"
    },
    {
      title: "Descenso de Peso",
      desc: "Planes diseñados con conocimientos en nutrición deportiva para lograr tus objetivos.",
      tone: "rose",
      icon: "heart-pulse"
    },
    {
      title: "Alto Aporte Proteico",
      desc: "Porciones abundantes en proteínas magras para entrenar y rendir al máximo.",
      tone: "indigo",
      icon: "dumbbell"
    }
  ]
};
