const path = require('path');

module.exports = {
    jest: {
        configure: {
            moduleNameMapper: {
                '^@/(.*)$': '<rootDir>/src/$1',
                // CRA's Jest resolver predates package exports.
                '^react-router-dom$': '<rootDir>/node_modules/react-router-dom/dist/index.js',
                '^react-router/dom$': '<rootDir>/node_modules/react-router/dist/development/dom-export.js'
            }
        }
    },
    webpack: {
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    },

};
