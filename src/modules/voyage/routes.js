const {save} = require('./schemas');
module.exports = [
  {method:'get', path:'/voyage', handler: ({player,deps}) => deps.voyage.load(player)},
  {method:'put', path:'/voyage', body:save,
   handler: ({player,body,deps}) => deps.voyage.backup(player,body)}
];
