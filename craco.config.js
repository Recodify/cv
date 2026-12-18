const path = require('path');

module.exports = {
    devServer(config) {
        // Keep live public assets, but serve the generated homepage instead of the CV template.
        config.static = [
            { ...config.static, staticOptions: { index: false }, serveIndex: false },
            { directory: path.resolve(__dirname, 'build'), serveIndex: false }
        ];
        config.historyApiFallback = false;
        config.onListening = ({ server }) => {
            const { watchContent } = require('./scripts/watch-content.cjs');
            server.once('close', watchContent(__dirname));
        };
        return config;
    },
    jest: {
        configure: {
            moduleNameMapper: {
                '^@/(.*)$': '<rootDir>/src/$1'
            }
        }
    },
    webpack: {
        configure(config) {
            const html = config.plugins.find(plugin => plugin.constructor.name === 'HtmlWebpackPlugin');
            html.userOptions.filename = 'cv/index.html';
            return config;
        },
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    },

};
