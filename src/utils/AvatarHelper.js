export const extractFilename = (file) => {
  if (!file) {
    return "imagem-avatar.png";
  }

  return file.filename;
};
