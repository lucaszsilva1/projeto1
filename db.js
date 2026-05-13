const { MongoClient } = require('mongodb')
const { registrarErro } = require('./logger')

const URL_BANCO    = 'mongodb://localhost:27017'
const NOME_BANCO   = 'google_fotos'

// Guarda o cliente para reaproveitar a conexão
let cliente = null

async function conectar() {
  try {
    // Só abre uma nova conexão se ainda não existe
    if (!cliente) {
      cliente = new MongoClient(URL_BANCO)
      await cliente.connect()
      console.log('✓ Banco de dados conectado')
    }
    return cliente.db(NOME_BANCO)
  } catch (erro) {
    // Registra no log e repassa o erro para quem chamou
    registrarErro('db.conectar', erro)
    throw new Error('Não foi possível conectar ao banco: ' + erro.message)
  }
}

async function fechar() {
  try {
    if (cliente) {
      await cliente.close()
      cliente = null
      console.log('✓ Conexão encerrada')
    }
  } catch (erro) {
    registrarErro('db.fechar', erro)
  }
}

module.exports = { conectar, fechar }
