const fs = require('fs')

// Grava o erro em errors.log com timestamp e onde aconteceu
function registrarErro(onde, erro) {
  const entrada = JSON.stringify({
    quando: new Date().toISOString(),
    onde,
    mensagem: erro.message
  })
  fs.appendFileSync('errors.log', entrada + '\n')
}

module.exports = { registrarErro }
