const { conectar } = require('../db')
const { registrarErro } = require('../logger')

const COLECAO = 'usuarios'

// Cria um novo usuário no banco
async function criar(nome, email) {
  try {
    if (!nome || !email) throw new Error('nome e email são obrigatórios')
    const banco = await conectar()
    const resultado = await banco.collection(COLECAO).insertOne({ nome, email })
    return resultado
  } catch (erro) {
    registrarErro('Usuario.criar', erro)
    throw erro
  }
}

// Busca um usuário pelo email
async function buscar(email) {
  try {
    if (!email) throw new Error('email é obrigatório')
    const banco = await conectar()
    return await banco.collection(COLECAO).findOne({ email })
  } catch (erro) {
    registrarErro('Usuario.buscar', erro)
    throw erro
  }
}

// Remove um usuário pelo id
async function deletar(id) {
  try {
    const { ObjectId } = require('mongodb')
    const banco = await conectar()
    return await banco.collection(COLECAO).deleteOne({ _id: new ObjectId(id) })
  } catch (erro) {
    registrarErro('Usuario.deletar', erro)
    throw erro
  }
}

module.exports = { criar, buscar, deletar }
