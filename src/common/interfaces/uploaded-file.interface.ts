// interfaces/uploaded-file.interface.ts
export interface UploadedFileInfo {
  filename: string;       // nom unique sur le serveur
  originalName: string;   // nom original pour affichage
  url: string;            // URL d'accès
  size: number;           // taille en bytes
  mimetype: string;       // type MIME
}