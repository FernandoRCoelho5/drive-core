// Erro com status HTTP, tratado pelo middleware global de erros.
class HttpError extends Error {
  /**
   * @param {number} status   código HTTP (400, 404, ...)
   * @param {string} message  mensagem exibida no campo "erro"
   * @param {Array<{campo: string, mensagem: string}>} [detalhes] problemas por campo
   */
  constructor(status, message, detalhes) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.detalhes = detalhes;
  }
}

module.exports = HttpError;
