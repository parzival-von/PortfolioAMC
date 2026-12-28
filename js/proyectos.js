// Esperar a que i18next esté disponible antes de definir proyectosPorTema
function getProyectosPorTema() {
  return {
    "interactivos": [
      // El primero de cada lista es el que se ve al abrir la categoría
      {
        "id": "ajedrez-dune", // ancla: ar.html#ajedrez-dune
        "titulo": i18next.t('projects.ajedrezDune.title'),
        "descripcion": i18next.t('projects.ajedrezDune.desc'),
        "programas": [
          "Unity",
          "C#",
          "Maya"
        ],
        "enlace": "https://github.com/parzival-von/ProyectoAjedrez",
        "enlaceTexto": i18next.t('ar.linkGithub'),
        "media": {
          "imagenes": [
            "img/ajedrezDune/Escenario.webp",
            "img/ajedrezDune/Ajedrez2.webp"
          ],
          "video": "https://asiercorona.es/video/AsierAjedrezRender_10001_1.mp4", "poster": "img/ajedrezDune/Ajedrez2.webp" // De momento desde IONOS (57 MB, fuera de git)
        }
      },
      {
        "id": "castellemotion", // ancla: ar.html#castellemotion
        "titulo": i18next.t('projects.castellEmotion.title'),
        "descripcion": i18next.t('projects.castellEmotion.desc'),
        "programas": ["Unity", "C#", "Blender", "Maya"],
        "enlace": "https://github.com/parzival-von/CastellEmotionBuild",
        "enlaceTexto": i18next.t('ar.linkGithub'),
        "enlacesSecundarios": [
          { "url": "https://vimeo.com/1102987972", "texto": i18next.t('projects.castellEmotion.gameplayLink') },
          { "url": "https://ddd.uab.cat/pub/tfg/2024/303715/TFG_MartinezCorona_Asier.pdf", "texto": i18next.t('projects.castellEmotion.secondaryLink') }
        ],
        "media": {
          "imagenes": [
            "img/castellEmotion/castellEmotion1.webp",
            "img/castellEmotion/castellEmotion2.webp",
            "img/castellEmotion/castellEmotion3.webp"
          ],
          "vimeo": "1102987995", // Vídeo promocional en Vimeo (reproductor incrustado)
          "video": "" // Sustituido por Vimeo. El mp4 antiguo sigue en IONOS: https://asiercorona.es/video/castellEmotionVideo.mp4
        }
      },
      {
        "id": "orbitails", // ancla: ar.html#orbitails
        "titulo": i18next.t('projects.orbitails.title'),
        "descripcion": i18next.t('projects.orbitails.desc'),
        "programas": [
          "Unity",
          "C#",
          "Blender"
        ],
        "enlace": "https://github.com/Videogamo/IOD_OrbiTails",
        "enlaceTexto": i18next.t('ar.linkGithub'),
        "media": {
          "imagenes": [
            "img/orbiTails/orbitails1.webp",
            "img/orbiTails/orbitails2.png",
            "img/orbiTails/orbitails3.png",
            "img/orbiTails/orbitails4.png"
          ]
        }
      }
    ],
    "web": [
      {
        "id": "fotografs-castellers", // ancla: ar.html#fotografs-castellers
        "titulo": i18next.t('projects.fotografs.title'),
        "descripcion": i18next.t('projects.fotografs.desc'),
        "programas": ["WordPress"],
        "enlace": "https://asiercorona.es/wordpress14/",
        "enlaceTexto": i18next.t('ar.linkWeb'),
        "media": {
          "imagenes": ["img/webFotografs/fotografsCastellers.webp"]
        }
      },
      {
        "id": "galactic-assault", // ancla: ar.html#galactic-assault
        "titulo": i18next.t('projects.galactic.title'),
        "descripcion": i18next.t('projects.galactic.desc'),
        "programas": [
          "HTML5",
          "CSS3",
          "JavaScript",
          "Vercel",
          "ChatGPT",
          "DALL·E",
          "AIVA",
          "Ideogram.ai",
          "MyEdit"
        ],
        "enlace": "https://galactic-assault.vercel.app",
        "enlaceTexto": i18next.t('ar.linkGame'),
        "media": {
          "imagenes": ["img/galacticAssault/galacticAssault.webp"]
        }
      },
      {
        "id": "notion-app", // ancla: ar.html#notion-app
        "titulo": i18next.t('projects.notion.title'),
        "descripcion": i18next.t('projects.notion.desc'),
        "programas": [
          "Vue.js",
          "TailwindCSS",
          "TypeScript",
          "Vite"
        ],
        "enlace": "https://notionappasier.netlify.app/",
        "enlaceTexto": i18next.t('ar.linkWeb'),
        "media": {
          "imagenes": ["img/notionApp/notionApp.webp"]
        }
      }
    ],
    "fabricacion": [
      {
        "id": "lampara-modular", // ancla: ar.html#lampara-modular
        "titulo": i18next.t('projects.lampara.title'),
        "descripcion": i18next.t('projects.lampara.desc'),
        "programas": [
          "Fusion 360",
          "Rhinoceros",
          "Impresión 3D"
        ],
        "enlace": "/img/lamparaModular/memoriaLamparaModular.pdf",
        "enlaceTexto": i18next.t('ar.linkPdf'),
        "media": {
          "imagenes": [
            "img/lamparaModular/Lampara_componentes.png",
            "img/lamparaModular/PlanoLampara1.jpg",
            "img/lamparaModular/PlanoLampara2.jpg"
          ]
        }
      },
      {
        "id": "mito-ia", // ancla: ar.html#mito-ia
        "titulo": i18next.t('projects.mitoia.title'),
        "descripcion": i18next.t('projects.mitoia.desc'),
        "programas": [
          "Arduino",
          "Rhinoceros",
          "Grasshopper",
          "JavaScript",
          "p5.js",
          "Impresión 3D",
          "CNC"
        ],
        // No hay enlace disponible para este proyecto
        "enlace": "",
        "media": {
          "imagenes": [
            "img/mitoIA/mitoIA2.jpeg",
            "img/mitoIA/mitoIA1.jpeg"
          ],
          "video": "https://asiercorona.es/img/mitoIA/mitoIA.mp4", "poster": "img/mitoIA/mitoIA1.jpeg" // De momento desde IONOS (32 MB, fuera de git)
        }
      }
    ],
    "fotografia": [
      {
        "id": "instagram", // ancla: ar.html#instagram
        "titulo": i18next.t('projects.instagram.title'),
        "descripcion": i18next.t('projects.instagram.desc'),
        "programas": ["Lightroom", "Photoshop"],
        "enlace": "https://instagram.com/ottermarc",
        "enlaceTexto": i18next.t('ar.linkInstagram'),
        "media": {
          "imagenes": [],
          "video": ""
        },
        "instagramFeed": true
      }
    ]
  };
}
// Modelos 3D de los proyectos. Para añadir uno: el .glb en assets/models/, su miniatura en
// img/modelos/, sus textos en locales/*/translation.json (models.*) y una entrada aquí.
//   camara: ángulo horizontal, vertical y distancia iniciales (camera-orbit de model-viewer)
//   proyecto: id del proyecto en el que sale (delante de sus fotos y vídeos)
function getModelos3D() {
  return [
    { "id": "ajedrez", "src": "assets/models/ajedrez-dune.glb", "camara": "40deg 62deg 85%", "proyecto": "ajedrez-dune" },
    { "id": "piezas", "src": "assets/models/ajedrez-piezas.glb", "camara": "20deg 72deg 80%", "proyecto": "ajedrez-dune" },
    { "id": "piggy", "src": "assets/models/orbitails-piggy.glb", "camara": "20deg 80deg 108%", "proyecto": "orbitails" },
    { "id": "recursos", "src": "assets/models/orbitails-recursos.glb", "camara": "15deg 68deg 90%", "proyecto": "orbitails" },
    { "id": "tapa", "src": "assets/models/mito-ia-tapa.glb", "camara": "-65deg 42deg 100%", "proyecto": "mito-ia" }
  ].map(function (m) {
    m.nombre = i18next.t('models.' + m.id + '.title');
    m.descripcion = i18next.t('models.' + m.id + '.desc');
    m.miniatura = 'img/modelos/' + m.id + '.webp';
    return m;
  });
}
window.getProyectosPorTema = getProyectosPorTema;
let proyectosPorTema;
function setProyectosPorTema() {
  window.proyectosPorTema = proyectosPorTema = getProyectosPorTema();
  window.modelos3D = getModelos3D();
}
if (window.i18next) {
  if (i18next.isInitialized) {
    setProyectosPorTema();
  }
  i18next.on('initialized', setProyectosPorTema);
  i18next.on('languageChanged', setProyectosPorTema);
} else {
  setProyectosPorTema();
}