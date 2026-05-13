const { conectar } = require('../db')
const { registrarErro } = require('../logger')
const { ObjectId } = require('mongodb')

const COLECAO = 'fotos'

// Salva uma foto vinculada a um álbum, com lista de tags
async function criar(nome, url, idAlbum, tags = []) {
  try {
    if (!nome || !url || !idAlbum) throw new Error('nome, url e idAlbum são obrigatórios')
    const banco = await conectar()
    const resultado = await banco.collection(COLECAO).insertOne({
      nome,
      url,
      idAlbum: new ObjectId(idAlbum),
      tags
    })
    return resultado
  } catch (erro) {
    registrarErro('Foto.criar', erro)
    throw erro
  }
}

// Busca todas as fotos de um álbum
async function buscarPorAlbum(idAlbum) {
  try {
    if (!idAlbum) throw new Error('idAlbum é obrigatório')
    const banco = await conectar()
    return await banco.collection(COLECAO).find({ idAlbum: new ObjectId(idAlbum) }).toArray()
  } catch (erro) {
    registrarErro('Foto.buscarPorAlbum', erro)
    throw erro
  }
}

// Busca fotos que contenham uma tag específica
async function buscarPorTag(tag) {
  try {
    if (!tag) throw new Error('tag é obrigatória')
    const banco = await conectar()
    return await banco.collection(COLECAO).find({ tags: tag }).toArray()
  } catch (erro) {
    registrarErro('Foto.buscarPorTag', erro)
    throw erro
  }
}

// Remove uma foto pelo id
async function deletar(id) {
  try {
    const banco = await conectar()
    return await banco.collection(COLECAO).deleteOne({ _id: new ObjectId(id) })
  } catch (erro) {
    registrarErro('Foto.deletar', erro)
    throw erro
  }
}

module.exports = { criar, buscarPorAlbum, buscarPorTag, deletar }
