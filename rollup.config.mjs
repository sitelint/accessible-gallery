/* eslint-disable no-process-env */
import esbuild from 'rollup-plugin-esbuild';
import json from '@rollup/plugin-json';
import html from 'rollup-plugin-html';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from 'rollup-plugin-commonjs';
import { terser } from 'rollup-plugin-minification';
import { visualizer } from 'rollup-plugin-visualizer';
import { string } from 'rollup-plugin-string';

const config = {
  input: 'src/accessible.gallery.ts',
  output: [
    {
      exports: 'auto',
      file: './dist/accessible.gallery.bundle.js',
      format: 'umd',
      name: 'accessible.gallery'
    }
  ],
  plugins: [
    html({
      include: '**/*.html'
    }),
    string({
      include: '**/*.css'
    }),
    commonjs({
      // if true then uses of `global` won't be dealt with by this plugin
      ignoreGlobal: false, // Default: false

      /*
       * non-CommonJS modules will be ignored, but you can also
       * specifically include/exclude files
       */
      include: ['./index.js', 'node_modules/**'], // Default: undefined

      // if false then skip sourceMap generation for CommonJS modules
      sourceMap: false // Default: true
    }),
    nodeResolve(),
    esbuild({
      target: 'esnext',
      tsconfig: './tsconfig.json'
    }),
    json({
      compact: true
    })
  ]
};

if (process.env.BUILD === 'production') {
  // minifies generated bundles
  config.plugins.push(terser());
}

if (process.env.BUILD === 'development') {
  config.plugins.push(visualizer({
    filename: './stats/stats.html'
  }));
}

export default config;