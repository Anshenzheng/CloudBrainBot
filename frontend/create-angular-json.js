const fs = require('fs');
const path = require('path');

const angularJson = {
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  version: 1,
  newProjectRoot: "projects",
  projects: {
    "chatbot-frontend": {
      projectType: "application",
      schematics: {},
      root: "",
      sourceRoot: "src",
      prefix: "app",
      architect: {
        build: {
          builder: "@angular-devkit/build-angular:application",
          options: {
            outputPath: "dist/chatbot-frontend",
            index: "src/index.html",
            browser: "src/main.ts",
            polyfills: ["zone.js"],
            tsConfig: "tsconfig.app.json",
            assets: ["src/favicon.ico", "src/assets"],
            styles: ["src/styles.css"],
            scripts: []
          },
          configurations: {
            production: {
              budgets: [
                { type: "initial", maximumWarning: "500kb", maximumError: "1mb" },
                { type: "anyComponentStyle", maximumWarning: "2kb", maximumError: "4kb" }
              ],
              outputHashing: "all"
            },
            development: {
              optimization: false,
              extractLicenses: false,
              sourceMap: true
            }
          },
          defaultConfiguration: "production"
        },
        serve: {
          builder: "@angular-devkit/build-angular:dev-server",
          configurations: {
            production: {
              buildTarget: "chatbot-frontend:build:production"
            },
            development: {
              buildTarget: "chatbot-frontend:build:development"
            }
          },
          defaultConfiguration: "development"
        }
      }
    }
  },
  cli: {
    analytics: false
  }
};

fs.writeFileSync(path.join(__dirname, 'angular.json'), JSON.stringify(angularJson, null, 2), 'utf-8');
console.log('angular.json created successfully');
