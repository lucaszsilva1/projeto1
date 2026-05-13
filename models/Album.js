const { conectar } = require('../db')
const { registrarErro } = require('../logger')
const { ObjectId } = require('mongodb')

const COLECAO = 'albuns'

// Cria um álbum vinculado a um usuário
async function criar(nome, idUsuario) {
  try {
    if (!nome || !idUsuario) throw new Error('nome e idUsuario são obrigatórios')
    const banco = await conectar()
    const resultado = await banco.collection(COLECAO).insertOne({
      nome,
      idUsuario: new ObjectId(idUsuario)
    })
    return resultado
  } catch (erro) {
    registrarErro('Album.criar', erro)
    throw erro
  }
}

// Busca todos os álbuns de um usuário
async function buscar(idUsuario) {
  try {
    if (!idUsuario) throw new Error('idUsuario é obrigatório')
    const banco = await conectar()
    return await banco.collection(COLECAO).find({ idUsuario: new ObjectId(idUsuario) }).toArray()
  } catch (erro) {
    registrarErro('Album.buscar', erro)
    throw erro
  }
}

// Remove um álbum pelo id
async function deletar(id) {
  try {
    const banco = await conectar()
    return await banco.collection(COLECAO).deleteOne({ _id: new ObjectId(id) })
  } catch (erro) {
    registrarErro('Album.deletar', erro)
    throw erro
  }
}

module.exports = { criar, buscar, deletar }
