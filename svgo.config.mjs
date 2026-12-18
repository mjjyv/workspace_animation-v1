export default {
  multipass: true,
  plugins: [
    {
      name: "preset-default",
      params: {
        overrides: {
          // Preserve viewBox and IDs needed for Remotion SVG animation
          removeViewBox: false,
          cleanupIds: false,
        },
      },
    },
    "removeDimensions",
  ],
};
