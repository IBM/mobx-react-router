// react-router 7 needs these globals, which jsdom doesn't provide
const { TextDecoder, TextEncoder } = require('util');

Object.assign(global, { TextDecoder, TextEncoder });
