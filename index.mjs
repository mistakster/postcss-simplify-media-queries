import plugin from './lib/plugin.mjs';

export default plugin;
// lets require() return the plugin itself
export { plugin as 'module.exports' };
