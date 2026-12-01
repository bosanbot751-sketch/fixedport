// All editable content lives here
window.PORTFOLIO_DATA = {
  whatsapp: {
    number: "919344933766", // country code + number
    message: "I came across your portfolio and really liked your work. I thought we could connect and explore the possibility of working together."
  },

  /* Lyrical videos / promotional trailers.
     Title, poster and views are filled in automatically from YouTube.
     To override any of them, set the field, e.g. { id: "...", movie: "Movie Name", title: "Song - Lyrical Video", views: 1250000 } */
  lyrical: [
    { id: "yR3f3V7afzE" },
    { id: "wG2jR5e4744" },
    { id: "MM9PV5Qb9h8" },
    { id: "P2A7C6H5M9E" },
    { id: "6r74r85K64E" },
    { id: "q-4W41F7f00" },
    { id: "7PFK43G34M8" },
    { id: "R5P88y7T0c8" },
    { id: "P5P48p6S5d0" },
    { id: "m4gqR87b0A8" },
    { id: "P7f36w6J3c0" }
  ],

  /* 3D projects (no views shown) */
  threeD: [
    { type: "yt", id: "T149qG7Y27c" },
    { type: "video", src: "gog.mp4", poster: "gog-poster.jpg" }
  ],

  /* Movie projects */
  movie: [
    { img: "hotspot.webp", thumb: "hotspot-sm.webp", ar: "1738/897",
      name: "HOT SPOT", sub: "Movie credits & Frame Title Animation", alt: false },
    { img: "inframe.webp", thumb: "inframe-sm.webp", ar: "1178/1148",
      name: "IN FRAME TITLE ANIMATION", sub: "Posted on the Web Page", alt: true }
  ],

  /* Work flow: screens grouped by stage */
  stages: [
    { tool: "Photoshop", title: "Title Design", text: "Every title and poster starts in layers: brush lettering, cut-outs, halftone masks and production ready artwork.",
      frames: [["work-01", "Brush title cut out, layered for animation"], ["work-02", "Festival poster with halftone layers"]] },
    { tool: "After Effects", title: "Track and Composite", text: "Footage is solved with the 3D camera tracker so titles, props and credits sit inside the scene instead of on top of it.",
      frames: [["work-03", "3D tracked title inside the shot"], ["work-04", "Credits locked onto the floor plane"], ["work-05", "Layer stack of a lyrical video"]] },
    { tool: "After Effects", title: "Titles and Finishing", text: "Bold, textured and script treatments, end cards and glow, finished with adjustment layers and mattes.",
      frames: [["work-06", "Bold title treatment"], ["work-07", "End card with layer styles"], ["work-08", "Script text with mattes over footage"], ["work-09", "Extruded and bevelled 3D text"], ["work-10", "Script title with glow"]] },
    { tool: "Blender", title: "3D", text: "Characters and props get shaded, unwrapped and animated, then rendered into the final composite.",
      frames: [["work-11", "Shader material in the shader editor"], ["work-12", "Scene layout and character animation"], ["work-13", "UV unwrapping the helmet"]] }
  ]
};
```[cite: 6, 7]
