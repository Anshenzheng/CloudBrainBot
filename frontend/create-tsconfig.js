const fs = require('fs');
const path = require('path');

const tsconfig = {
  compileOnSave: false,
  compilerOptions: {
    outDir: "./dist/out-tsc",
    strict: true,
    noImplicitOverride: true,
    noPropertyAccessFromIndexSignature: true,
    noImplicitReturns: true,
    noFallthroughCasesInSwitch: true,
    skipLibCheck: true,
    esModuleInterop: true,
    sourceMap: true,
    declaration: false,
    experimentalDecorators: true,
    moduleResolution: "node",
    importHelpers: true,
    target: "ES2022",
    module: "ES2022",
    useDefineForClassFields: false,
    lib: ["ES2022", "dom"]
  },
  angularCompilerOptions: {
    enableI18nLegacyMessageIdFormat: false,
    strictInjectionParameters: true,
    strictInputAccessModifiers: true,
    strictTemplates: true
  }
};

fs.writeFileSync(path.join(__dirname, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2), 'utf-8');
console.log('tsconfig.json created successfully');

const tsconfigApp = {
  extends: "./tsconfig.json",
  compilerOptions: {
    outDir: "./out-tsc/app",
    types: []
  },
  files: ["src/main.ts"],
  include: ["src/**/*.d.ts"]
};

fs.writeFileSync(path.join(__dirname, 'tsconfig.app.json'), JSON.stringify(tsconfigApp, null, 2), 'utf-8');
console.log('tsconfig.app.json created successfully');
