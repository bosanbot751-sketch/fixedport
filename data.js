/* All editable content lives here. */
window.PORTFOLIO = {
  whatsapp: {
    number: "919344933766", // country code 91 + number
    message: "I came across your portfolio and really liked your work. I thought we could connect and explore the possibility of working together."
  },

  /* Lyrical videos / promotional trailers.
     title, movie and views are filled in automatically from YouTube.
     To override any of them, set the field, e.g. { id: "...", movie: "Movie Name", title: "Song - Lyrical Video", views: 1250000 } */
  lyrical: [
    { id: "yBUZg9KZx0I" },
    { id: "3-LdFLKdXRE" },
    { id: "HE6Ep5Qzvgs" },
    { id: "7th7SRWNAHs" },
    { id: "N5P5ngOBZcQ" },
    { id: "q_8nWSlQ7YM" },
    { id: "EFzXOHMsvYg" },
    { id: "MRc53kyCIqs" },
    { id: "kNINX6zQ39g" },
    { id: "ewgnYGk_i2o" },
    { id: "tGVVS6nMHy0" }
  ],

  /* 3D projects (no names shown) */
  threeD: [
    { type: "yt", id: "TjPYMqPyC9s" },
    { type: "video", src: "assets/video/gog.mp4", poster: "assets/video/gog-poster.jpg" }
  ],

  /* Movie projects */
  movies: [
    { img: "assets/img/hotspot.webp", thumb: "assets/img/hotspot-sm.webp", ar: "1170/893",
      name: "HOT SPOT", sub: "Movie credits: In Frame Title Animations", alt: false },
    { img: "assets/img/inframe.webp", thumb: "assets/img/inframe-sm.webp", ar: "1170/1140",
      name: "IN-FRAME TITLE ANIMATION", sub: "Worked on for Hot Spot", alt: true }
  ],

  /* Work flow: screens grouped by stage */
  stages: [
    { tool: "Photoshop", title: "Design", text: "Every title and poster starts in layers: brush lettering, cut-outs, halftone looks and parallax-ready artwork.",
      frames: [["work-01", "Brush title cut-out, layered for animation"], ["work-10", "Parallax poster with halftone layers"]] },
    { tool: "After Effects", title: "Track and Composite", text: "Footage is solved with the 3D camera tracker so titles and credits sit inside the scene instead of on top of it.",
      frames: [["work-02", "3D tracked title inside the shot"], ["work-03", "Credits tracked onto the floor plane"], ["work-04", "Layer stack of a lyrical video"]] },
    { tool: "After Effects", title: "Titles and Finishing", text: "Gold, extruded and script treatments, end cards and glow, finished with adjustment layers and mattes.",
      frames: [["work-05", "Gold title treatment"], ["work-06", "End card with layer styles"], ["work-07", "Script text with mattes over footage"], ["work-08", "Extruded and beveled 3D text"], ["work-09", "Script title with glow"]] },
    { tool: "Blender", title: "3D", text: "Characters and props get shaded, unwrapped and animated, then rendered into the final composite.",
      frames: [["work-11", "Helmet material in the shader editor"], ["work-12", "Scene layout and character animation"], ["work-13", "UV unwrapping the helmet"]] }
  ]
};
