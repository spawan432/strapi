import { nodeResolve } from '@rollup/plugin-node-resolve';
import { terser } from 'rollup-plugin-terser';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import typescript from '@rollup/plugin-typescript';

export default {
  input: 'server/src/index.ts',
  output: {
    file: './dist/server/index.js',
    format: 'cjs',
    sourcemap: true,
  },
  plugins: [
    nodeResolve({
      extensions: ['.js', '.ts'],
    }),
    typescript({
      tsconfig: './server/tsconfig.json',
    }),
    commonjs(),
    json(),
    terser(),
  ],
};
