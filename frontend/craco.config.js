const path = require('path');

module.exports = {
  style: {
    sass: {
      loaderOptions: {
        additionalData: `
          @import "src/assets/scss/_variables.scss";
        `,
      },
    },
  },
  webpack: {
    alias: {
      assets: path.resolve(__dirname, "src/assets"),
      components: path.resolve(__dirname, "src/components"),
			services: path.resolve(__dirname, "src/services"),
			store: path.resolve(__dirname, "src/store"),
			utils: path.resolve(__dirname, "src/utils"),
			views: path.resolve(__dirname, "src/views"),
    },
  },
};