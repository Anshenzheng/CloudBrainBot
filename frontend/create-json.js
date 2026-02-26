const fs = require('fs');

const packageJson = {
  name: 'chatbot-frontend',
  version: '1.0.0',
  scripts: {
    ng: 'ng',
    start: 'ng serve',
    build: 'ng build',
    watch: 'ng build --watch --configuration development'
  },
  private: true,
  dependencies: {
    '@angular/animations': '^17.3.0',
    '@angular/common': '^17.3.0',
    '@angular/compiler': '^17.3.0',
    '@angular/core': '^17.3.0',
    '@angular/forms': '^17.3.0',
    '@angular/platform-browser': '^17.3.0',
    '@angular/platform-browser-dynamic': '^17.3.0',
    '@angular/router': '^17.3.0',
    rxjs: '~7.8.0',
    tslib: '^2.3.0',
    'zone.js': '~0.14.3',
    marked: '^11.2.0'
  },
  devDependencies: {
    '@angular-devkit/build-angular': '^17.3.0',
    '@angular/cli': '^17.3.0',
    '@angular/compiler-cli': '^17.3.0',
    '@types/marked': '^6.0.0',
    typescript: '~5.4.2'
  }
};

const path = require('path');
fs.writeFileSync(path.join(__dirname, 'package.json'), JSON.stringify(packageJson, null, 2), 'utf-8');
console.log('package.json created successfully');
