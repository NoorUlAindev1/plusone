module.exports = function (config) {
    config.set({

        basePath: "",

        frameworks: ["jasmine"],

        files: [
            "https://ajax.googleapis.com/ajax/libs/angularjs/1.8.3/angular.min.js",
            "node_modules/angular-mocks/angular-mocks.js",

            "app.js",
            "controller.js",

            "tests/controller.spec.js"
        ],

        plugins: [
            "karma-jasmine",
            "karma-chrome-launcher"
        ],

        reporters: ["progress"],

        browsers: ['ChromeHeadless'],

        singleRun: true,

        autoWatch: false

    });
};