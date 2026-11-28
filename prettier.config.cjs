// Configuración de Ionic + parser de Angular para que @for/@if se indenten correctamente.
const ionic = require('@ionic/prettier-config');

module.exports = {
  ...ionic,
  overrides: [...ionic.overrides, { files: '*.html', options: { parser: 'angular' } }],
};
