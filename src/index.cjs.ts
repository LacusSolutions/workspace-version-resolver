import * as all from './index.mjs';

const { default: main, ...rest } = all;

Object.assign(main, rest);

export default main;
