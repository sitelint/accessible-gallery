import esbuild from 'rollup-plugin-esbuild';
import json from '@rollup/plugin-json';
import html from 'rollup-plugin-html';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from 'rollup-plugin-commonjs';
import { terser } from 'rollup-plugin-minification';
import { visualizer } from 'rollup-plugin-visualizer';
import { string } from 'rollup-plugin-string';

const buildPrefix = 'BUILD:';

const getBuildType = (commandLineArguments) => {
  const environment = commandLineArguments?.environment;

  if (typeof environment === 'string') {
    return environment.startsWith(buildPrefix) ? environment.slice(buildPrefix.length) : undefined;
  }

  if (Array.isArray(environment)) {
    const buildEntry = environment.find((entry) => typeof entry === 'string' && entry.startsWith(buildPrefix));

    return buildEntry === undefined ? undefined : buildEntry.slice(buildPrefix.length);
  }

  if (typeof environment === 'object' && environment !== null) {
    return environment.BUILD;
  }

  return undefined;
};

const createConfig = (commandLineArguments) => {
  const buildType = getBuildType(commandLineArguments);

  const plugins = [
    html({
      include: '**/*.html'
    }),
    string({
      include: '**/*.css'
    }),
    commonjs({
      ignoreGlobal: false,
      include: ['./index.js', 'node_modules/**'],
      sourceMap: false
    }),
    nodeResolve(),
    esbuild({
      target: 'esnext',
      tsconfig: './tsconfig.json'
    }),
    json({
      compact: true
    })
  ];

  if (buildType === 'production') {
    plugins.push(terser());
  }

  if (buildType === 'development') {
    plugins.push(visualizer({
      filename: './stats/stats.html'
    }));
  }

  return {
    input: 'src/accessible.gallery.ts',
    output: [
      {
        exports: 'auto',
        file: './dist/accessible.gallery.bundle.js',
        format: 'umd',
        name: 'accessible.gallery'
      }
    ],
    plugins
  };
};

export default createConfig;
